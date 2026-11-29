import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Circle, Line, Path, Defs, RadialGradient, Stop } from 'react-native-svg';
import { SoundService } from '../services/soundService';
import { COLORS } from '../constants/theme';

const { width, height } = Dimensions.get('window');

interface NetFishingOverlayProps {
  visible: boolean;
  onAnimationComplete: () => void;
}

export const NetFishingOverlay: React.FC<NetFishingOverlayProps> = ({
  visible,
  onAnimationComplete
}) => {
  const plungeAnim = useRef(new Animated.Value(0)).current; // 0 = top, 1 = deep sea, 2 = hauled up
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    if (!visible) {
      plungeAnim.setValue(0);
      rippleAnim.setValue(0);
      return;
    }

    // Trigger initial nautical plunge haptics
    SoundService.triggerPlungeHaptic();

    // Glow pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.4, duration: 600, useNativeDriver: true })
      ])
    ).start();

    // Sequence:
    // 1. Drop into deep water (0 -> 1 in 800ms)
    // 2. Pause while ripples spread (800ms)
    // 3. Haul up to surface (1 -> 0.45 in 750ms)
    Animated.sequence([
      Animated.timing(plungeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true
      }),
      Animated.parallel([
        Animated.timing(rippleAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true
        }),
        Animated.timing(plungeAnim, {
          toValue: 0.48,
          duration: 950,
          useNativeDriver: true
        })
      ])
    ]).start(() => {
      SoundService.triggerSuccessHaptic();
      onAnimationComplete();
    });
  }, [visible]);

  if (!visible) return null;

  const netTranslateY = plungeAnim.interpolate({
    inputRange: [0, 0.48, 1],
    outputRange: [-180, height * 0.28, height * 0.45]
  });

  const rippleScale = rippleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 2.2]
  });

  const rippleOpacity = rippleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.8, 0.4, 0]
  });

  return (
    <View style={styles.overlay} pointerEvents="auto">
      {/* Expanding Water Ripples */}
      <Animated.View
        style={[
          styles.rippleContainer,
          {
            transform: [{ scale: rippleScale }],
            opacity: rippleOpacity
          }
        ]}
      >
        <Svg width={260} height={260}>
          <Defs>
            <RadialGradient id="ripGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#8fe3f0" stopOpacity="0.4" />
              <Stop offset="70%" stopColor="#5fd1c6" stopOpacity="0.15" />
              <Stop offset="100%" stopColor="#040d1a" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="130" cy="130" r="120" stroke="#8fe3f0" strokeWidth="2.5" fill="url(#ripGlow)" />
          <Circle cx="130" cy="130" r="80" stroke="#5fd1c6" strokeWidth="1.8" fill="none" opacity={0.6} />
          <Circle cx="130" cy="130" r="45" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity={0.8} />
        </Svg>
      </Animated.View>

      {/* Hoisting Rope & Diamond Net Assembly */}
      <Animated.View
        style={[
          styles.netAssembly,
          {
            transform: [{ translateY: netTranslateY }]
          }
        ]}
      >
        <Svg width={200} height={320} viewBox="0 0 200 320">
          {/* Braided Nautical Rope */}
          <Line x1="100" y1="0" x2="100" y2="70" stroke="#c29b62" strokeWidth="4" strokeDasharray="3,2" />
          <Circle cx="100" cy="72" r="7" stroke="#e0be82" strokeWidth="3" fill="#040d1a" />

          {/* Net Top Ropes to Floats */}
          <Line x1="100" y1="75" x2="45" y2="120" stroke="#c29b62" strokeWidth="2" />
          <Line x1="100" y1="75" x2="155" y2="120" stroke="#c29b62" strokeWidth="2" />
          <Line x1="100" y1="75" x2="100" y2="125" stroke="#c29b62" strokeWidth="2" />

          {/* Cork Floats */}
          <Circle cx="45" cy="120" r="6" fill="#d97706" stroke="#fbbf24" strokeWidth="1.5" />
          <Circle cx="155" cy="120" r="6" fill="#d97706" stroke="#fbbf24" strokeWidth="1.5" />
          <Circle cx="100" cy="125" r="7" fill="#d97706" stroke="#fbbf24" strokeWidth="1.5" />

          {/* Diamond Mesh Netting Basket */}
          <Path
            d="M 45 120 Q 100 240 155 120"
            stroke="#8fe3f0"
            strokeWidth="2"
            fill="rgba(143, 227, 240, 0.08)"
          />
          {/* Diagonal Cross Weaves */}
          <Line x1="55" y1="135" x2="135" y2="185" stroke="#8fe3f0" strokeWidth="1.2" opacity={0.6} />
          <Line x1="75" y1="125" x2="145" y2="165" stroke="#8fe3f0" strokeWidth="1.2" opacity={0.6} />
          <Line x1="145" y1="135" x2="65" y2="185" stroke="#8fe3f0" strokeWidth="1.2" opacity={0.6} />
          <Line x1="125" y1="125" x2="55" y2="165" stroke="#8fe3f0" strokeWidth="1.2" opacity={0.6} />

          {/* Luminescent Bottle Trapped Inside Net */}
          <Path
            d="M 96 145 L 104 145 L 104 153 L 112 165 L 112 210 Q 100 220 88 210 L 88 165 L 96 153 Z"
            fill="rgba(143, 227, 240, 0.35)"
            stroke="#8fe3f0"
            strokeWidth="2"
          />
          {/* Glowing Parchment Scroll Inside */}
          <Path d="M 92 172 L 108 172 L 106 200 L 94 200 Z" fill="#cfe6f5" opacity={0.85} />
          {/* Red Wax Seal */}
          <Circle cx="100" cy="186" r="4.5" fill="#e11d48" stroke="#f43f5e" strokeWidth="1" />
          {/* Cork Stopper */}
          <Path d="M 97 141 L 103 141 L 104 145 L 96 145 Z" fill="#92400e" />

          {/* Lead Sinkers at Net Bottom */}
          <Circle cx="85" cy="216" r="3.5" fill="#64748b" />
          <Circle cx="100" cy="219" r="4" fill="#64748b" />
          <Circle cx="115" cy="216" r="3.5" fill="#64748b" />
        </Svg>
      </Animated.View>

      {/* Atmospheric Caption */}
      <View style={styles.captionContainer}>
        <Text style={styles.captionTitle}>Đang kéo lưới vớt chai...</Text>
        <Text style={styles.captionSub}>Lắng nghe tiếng sóng đại dương vỗ về</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(2, 8, 18, 0.85)',
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rippleContainer: {
    position: 'absolute',
    top: height * 0.38,
    alignSelf: 'center',
    width: 260,
    height: 260,
    justifyContent: 'center',
    alignItems: 'center',
  },
  netAssembly: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: 200,
    height: 320,
    alignItems: 'center',
  },
  captionContainer: {
    position: 'absolute',
    bottom: 80,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  captionTitle: {
    color: '#8fe3f0',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  captionSub: {
    color: 'rgba(207, 230, 245, 0.7)',
    fontSize: 12,
    marginTop: 4,
  },
});
