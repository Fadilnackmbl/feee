import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PrivacyScreen() {
  const router = useRouter();
  return (
    <View style={styles.root} testID="privacy-screen">
      <LinearGradient colors={["#0b1437", "#1b2a6b"]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10} testID="privacy-back">
            <Ionicons name="chevron-back" size={26} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Privacy Policy</Text>
          <View style={{ width: 26 }} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.updated}>Last updated: February 2026</Text>

          <Text style={styles.p}>
            Sky Dash (&quot;the App&quot;) respects your privacy. This policy
            explains what limited information the App handles.
          </Text>

          <Text style={styles.h2}>1. Information We Do Not Collect</Text>
          <Text style={styles.p}>
            The App does not collect personal information such as your name,
            email address, phone number, contacts, photos, location, or device
            identifiers. We do not run analytics SDKs or advertising trackers.
          </Text>

          <Text style={styles.h2}>2. Information Stored Locally</Text>
          <Text style={styles.p}>
            The App stores only the following data on your device, never on a
            remote server: (a) your highest score; (b) a flag indicating whether
            the welcome message has been shown. You can clear this data at any
            time by clearing the app&apos;s storage or uninstalling the App.
          </Text>

          <Text style={styles.h2}>3. External Links</Text>
          <Text style={styles.p}>
            The App may offer to open external websites (such as the
            developer&apos;s portfolio) in your device&apos;s default browser.
            Once you leave the App, the privacy policy of the destination
            website applies. We have no control over those sites.
          </Text>

          <Text style={styles.h2}>4. Children&apos;s Privacy</Text>
          <Text style={styles.p}>
            The App is suitable for general audiences and does not knowingly
            collect any information from children.
          </Text>

          <Text style={styles.h2}>5. Permissions</Text>
          <Text style={styles.p}>
            The App does not request access to your camera, microphone,
            location, contacts, or any other sensitive device permission.
          </Text>

          <Text style={styles.h2}>6. Changes to This Policy</Text>
          <Text style={styles.p}>
            We may update this Privacy Policy from time to time. We will update
            the &quot;Last updated&quot; date when we do so.
          </Text>

          <Text style={styles.h2}>7. Contact</Text>
          <Text style={styles.p}>
            For privacy questions, contact: support@skydash.app
          </Text>

          <View style={{ height: 32 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0b1437" },
  safe: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: { color: "#fff", fontSize: 18, fontWeight: "800" },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  updated: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 12,
    marginBottom: 16,
  },
  h2: {
    color: "#ffd166",
    fontSize: 15,
    fontWeight: "800",
    marginTop: 18,
    marginBottom: 6,
  },
  p: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    lineHeight: 21,
  },
});
