import { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";

const { width } = Dimensions.get("window");

export default function ProductDetailSkeleton() {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  return (
    <View style={styles.container}>
      <View style={styles.image} />

      <View style={styles.row}>
        <View style={styles.title} />
        <View style={styles.price} />
      </View>

      <View style={styles.line} />
      <View style={styles.lineSmall} />
      <View style={styles.line} />

      <Animated.View
        style={[
          styles.shimmer,
          {
            transform: [{ translateX }],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },

  image: {
    width: "100%",
    height: 240,
    borderRadius: 20,
    backgroundColor: "#E5E7EB",
    marginBottom: 24,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  title: {
    width: "60%",
    height: 20,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
  },

  price: {
    width: 70,
    height: 20,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
  },

  line: {
    width: "100%",
    height: 14,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
    marginBottom: 12,
  },

  lineSmall: {
    width: "70%",
    height: 14,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
    marginBottom: 12,
  },

  shimmer: {
    position: "absolute",
    width: "40%",
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.5)",
  },
});