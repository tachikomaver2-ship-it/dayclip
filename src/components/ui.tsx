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
  ambient = true,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  ambient?: boolean;
}) {
  return (
    <View style={[styles.screen, style]}>
      {ambient ? (
        <LinearGradient
          colors={['#1A160E', '#050505', '#050505']}
          locations={[0, 0.38, 1]}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 0.7 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {children}
    </View>
  );
}

export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const titleSize = size === 'lg' ? 48 : size === 'sm' ? 22 : 34;
  return (
    <View style={styles.brandWrap}>
      <Text
        style={[
          styles.brandCn,
          { fontSize: titleSize, lineHeight: titleSize * 1.15 },
        ]}
      >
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

export function StepBar({
  current,
  total = 5,
}: {
  current: number;
  total?: number;
}) {
  return (
    <View style={styles.stepBar}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.stepDot,
            i < current && styles.stepDotDone,
            i === current - 1 && styles.stepDotActive,
          ]}
        />
      ))}
    </View>
  );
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
      style={({ pressed }) =>
        pressed && { opacity: 0.88, transform: [{ scale: 0.992 }] }
      }
    >
      {body}
    </Pressable>
  );
}

export function FilmStage({
  children,
  height = 280,
}: {
  children: React.ReactNode;
  height?: number;
}) {
  return (
    <View style={[styles.filmStage, { minHeight: height }]}>
      <LinearGradient
        colors={['#2A2214', '#12100C', '#0A0A0A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.filmStageInner}>{children}</View>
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
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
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

export function FadeIn({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 420,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 420,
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

/** Back-compat alias */
export const FilmFrame = FilmStage;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  brandWrap: {
    marginBottom: spacing.md,
  },
  brandCn: {
    color: colors.text,
    fontFamily: fonts.displayBold,
    letterSpacing: 4,
  },
  brandEn: {
    marginTop: 4,
    color: colors.accent,
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    letterSpacing: 4,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 40,
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: spacing.lg,
    maxWidth: 360,
  },
  muted: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  stepBar: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: spacing.md,
  },
  stepDot: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.surfaceElevated,
  },
  stepDotDone: {
    backgroundColor: 'rgba(245,196,81,0.35)',
  },
  stepDotActive: {
    backgroundColor: colors.accent,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardQuiet: {
    backgroundColor: 'transparent',
  },
  cardAccent: {
    backgroundColor: colors.accentSoft,
    borderColor: 'rgba(245, 196, 81, 0.4)',
  },
  cardSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  filmStage: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.filmEdge,
    marginBottom: spacing.md,
  },
  filmStageInner: {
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
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: colors.surface,
    minHeight: 40,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 14,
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
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: fonts.body,
    minHeight: 48,
  },
  footer: {
    marginTop: 'auto',
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
});
