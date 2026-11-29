import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

export const OceanBackground: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <View style={styles.container}>
      {/* Deep Sea Linear Gradient */}
      <LinearGradient
        colors={['#030a16', '#06172d', '#08213f', '#031024']}
        locations={[0, 0.4, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Atmospheric Moon Glow & Radial Waves via Native SVG */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width={width} height={height}>
          <Defs>
            <RadialGradient id="moonGlow" cx="50%" cy="15%" r="60%">
              <Stop offset="0%" stopColor="#8fe3f0" stopOpacity="0.12" />
              <Stop offset="50%" stopColor="#2b588c" stopOpacity="0.06" />
              <Stop offset="100%" stopColor="#040d1a" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="deepCurrent" cx="50%" cy="85%" r="50%">
              <Stop offset="0%" stopColor="#5fd1c6" stopOpacity="0.08" />
              <Stop offset="100%" stopColor="#020710" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx={width / 2} cy={height * 0.15} r={width * 0.6} fill="url(#moonGlow)" />
          <Circle cx={width / 2} cy={height * 0.85} r={width * 0.7} fill="url(#deepCurrent)" />
          
          {/* Subtle Ambient Stars */}
          <Circle cx={width * 0.15} cy={height * 0.08} r={1.5} fill="#ffffff" opacity={0.6} />
          <Circle cx={width * 0.82} cy={height * 0.12} r={1.8} fill="#8fe3f0" opacity={0.7} />
          <Circle cx={width * 0.35} cy={height * 0.05} r={1.2} fill="#cfe6f5" opacity={0.5} />
          <Circle cx={width * 0.65} cy={height * 0.09} r={1.6} fill="#ffffff" opacity={0.65} />
          <Circle cx={width * 0.90} cy={height * 0.04} r={1.4} fill="#8fe3f0" opacity={0.4} />
          <Circle cx={width * 0.08} cy={height * 0.18} r={1.3} fill="#ffffff" opacity={0.5} />
          <Circle cx={width * 0.75} cy={height * 0.22} r={1.5} fill="#cfe6f5" opacity={0.6} />
        </Svg>
      </View>

      {/* Screen Content */}
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#040d1a',
  },
  content: {
    flex: 1,
  },
});
