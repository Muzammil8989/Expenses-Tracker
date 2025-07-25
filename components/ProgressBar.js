import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated } from "react-native";

const ProgressBar = ({
  progress,
  color,
  height = 8,
  style,
  animated = false,
}) => {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animated) {
      Animated.parallel([
        Animated.timing(progressAnim, {
          toValue: progress,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(glowAnim, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: true,
            }),
            Animated.timing(glowAnim, {
              toValue: 0,
              duration: 1000,
              useNativeDriver: true,
            }),
          ])
        ),
      ]).start();
    } else {
      progressAnim.setValue(progress);
      glowAnim.setValue(0);
    }
  }, [progress, animated]);

  return (
    <View style={[styles.container, { height }, style]}>
      <View style={[styles.background, { height, borderRadius: height / 2 }]} />
      <Animated.View
        style={[
          styles.progress,
          {
            height,
            backgroundColor: color,
            borderRadius: height / 2,
            width: progressAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"],
              extrapolate: "clamp",
            }),
            opacity: glowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.8, 1],
            }),
            shadowOpacity: glowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.2, 0.4],
            }),
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "relative",
    width: "100%",
  },
  background: {
    position: "absolute",
    width: "100%",
    backgroundColor: "#E5E7EB",
  },
  progress: {
    position: "absolute",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  },
});

export default ProgressBar;
