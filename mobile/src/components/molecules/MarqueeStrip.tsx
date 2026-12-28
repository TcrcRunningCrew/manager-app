import { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { colors } from "@/theme/tokens";

export interface MarqueeStripProps {
  text?: string;
}

// Ported from src/components/molecules/MarqueeStrip.tsx (.marquee-strip / @keyframes marquee
// in src/styles/globals.css): an infinite left-scrolling strip of repeated text. RN has no CSS
// keyframe loop, so two copies of the text are placed edge-to-edge inside an Animated.View that
// translates by exactly one copy's width, then snaps back — reproducing the seamless CSS loop.
export function MarqueeStrip({ text = "WE-RUN-TOGETHER / RUN- RUN - RUN-" }: MarqueeStripProps) {
  const [copyWidth, setCopyWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (copyWidth === 0) return;
    translateX.setValue(0);
    const loop = Animated.loop(
      Animated.timing(translateX, {
        toValue: -copyWidth,
        duration: 18000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [copyWidth, translateX]);

  return (
    <View style={styles.strip}>
      <Animated.View style={[styles.track, { transform: [{ translateX }] }]}>
        <Text
          style={styles.text}
          numberOfLines={1}
          onLayout={(e) => setCopyWidth(e.nativeEvent.layout.width + 40)}
        >
          {text}
        </Text>
        <View style={{ width: 40 }} />
        <Text style={styles.text} numberOfLines={1}>
          {text}
        </Text>
        <View style={{ width: 40 }} />
        <Text style={styles.text} numberOfLines={1}>
          {text}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    backgroundColor: colors.accent,
    paddingVertical: 10,
    overflow: "hidden",
  },
  track: {
    flexDirection: "row",
    alignItems: "center",
  },
  text: {
    flexShrink: 0,
    color: colors.textInverted,
    fontStyle: "italic",
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
});
