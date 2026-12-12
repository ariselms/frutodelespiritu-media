import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function MobileStarterScreen() {
  const [isAudioVideoPreviewEnabled, setIsAudioVideoPreviewEnabled] =
    useState<boolean>(false);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      className="flex-1 bg-slate-50"
    >
      <View style={styles.badge}>
        <Text allowFontScaling={true} style={styles.badgeText}>
          Revised Section 508 • VoiceOver &amp; TalkBack Ready
        </Text>
      </View>

      <Text
        accessibilityRole="header"
        allowFontScaling={true}
        style={styles.heading}
        className="text-3xl font-extrabold text-slate-900"
      >
        Audio &amp; Video Bible Learning Platform
      </Text>

      <Text
        allowFontScaling={true}
        style={styles.description}
        className="text-base text-slate-700"
      >
        Explore Scripture across 10 languages with direct CloudFront audio
        narration, 4 LUMO Gospel films, and verse-synchronized follow-along
        transcripts.
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Toggle synchronized audio and video mode preview"
        accessibilityHint="Switches the starter preview between audio-only mode and combined audio plus Gospel video mode"
        accessibilityState={{
          selected: isAudioVideoPreviewEnabled,
          disabled: false,
          busy: false,
        }}
        onPress={() =>
          setIsAudioVideoPreviewEnabled((previousValue) => !previousValue)
        }
        style={styles.primaryActionButton}
        className="rounded-xl bg-blue-700 px-5 py-3.5"
      >
        <Text
          allowFontScaling={true}
          style={styles.primaryActionText}
          className="text-base font-bold text-white"
        >
          {isAudioVideoPreviewEnabled
            ? "Active Mode: Audio + 4 LUMO Gospels"
            : "Preview Audio + Gospel Video Mode"}
        </Text>
      </Pressable>

      <View style={styles.card}>
        <Text allowFontScaling={true} style={styles.cardTitle}>
          10 Supported Languages
        </Text>
        <Text allowFontScaling={true} style={styles.cardBody}>
          English, Español, Português, Français, Deutsch, Italiano, Tagalog,
          한국어, 繁體中文, and 简体中文.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 28,
    gap: 18,
    backgroundColor: "#f8fafc",
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#475569",
    backgroundColor: "#ffffff",
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0f172a",
  },
  heading: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "800",
    color: "#0f172a",
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: "#334155",
  },
  primaryActionButton: {
    minHeight: 48,
    minWidth: 48,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#1d4ed8",
  },
  primaryActionText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
    textAlign: "center",
  },
  card: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#475569",
    backgroundColor: "#ffffff",
    gap: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  cardBody: {
    fontSize: 15,
    lineHeight: 22,
    color: "#334155",
  },
});
