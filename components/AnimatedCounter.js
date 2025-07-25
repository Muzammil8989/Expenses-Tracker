import React, { useEffect, useRef, useState } from "react";
import { Animated, Text } from "react-native";

const AnimatedCounter = ({ value, formatter, style, duration = 1000 }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [displayValue, setDisplayValue] = useState("0");

  useEffect(() => {
    const listener = animatedValue.addListener(({ value: animValue }) => {
      const currentValue = Math.floor(animValue);
      if (formatter) {
        setDisplayValue(formatter(currentValue));
      } else {
        setDisplayValue(currentValue.toString());
      }
    });

    Animated.timing(animatedValue, {
      toValue: value || 0,
      duration,
      useNativeDriver: false,
    }).start();

    return () => {
      animatedValue.removeListener(listener);
    };
  }, [value, formatter, duration]);

  return <Text style={style}>{displayValue}</Text>;
};

export default AnimatedCounter;
