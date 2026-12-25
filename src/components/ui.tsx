import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text as NativeText, View, type TextProps } from 'react-native';

import { fonts, type Palette } from '@/lib/palette';
import { useTheme } from '@/lib/theme';

type AppTextProps = TextProps & {
  size?: number;
  font?: keyof typeof fonts;
  color?: keyof Palette;
};

export function Text({ size = 16, font = 'regular', color = 'text', style, ...rest }: AppTextProps) {
  const theme = useTheme();
  return (
    <NativeText
      {...rest}
      style={[{ fontSize: size, fontFamily: fonts[font], color: theme[color] }, style]}
    />
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  kind?: 'primary' | 'secondary';
};

export function Button({ label, onPress, disabled = false, kind = 'primary' }: ButtonProps) {
  const theme = useTheme();
  const primary = kind === 'primary' && !disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: primary ? theme.accent : theme.button, opacity: pressed ? 0.8 : 1 },
      ]}>
      <Text size={18} font="semibold" color={primary ? 'onAccent' : disabled ? 'muted' : 'text'}>
        {label}
      </Text>
    </Pressable>
  );
}

type SegmentsProps<T extends string> = {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
};

export function Segments<T extends string>({ label, value, options, onChange }: SegmentsProps<T>) {
  const theme = useTheme();
  return (
    <Section title={label}>
      <SegmentRow background={theme.card}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(option.value)}
              style={[styles.segment, selected && { backgroundColor: theme.accent }]}>
              <Text font="semibold" color={selected ? 'onAccent' : 'text'}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </SegmentRow>
    </Section>
  );
}

function SegmentRow({ background, children }: { background: string; children: ReactNode }) {
  return (
    <View accessibilityRole="radiogroup" style={[styles.segments, { backgroundColor: background }]}>
      {children}
    </View>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text size={18} font="semibold" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  segments: { flexDirection: 'row', borderRadius: 18, padding: 4, gap: 4 },
  segment: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { gap: 12 },
});
