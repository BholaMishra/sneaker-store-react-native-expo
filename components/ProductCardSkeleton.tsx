import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

export default function ProductCardSkeleton() {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const translateX = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  return (
    <View style={s.card}>
      <View style={s.image} />

      <View style={s.title} />
      <View style={s.subtitle} />
      <View style={s.price} />

      <Animated.View
        style={[
          s.shimmer,
          {
            transform: [{ translateX }],
          },
        ]}
      />
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#E5E7EB",
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    overflow: "hidden",
  },

  image: {
    height: 100,
    borderRadius: 12,
    backgroundColor: "#D1D5DB",
    marginBottom: 10,
  },

  title: {
    height: 14,
    width: "60%",
    backgroundColor: "#D1D5DB",
    borderRadius: 6,
    marginBottom: 6,
  },

  subtitle: {
    height: 12,
    width: "80%",
    backgroundColor: "#D1D5DB",
    borderRadius: 6,
    marginBottom: 6,
  },

  price: {
    height: 14,
    width: "40%",
    backgroundColor: "#D1D5DB",
    borderRadius: 6,
  },

  shimmer: {
    position: "absolute",
    width: "40%",
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.5)",
  },
});