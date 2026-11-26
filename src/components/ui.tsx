import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { colors, fonts, radii, spacing } from '@/src/theme/colors';

export function Screen({
  children,
  style,
  ambient = false,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  /** Soft golden-hour wash behind content */
  ambient?: boolean;
}) {
  return (
    <View style={[styles.screen, style]}>
      {ambient ? (
        <LinearGradient
          colors={['#1A140E', '#070B12', '#0A1218']}
          locations={[0, 0.45, 1]}
          start={{ x: 0.15, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {/* Soft amber glow top-right */}
      {ambient ? (
        <View style={styles.glowOrb} pointerEvents="none" />
      ) : null}
      {children}
    </View>
  );
}

export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const titleSize = size === 'lg' ? 42 : size === 'sm' ? 22 : 32;
  return (
    <View style={styles.brandWrap}>
      <Text style={[styles.brandCn, { fontSize: titleSize, lineHeight: titleSize * 1.2 }]}>
        日迹
      </Text>
      <Text style={styles.brandEn}>DayClip</Text>
    </View>
  );
}

export function Title({ children }: { children: React.ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Subtitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.subtitle}>{children}</Text>;
}

export function Muted({ children }: { children: React.ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

export function Card({
  children,
  selected,
  onPress,
  tone = 'default',
}: {
  children: React.ReactNode;
  selected?: boolean;
  onPress?: () => void;
  tone?: 'default' | 'quiet' | 'accent';
}) {
  const body = (
    <View
      style={[
        styles.card,
        tone === 'quiet' && styles.cardQuiet,
        tone === 'accent' && styles.cardAccent,
        selected && styles.cardSelected,
      ]}
    >
      {children}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => pressed && { opacity: 0.88, transform: [{ scale: 0.995 }] }}
    >
      {body}
    </Pressable>
  );
}

/** Vertical 9:16 film frame for preview / hero */
export function FilmFrame({
  children,
  height = 220,
}: {
  children: React.ReactNode;
  height?: number;
}) {
  return (
    <View style={[styles.filmFrame, { height }]}>
      <View style={styles.filmSprocketCol}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={`l-${i}`} style={styles.sprocket} />
        ))}
      </View>
      <View style={styles.filmStage}>{children}</View>
      <View style={styles.filmSprocketCol}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={`r-${i}`} style={styles.sprocket} />
        ))}
      </View>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.primaryBtn,
        (disabled || loading) && styles.btnDisabled,
        pressed && !disabled && { opacity: 0.92, transform: [{ scale: 0.99 }] },
      ]}
    >
      <LinearGradient
        colors={[colors.accent, colors.accentDeep]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.primaryBtnFill}
      >
        {loading ? (
          <ActivityIndicator color={colors.onAccent} />
        ) : (
          <Text style={styles.primaryBtnText}>{label}</Text>
        )}
      </LinearGradient>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.secondaryBtn,
        disabled && styles.btnDisabled,
        pressed && !disabled && { opacity: 0.9 },
      ]}
    >
      <Text style={styles.secondaryBtnText}>{label}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      {...props}
      style={[styles.input, props.style]}
    />
  );
}

export function FooterBar({ children }: { children: React.ReactNode }) {
  return <View style={styles.footer}>{children}</View>;
}

/** One-shot soft entrance for home hero */
export function FadeIn({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 520,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 520,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  glowOrb: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.glow,
    opacity: 0.55,
  },
  brandWrap: {
    marginBottom: spacing.md,
  },
  brandCn: {
    color: colors.text,
    fontFamily: fonts.displayBold,
    letterSpacing: 2,
  },
  brandEn: {
    marginTop: 2,
    color: colors.accent,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    letterSpacing: 3,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 38,
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: spacing.lg,
    maxWidth: 340,
  },
  muted: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  cardQuiet: {
    backgroundColor: 'transparent',
    borderColor: colors.border,
  },
  cardAccent: {
    backgroundColor: colors.accentSoft,
    borderColor: 'rgba(232, 160, 92, 0.35)',
  },
  cardSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  filmFrame: {
    flexDirection: 'row',
    backgroundColor: '#05070B',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.filmEdge,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  filmSprocketCol: {
    width: 18,
    justifyContent: 'space-evenly',
    alignItems: 'center',
    backgroundColor: '#0A0D12',
    paddingVertical: 8,
  },
  sprocket: {
    width: 8,
    height: 10,
    borderRadius: 2,
    backgroundColor: 'rgba(243,237,227,0.12)',
  },
  filmStage: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  primaryBtn: {
    borderRadius: radii.md,
    overflow: 'hidden',
    minHeight: 52,
  },
  primaryBtnFill: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  primaryBtnText: {
    color: colors.onAccent,
    fontSize: 16,
    fontFamily: fonts.bodySemi,
  },
  secondaryBtn: {
    backgroundColor: 'transparent',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 52,
  },
  secondaryBtnText: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.bodySemi,
  },
  btnDisabled: {
    opacity: 0.45,
  },
  chip: {
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.bodyMedium,
  },
  chipTextActive: {
    color: colors.accent,
    fontFamily: fonts.bodySemi,
  },
  input: {
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    color: colors.text,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: fonts.body,
  },
  footer: {
    marginTop: 'auto',
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
});
