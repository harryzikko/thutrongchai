import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop, Path } from 'react-native-svg';
import { GlassBottleSvg, SailBoatSvg, FishingBoatSvg, GlowingFishSvg } from './OceanBottleArt';

const { width: W, height: H } = Dimensions.get('window');
const HORIZON = H * 0.38;

export const OceanWorld: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  // Wave horizontal translation
  const waveAnim1 = useRef(new Animated.Value(0)).current;
  const waveAnim2 = useRef(new Animated.Value(0)).current;
  const waveAnim3 = useRef(new Animated.Value(0)).current;

  // Floating bottles bobbing
  const bob1 = useRef(new Animated.Value(0)).current;
  const bob2 = useRef(new Animated.Value(0)).current;
  const bob3 = useRef(new Animated.Value(0)).current;

  // Boats drifting
  const boatDrift1 = useRef(new Animated.Value(0)).current;
  const boatDrift2 = useRef(new Animated.Value(0)).current;

  // Fish swimming
  const fishSwim1 = useRef(new Animated.Value(0)).current;
  const fishSwim2 = useRef(new Animated.Value(0)).current;

  // Moon glow pulse
  const moonPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Waves undulating
    Animated.loop(
      Animated.timing(waveAnim1, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(waveAnim2, {
        toValue: 1,
        duration: 6500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(waveAnim3, {
        toValue: 1,
        duration: 4800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // 2. Bottles bobbing up and down + subtle rocking
    Animated.loop(
      Animated.sequence([
        Animated.timing(bob1, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bob1, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(bob2, {
          toValue: 1,
          duration: 4100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bob2, {
          toValue: 0,
          duration: 4100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(bob3, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bob3, {
          toValue: 0,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 3. Horizon Boats Drifting
    Animated.loop(
      Animated.timing(boatDrift1, {
        toValue: 1,
        duration: 55000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(boatDrift2, {
        toValue: 1,
        duration: 45000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // 4. Glowing Fish Swimming
    Animated.loop(
      Animated.timing(fishSwim1, {
        toValue: 1,
        duration: 28000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(fishSwim2, {
        toValue: 1,
        duration: 22000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // 5. Moon Pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(moonPulse, {
          toValue: 1,
          duration: 4000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(moonPulse, {
          toValue: 0,
          duration: 4000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Wave path generators for smooth tiling
  const waveTranslate1 = waveAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -W],
  });

  const waveTranslate2 = waveAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [-W, 0],
  });

  const waveTranslate3 = waveAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -W],
  });

  // Bottle 1 (Foreground Center - Big)
  const bottle1Y = bob1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -16],
  });
  const bottle1Rot = bob1.interpolate({
    inputRange: [0, 1],
    outputRange: ['-6deg', '7deg'],
  });

  // Bottle 2 (Mid-distance Left - Medium)
  const bottle2Y = bob2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -11],
  });
  const bottle2Rot = bob2.interpolate({
    inputRange: [0, 1],
    outputRange: ['4deg', '-6deg'],
  });

  // Bottle 3 (Distant Right - Small)
  const bottle3Y = bob3.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });
  const bottle3Rot = bob3.interpolate({
    inputRange: [0, 1],
    outputRange: ['-4deg', '5deg'],
  });

  // Boat 1 drift (Right to Left)
  const boat1X = boatDrift1.interpolate({
    inputRange: [0, 1],
    outputRange: [W + 80, -100],
  });

  // Boat 2 drift (Left to Right)
  const boat2X = boatDrift2.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, W + 80],
  });

  // Fish swim
  const fish1X = fishSwim1.interpolate({
    inputRange: [0, 1],
    outputRange: [W + 60, -80],
  });

  const fish2X = fishSwim2.interpolate({
    inputRange: [0, 1],
    outputRange: [-80, W + 60],
  });

  return (
    <View style={styles.container}>
      {/* 1. Deep Oceanic Night Sky Gradient */}
      <LinearGradient
        colors={['#030818', '#0b1d4d', '#12306a']}
        locations={[0, 0.22, 0.38]}
        style={[StyleSheet.absoluteFill, { height: HORIZON }]}
      />

      {/* 2. Deep Water Body Gradient */}
      <LinearGradient
        colors={['#0e2a5c', '#091c3d', '#040d1a', '#020710']}
        locations={[0, 0.25, 0.65, 1]}
        style={[StyleSheet.absoluteFill, { top: HORIZON, height: H - HORIZON }]}
      />

      {/* 3. Celestial Sphere: Moon & Ambient Stars */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width={W} height={H}>
          <Defs>
            <RadialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <Stop offset="25%" stopColor="#cfe6f5" stopOpacity="0.55" />
              <Stop offset="55%" stopColor="#8fe3f0" stopOpacity="0.2" />
              <Stop offset="100%" stopColor="#0b1d4d" stopOpacity="0" />
            </RadialGradient>

            <RadialGradient id="seaPlankton" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#8fe3f0" stopOpacity="0.18" />
              <Stop offset="100%" stopColor="#040d1a" stopOpacity="0" />
            </RadialGradient>
          </Defs>

          {/* Luminous Full Moon in Upper-Right Sky */}
          <Circle cx={W * 0.78} cy={HORIZON * 0.42} r={38} fill="url(#moonGlow)" />
          <Circle cx={W * 0.78} cy={HORIZON * 0.42} r={14} fill="#f8fafc" opacity={0.92} />

          {/* Lunar Reflection Aura on Water */}
          <Circle cx={W * 0.78} cy={HORIZON + 50} r={W * 0.35} fill="url(#seaPlankton)" />

          {/* Ambient Twinkling Stars */}
          <Circle cx={W * 0.12} cy={HORIZON * 0.22} r={1.5} fill="#ffffff" opacity={0.75} />
          <Circle cx={W * 0.28} cy={HORIZON * 0.12} r={1.2} fill="#8fe3f0" opacity={0.8} />
          <Circle cx={W * 0.45} cy={HORIZON * 0.28} r={1.6} fill="#ffffff" opacity={0.65} />
          <Circle cx={W * 0.62} cy={HORIZON * 0.18} r={1.3} fill="#cfe6f5" opacity={0.7} />
          <Circle cx={W * 0.9} cy={HORIZON * 0.15} r={1.4} fill="#8fe3f0" opacity={0.6} />
          <Circle cx={W * 0.2} cy={HORIZON * 0.34} r={1.2} fill="#ffffff" opacity={0.5} />
          <Circle cx={W * 0.38} cy={HORIZON * 0.08} r={1.8} fill="#ffffff" opacity={0.85} />
          <Circle cx={W * 0.7} cy={HORIZON * 0.3} r={1.1} fill="#cfe6f5" opacity={0.55} />

          {/* Bioluminescent Plankton in Deep Ocean */}
          <Circle cx={W * 0.15} cy={HORIZON + 120} r={1.5} fill="#8fe3f0" opacity={0.6} />
          <Circle cx={W * 0.85} cy={HORIZON + 160} r={1.8} fill="#5fd1c6" opacity={0.55} />
          <Circle cx={W * 0.32} cy={HORIZON + 240} r={1.4} fill="#8fe3f0" opacity={0.5} />
          <Circle cx={W * 0.68} cy={HORIZON + 300} r={1.6} fill="#5fd1c6" opacity={0.6} />
          <Circle cx={W * 0.22} cy={HORIZON + 380} r={2.0} fill="#8fe3f0" opacity={0.45} />
        </Svg>
      </View>

      {/* 4. Horizon Boats Drifting (Behind Foreground Waves) */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Distant Sailboat (Upper horizon) */}
        <Animated.View
          style={{
            position: 'absolute',
            top: HORIZON - 34,
            transform: [{ translateX: boat1X }],
          }}
        >
          <SailBoatSvg width={46} height={36} opacity={0.65} />
        </Animated.View>

        {/* Fishing Boat with Warm Glowing Lantern (Mid-horizon) */}
        <Animated.View
          style={{
            position: 'absolute',
            top: HORIZON - 20,
            transform: [{ translateX: boat2X }],
          }}
        >
          <FishingBoatSvg width={48} height={28} opacity={0.75} />
        </Animated.View>
      </View>

      {/* 5. Layered Undulating Ocean Waves */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Wave Layer 1 (Horizon Depth) */}
        <Animated.View
          style={{
            position: 'absolute',
            top: HORIZON - 6,
            left: 0,
            width: W * 2,
            height: 48,
            transform: [{ translateX: waveTranslate1 }],
          }}
        >
          <Svg width={W * 2} height={48} viewBox={`0 0 ${W * 2} 48`}>
            <Path
              d={`M0,18 Q${W * 0.25},6 ${W * 0.5},18 T${W},18 T${W * 1.5},18 T${W * 2},18 L${W * 2},48 L0,48 Z`}
              fill="rgba(14, 42, 92, 0.75)"
            />
          </Svg>
        </Animated.View>

        {/* Distant Small Glass Bottle 3 */}
        <Animated.View
          style={{
            position: 'absolute',
            top: HORIZON + 24,
            right: W * 0.18,
            transform: [{ translateY: bottle3Y }, { rotate: bottle3Rot }],
          }}
        >
          <GlassBottleSvg width={22} height={48} opacity={0.7} />
        </Animated.View>

        {/* Wave Layer 2 (Mid-water Swell) */}
        <Animated.View
          style={{
            position: 'absolute',
            top: HORIZON + 38,
            left: 0,
            width: W * 2,
            height: 64,
            transform: [{ translateX: waveTranslate2 }],
          }}
        >
          <Svg width={W * 2} height={64} viewBox={`0 0 ${W * 2} 64`}>
            <Path
              d={`M0,24 Q${W * 0.25},10 ${W * 0.5},24 T${W},24 T${W * 1.5},24 T${W * 2},24 L${W * 2},64 L0,64 Z`}
              fill="rgba(9, 28, 61, 0.82)"
            />
          </Svg>
        </Animated.View>

        {/* Mid-distance Floating Bottle 2 */}
        <Animated.View
          style={{
            position: 'absolute',
            top: HORIZON + 75,
            left: W * 0.14,
            transform: [{ translateY: bottle2Y }, { rotate: bottle2Rot }],
          }}
        >
          <GlassBottleSvg width={30} height={66} opacity={0.82} />
        </Animated.View>

        {/* Glowing Fish 1 (swimming right to left) */}
        <Animated.View
          style={{
            position: 'absolute',
            top: HORIZON + 140,
            transform: [{ translateX: fish1X }],
          }}
        >
          <GlowingFishSvg width={30} height={15} color="#8fe3f0" opacity={0.65} />
        </Animated.View>

        {/* Glowing Fish 2 (swimming left to right) */}
        <Animated.View
          style={{
            position: 'absolute',
            top: HORIZON + 220,
            transform: [{ translateX: fish2X }],
          }}
        >
          <GlowingFishSvg width={36} height={18} color="#ffb88a" opacity={0.7} />
        </Animated.View>

        {/* Wave Layer 3 (Foreground Rolling Swell) */}
        <Animated.View
          style={{
            position: 'absolute',
            top: HORIZON + 160,
            left: 0,
            width: W * 2,
            height: 80,
            transform: [{ translateX: waveTranslate3 }],
          }}
        >
          <Svg width={W * 2} height={80} viewBox={`0 0 ${W * 2} 80`}>
            <Path
              d={`M0,32 Q${W * 0.25},14 ${W * 0.5},32 T${W},32 T${W * 1.5},32 T${W * 2},32 L${W * 2},80 L0,80 Z`}
              fill="rgba(4, 13, 26, 0.88)"
            />
          </Svg>
        </Animated.View>
      </View>

      {/* 6. Foreground Big Luminescent Floating Bottle (Center Stage) */}
      <View
        style={{
          position: 'absolute',
          top: HORIZON + 70,
          left: 0,
          right: 0,
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <Animated.View
          style={{
            transform: [{ translateY: bottle1Y }, { rotate: bottle1Rot }],
            alignItems: 'center',
          }}
        >
          {/* Bioluminescent Oceanic Halo Glow */}
          <View
            style={{
              position: 'absolute',
              width: 130,
              height: 130,
              borderRadius: 65,
              backgroundColor: 'rgba(143, 227, 240, 0.12)',
              top: 5,
            }}
          />
          {/* Authentic Glass Bottle with Rolled Parchment inside */}
          <GlassBottleSvg width={58} height={130} opacity={0.96} />
        </Animated.View>
      </View>

      {/* 7. Foreground Content (Header, Actions, Bottom Buttons) */}
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030818',
  },
  content: {
    flex: 1,
  },
});
