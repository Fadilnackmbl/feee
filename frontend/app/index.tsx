import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { storage } from "@/src/utils/storage";

// External URL the popup CTA opens. Replace before publishing.
const PARTNER_URL = "https://skydashindo.com";
const POPUP_SHOWN_KEY = "@skydash/popup_shown_v1";
const HIGH_SCORE_KEY = "@skydash/high_score_v1";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const GAME_HEIGHT = Math.min(SCREEN_H * 0.7, 640);
const PLAYER_SIZE = 44;
const PLAYER_X = 64;
const GRAVITY = 0.55;
const JUMP_VELOCITY = -10.5;
const PIPE_WIDTH = 64;
const PIPE_GAP = 190;
const PIPE_INTERVAL_MS = 1500;
const PIPE_SPEED = 3.2;

type Pipe = {
  id: number;
  x: number;
  gapY: number;
  scored: boolean;
};

type Phase = "menu" | "playing" | "gameover";

const STAR_POSITIONS = Array.from({ length: 28 }).map((_, i) => ({
  id: i,
  top: Math.random() * GAME_HEIGHT,
  left: Math.random() * SCREEN_W,
  size: Math.random() * 2 + 1,
  opacity: Math.random() * 0.6 + 0.2,
}));

export default function SkyDashScreen() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("menu");
  const [showPopup, setShowPopup] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  // Player state lives in refs so the RAF loop never re-creates closures.
  const playerY = useRef(GAME_HEIGHT / 2 - PLAYER_SIZE / 2);
  const velocity = useRef(0);
  const pipes = useRef<Pipe[]>([]);
  const pipeIdCounter = useRef(0);
  const lastPipeSpawn = useRef(0);
  const rafId = useRef<number | null>(null);

  // Forces re-render of game world from the loop (cheap counter).
  const [tick, setTick] = useState(0);

  // Player rotation tracks velocity for a nice tilt feel.
  const rotation = useRef(new Animated.Value(0)).current;

  // Show first-launch popup once after splash.
  // Override: `?popup=1` URL param force-clears the flag (useful for testing).
  useEffect(() => {
    (async () => {
      let force = false;
      if (typeof window !== "undefined" && window.location?.search) {
        force = new URLSearchParams(window.location.search).get("popup") === "1";
      }
      if (force) {
        await storage.setItem(POPUP_SHOWN_KEY, false);
      }
      const seen = await storage.getItem<boolean>(POPUP_SHOWN_KEY, false);
      const hs = await storage.getItem<number>(HIGH_SCORE_KEY, 0);
      setHighScore(hs ?? 0);
      // Brief delay so the menu paints first, mimicking a post-splash welcome.
      setTimeout(() => {
        if (!seen) setShowPopup(true);
      }, 600);
    })();
  }, []);

  const persistHighScore = useCallback(async (s: number) => {
    await storage.setItem(HIGH_SCORE_KEY, s);
  }, []);

  const resetWorld = useCallback(() => {
    playerY.current = GAME_HEIGHT / 2 - PLAYER_SIZE / 2;
    velocity.current = 0;
    pipes.current = [];
    pipeIdCounter.current = 0;
    lastPipeSpawn.current = 0;
    setScore(0);
  }, []);

  const endGame = useCallback(() => {
    if (rafId.current != null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
    setPhase("gameover");
    setScore((current) => {
      if (current > (highScore ?? 0)) {
        setHighScore(current);
        persistHighScore(current);
      }
      return current;
    });
  }, [highScore, persistHighScore]);

  const loop = useCallback(
    (timestamp: number) => {
      // Physics
      velocity.current += GRAVITY;
      playerY.current += velocity.current;

      // Tilt by velocity
      const deg = Math.max(-25, Math.min(70, velocity.current * 4));
      rotation.setValue(deg);

      // Spawn pipes
      if (timestamp - lastPipeSpawn.current > PIPE_INTERVAL_MS) {
        lastPipeSpawn.current = timestamp;
        const minGap = 80;
        const maxGap = GAME_HEIGHT - PIPE_GAP - 80;
        const gapY = Math.random() * (maxGap - minGap) + minGap;
        pipes.current.push({
          id: ++pipeIdCounter.current,
          x: SCREEN_W + PIPE_WIDTH,
          gapY,
          scored: false,
        });
      }

      // Move + cull pipes, detect scoring & collision
      let scoredThisFrame = 0;
      const next: Pipe[] = [];
      for (const p of pipes.current) {
        const nx = p.x - PIPE_SPEED;
        const passed = !p.scored && nx + PIPE_WIDTH < PLAYER_X;
        if (passed) {
          p.scored = true;
          scoredThisFrame++;
        }
        if (nx + PIPE_WIDTH > -10) {
          next.push({ ...p, x: nx });
        }
      }
      pipes.current = next;

      // Collision: floor / ceiling
      if (playerY.current < 0 || playerY.current + PLAYER_SIZE > GAME_HEIGHT) {
        endGame();
        return;
      }
      // Collision: pipes
      for (const p of pipes.current) {
        const inXRange =
          PLAYER_X + PLAYER_SIZE > p.x && PLAYER_X < p.x + PIPE_WIDTH;
        if (!inXRange) continue;
        const topPipeBottom = p.gapY;
        const bottomPipeTop = p.gapY + PIPE_GAP;
        if (
          playerY.current < topPipeBottom ||
          playerY.current + PLAYER_SIZE > bottomPipeTop
        ) {
          endGame();
          return;
        }
      }

      if (scoredThisFrame > 0) {
        setScore((s) => s + scoredThisFrame);
      }
      setTick((t) => (t + 1) % 1000000);
      rafId.current = requestAnimationFrame(loop);
    },
    [endGame, rotation],
  );

  const startGame = useCallback(() => {
    resetWorld();
    setPhase("playing");
    // Kick player up immediately so they don't fall.
    velocity.current = JUMP_VELOCITY;
    lastPipeSpawn.current = performance.now();
    rafId.current = requestAnimationFrame(loop);
  }, [loop, resetWorld]);

  const handleTap = useCallback(() => {
    if (phase === "playing") {
      velocity.current = JUMP_VELOCITY;
    } else {
      startGame();
    }
  }, [phase, startGame]);

  useEffect(() => {
    return () => {
      if (rafId.current != null) cancelAnimationFrame(rafId.current);
    };
  }, []);

  const dismissPopup = useCallback(async (visit: boolean) => {
    setShowPopup(false);
    await storage.setItem(POPUP_SHOWN_KEY, true);
    if (visit) {
      Linking.openURL(PARTNER_URL).catch(() => {});
    }
  }, []);

  const rotateInterpolate = useMemo(
    () =>
      rotation.interpolate({
        inputRange: [-25, 70],
        outputRange: ["-25deg", "70deg"],
      }),
    [rotation],
  );

  return (
    <View style={styles.root} testID="skydash-root">
      <StatusBar style="light" />
      <LinearGradient
        colors={["#0b1437", "#1b2a6b", "#3a4cb1"]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Ionicons name="airplane" size={22} color="#ffd166" />
            <Text style={styles.brand}>Sky Dash</Text>
          </View>
          <View style={styles.scorePill} testID="high-score-pill">
            <Ionicons name="trophy" size={14} color="#ffd166" />
            <Text style={styles.scorePillText}>Best {highScore ?? 0}</Text>
          </View>
        </View>

        <Pressable
          onPress={handleTap}
          style={styles.gameArea}
          testID="game-area"
        >
          {/* Stars background */}
          {STAR_POSITIONS.map((s) => (
            <View
              key={s.id}
              style={[
                styles.star,
                {
                  top: s.top,
                  left: s.left,
                  width: s.size,
                  height: s.size,
                  opacity: s.opacity,
                },
              ]}
            />
          ))}

          {/* Pipes */}
          {pipes.current.map((p) => (
            <View key={p.id} pointerEvents="none">
              <View
                style={[
                  styles.pipe,
                  {
                    left: p.x,
                    top: 0,
                    height: p.gapY,
                  },
                ]}
              />
              <View
                style={[
                  styles.pipeCap,
                  { left: p.x - 4, top: p.gapY - 12 },
                ]}
              />
              <View
                style={[
                  styles.pipe,
                  {
                    left: p.x,
                    top: p.gapY + PIPE_GAP,
                    height: GAME_HEIGHT - (p.gapY + PIPE_GAP),
                  },
                ]}
              />
              <View
                style={[
                  styles.pipeCap,
                  { left: p.x - 4, top: p.gapY + PIPE_GAP },
                ]}
              />
            </View>
          ))}

          {/* Player */}
          <Animated.View
            style={[
              styles.player,
              {
                top: playerY.current,
                left: PLAYER_X,
                transform: [{ rotate: rotateInterpolate }],
              },
            ]}
            pointerEvents="none"
          >
            <LinearGradient
              colors={["#ffd166", "#ff924c"]}
              style={styles.playerInner}
            >
              <Ionicons name="paper-plane" size={22} color="#0b1437" />
            </LinearGradient>
          </Animated.View>

          {/* Score overlay */}
          {phase === "playing" ? (
            <View style={styles.scoreOverlay} pointerEvents="none">
              <Text style={styles.scoreText} testID="live-score">
                {score}
              </Text>
            </View>
          ) : null}

          {/* Menu overlay */}
          {phase === "menu" ? (
            <View style={styles.overlay} pointerEvents="none">
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Ready to Fly?</Text>
                <Text style={styles.cardSub}>
                  Tap anywhere to flap. Dodge the pipes. Beat your best.
                </Text>
                <View style={styles.tapHintRow}>
                  <Ionicons name="hand-left" size={18} color="#ffd166" />
                  <Text style={styles.tapHint}>Tap to start</Text>
                </View>
              </View>
            </View>
          ) : null}

          {/* Game over overlay */}
          {phase === "gameover" ? (
            <View style={styles.overlay}>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Game Over</Text>
                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Score</Text>
                    <Text style={styles.statValue} testID="final-score">
                      {score}
                    </Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Best</Text>
                    <Text style={styles.statValue}>{highScore ?? 0}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={startGame}
                  testID="play-again-btn"
                  activeOpacity={0.85}
                >
                  <Ionicons name="refresh" size={18} color="#0b1437" />
                  <Text style={styles.primaryBtnText}>Play Again</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
        </Pressable>

        <View style={styles.footer}>
          <TouchableOpacity
            onPress={() => router.push("/terms")}
            testID="footer-terms"
            hitSlop={8}
          >
            <Text style={styles.footerLink}>Terms</Text>
          </TouchableOpacity>
          <Text style={styles.footerDot}>•</Text>
          <TouchableOpacity
            onPress={() => router.push("/privacy")}
            testID="footer-privacy"
            hitSlop={8}
          >
            <Text style={styles.footerLink}>Privacy</Text>
          </TouchableOpacity>
          <Text style={styles.footerDot}>•</Text>
          <Text style={styles.footerMuted}>v1.0.0</Text>
        </View>
      </SafeAreaView>

      {/* Welcome popup */}
      <Modal
        visible={showPopup}
        transparent
        animationType="fade"
        onRequestClose={() => dismissPopup(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard} testID="welcome-popup">
            <View style={styles.modalIconWrap}>
              <Ionicons name="sparkles" size={28} color="#ffd166" />
            </View>
            <Text style={styles.modalTitle}>Welcome, Pilot!</Text>
            <Text style={styles.modalBody}>
              Thanks for downloading Sky Dash. Want to see the developer&apos;s
              portfolio for more games and updates?
            </Text>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => dismissPopup(true)}
              testID="popup-visit-btn"
              activeOpacity={0.85}
            >
              <Ionicons name="open-outline" size={18} color="#0b1437" />
              <Text style={styles.primaryBtnText}>Visit Portfolio</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => dismissPopup(false)}
              testID="popup-dismiss-btn"
              activeOpacity={0.7}
            >
              <Text style={styles.secondaryBtnText}>Maybe Later</Text>
            </TouchableOpacity>
            <Text style={styles.modalNote}>
              Opens an external website in your browser.
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Silence unused import warning for Easing (kept for future tween work).
void Easing;
void Platform;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0b1437" },
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  brand: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  scorePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,209,102,0.35)",
  },
  scorePillText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  gameArea: {
    height: GAME_HEIGHT,
    width: "100%",
    overflow: "hidden",
    backgroundColor: "transparent",
    position: "relative",
  },
  star: {
    position: "absolute",
    backgroundColor: "#fff",
    borderRadius: 999,
  },
  pipe: {
    position: "absolute",
    width: PIPE_WIDTH,
    backgroundColor: "#3ec97a",
    borderColor: "#1f7a47",
    borderWidth: 2,
  },
  pipeCap: {
    position: "absolute",
    width: PIPE_WIDTH + 8,
    height: 12,
    backgroundColor: "#48d987",
    borderColor: "#1f7a47",
    borderWidth: 2,
    borderRadius: 4,
  },
  player: {
    position: "absolute",
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
  },
  playerInner: {
    width: "100%",
    height: "100%",
    borderRadius: PLAYER_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#ffd166",
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  scoreOverlay: {
    position: "absolute",
    top: 24,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  scoreText: {
    color: "#fff",
    fontSize: 56,
    fontWeight: "900",
    textShadowColor: "rgba(0,0,0,0.55)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "rgba(11,20,55,0.92)",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  cardTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 8,
  },
  cardSub: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 16,
  },
  tapHintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  tapHint: { color: "#ffd166", fontWeight: "700", fontSize: 14 },
  statsRow: {
    flexDirection: "row",
    gap: 16,
    marginVertical: 16,
    width: "100%",
  },
  statBox: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  statLabel: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  statValue: { color: "#fff", fontSize: 28, fontWeight: "800" },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#ffd166",
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 12,
    width: "100%",
    marginTop: 4,
  },
  primaryBtnText: { color: "#0b1437", fontWeight: "800", fontSize: 16 },
  secondaryBtn: {
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 12,
    marginTop: 8,
  },
  secondaryBtnText: {
    color: "rgba(255,255,255,0.75)",
    fontWeight: "600",
    fontSize: 14,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 8,
  },
  footerLink: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    fontWeight: "600",
  },
  footerDot: { color: "rgba(255,255,255,0.4)" },
  footerMuted: { color: "rgba(255,255,255,0.4)", fontSize: 13 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#0f1c4d",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  modalIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,209,102,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
  },
  modalBody: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 18,
  },
  modalNote: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 11,
    marginTop: 12,
    textAlign: "center",
  },
});
