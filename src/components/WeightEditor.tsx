import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { fonts } from '@/lib/palette';
import { useTheme } from '@/lib/theme';
import { parseFields, stepLabel, stepWeight, toFields, type Unit } from '@/lib/units';

import { Button, Text } from './ui';

type Props = {
  title: string;
  hint?: string;
  unit: Unit;
  /** What the boxes start with. Null leaves them empty. */
  initialKg: number | null;
  /** What is already stored, so an unchanged weight shows as saved. */
  savedKg: number | null;
  saveLabel: string;
  onSave: (kg: number) => void;
};

const FIELD_NAMES = { kg: ['Weight in kilograms'], st: ['Stone', 'Pounds'] };
/** Stone needs two boxes in the same space, so everything is a little smaller. */
const SIZES = {
  kg: { font: 56, char: 24, minChars: 3, button: 60 },
  st: { font: 34, char: 17, minChars: 2, button: 52 },
};
const FIELD_UNITS = { kg: ['kg'], st: ['st', 'lb'] };

/** Give it a `key` that changes with the day, unit and saved weight, so it starts fresh. */
export function WeightEditor(props: Props) {
  const { title, hint, unit, initialKg, savedKg, saveLabel, onSave } = props;
  const theme = useTheme();
  const size = SIZES[unit];
  const [fields, setFields] = useState(() => toFields(initialKg, unit));
  const kg = parseFields(fields, unit);
  const unchanged = savedKg !== null && fields.join() === toFields(savedKg, unit).join();
  const empty = fields.every((field) => field.trim() === '');

  const step = (direction: 1 | -1) => {
    if (kg === null) return;
    setFields(toFields(stepWeight(kg, unit, direction), unit));
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
  };

  const save = () => {
    if (kg === null) return;
    Keyboard.dismiss();
    onSave(kg);
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.card }]}>
      <View style={styles.header}>
        <Text font="semibold">{title}</Text>
        {hint ? <Text color="muted">{hint}</Text> : null}
      </View>
      <View style={styles.row}>
        <StepButton direction={-1} unit={unit} onPress={() => step(-1)} />
        <View style={styles.fields}>
          {fields.map((field, index) => (
            <View key={FIELD_NAMES[unit][index]} style={styles.field}>
              <TextInput
                accessibilityLabel={FIELD_NAMES[unit][index]}
                value={field}
                onChangeText={(text) =>
                  setFields(fields.map((old, at) => (at === index ? text : old)))
                }
                keyboardType="decimal-pad"
                returnKeyType="done"
                onSubmitEditing={save}
                selectTextOnFocus
                maxLength={5}
                maxFontSizeMultiplier={1.1}
                placeholder="0"
                placeholderTextColor={theme.muted}
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    fontSize: size.font,
                    width: Math.max(size.minChars, field.length) * size.char + 6,
                  },
                ]}
              />
              <Text color="muted">{FIELD_UNITS[unit][index]}</Text>
            </View>
          ))}
        </View>
        <StepButton direction={1} unit={unit} onPress={() => step(1)} />
      </View>
      {kg === null && !empty ? (
        <Text accessibilityLiveRegion="polite">
          {unit === 'kg'
            ? 'Enter a weight between 20 and 400 kg.'
            : 'Enter stone, then pounds below 14.'}
        </Text>
      ) : null}
      <Button
        label={unchanged ? 'Saved' : saveLabel}
        disabled={kg === null || unchanged}
        onPress={save}
      />
    </View>
  );
}

type StepProps = { direction: 1 | -1; unit: Unit; onPress: () => void };

function StepButton({ direction, unit, onPress }: StepProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${direction === 1 ? 'Up' : 'Down'} ${stepLabel(unit)}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.step,
        {
          width: SIZES[unit].button,
          height: SIZES[unit].button,
          backgroundColor: theme.button,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <Svg width={24} height={24} viewBox="0 0 24 24">
        <Path
          d={direction === 1 ? 'M5 12h14M12 5v14' : 'M5 12h14'}
          stroke={theme.text}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, padding: 20, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fields: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 4 },
  field: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  input: { fontFamily: fonts.number, textAlign: 'center', padding: 0, minHeight: 64 },
  step: {
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
