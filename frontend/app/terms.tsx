import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TermsScreen() {
  const router = useRouter();
  return (
    <View style={styles.root} testID="terms-screen">
      <LinearGradient colors={["#0b1437", "#1b2a6b"]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10} testID="terms-back">
            <Ionicons name="chevron-back" size={26} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Terms of Service</Text>
          <View style={{ width: 26 }} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.updated}>Last updated: February 2026</Text>

          <Text style={styles.h2}>1. Acceptance</Text>
          <Text style={styles.p}>
            By installing or using Sky Dash (&quot;the App&quot;), you agree to be bound
            by these Terms of Service. If you do not agree, please uninstall the
            App and discontinue use.
          </Text>

          <Text style={styles.h2}>2. License</Text>
          <Text style={styles.p}>
            We grant you a personal, non-exclusive, non-transferable, revocable
            license to use the App for your personal, non-commercial entertainment.
          </Text>

          <Text style={styles.h2}>3. Acceptable Use</Text>
          <Text style={styles.p}>
            You agree not to: (a) reverse engineer, decompile, or modify the App;
            (b) use the App for any unlawful purpose; (c) attempt to bypass any
            security or access controls.
          </Text>

          <Text style={styles.h2}>4. External Links</Text>
          <Text style={styles.p}>
            The App may display links or prompts that direct you to third-party
            websites (for example, the developer&apos;s portfolio). We are not
            responsible for the content, policies, or practices of any
            third-party site. You access them at your own risk.
          </Text>

          <Text style={styles.h2}>5. Intellectual Property</Text>
          <Text style={styles.p}>
            All artwork, code, audio, and trademarks in the App are owned by the
            developer and protected by applicable intellectual property laws.
          </Text>

          <Text style={styles.h2}>6. Disclaimers</Text>
          <Text style={styles.p}>
            The App is provided &quot;as is&quot; without warranties of any kind.
            We do not warrant that the App will be uninterrupted, error-free, or
            free of harmful components.
          </Text>

          <Text style={styles.h2}>7. Limitation of Liability</Text>
          <Text style={styles.p}>
            To the maximum extent permitted by law, the developer shall not be
            liable for any indirect, incidental, or consequential damages arising
            from your use of the App.
          </Text>

          <Text style={styles.h2}>8. Changes</Text>
          <Text style={styles.p}>
            We may update these Terms from time to time. Continued use of the App
            after changes constitutes acceptance of the updated Terms.
          </Text>

          <Text style={styles.h2}>9. Contact</Text>
          <Text style={styles.p}>
            Questions about these Terms can be sent to: support@skydash.app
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
