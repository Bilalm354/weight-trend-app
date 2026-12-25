import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { buildChart, CHART_DAYS } from '@/lib/chart';
import { addDays, formatShort } from '@/lib/dates';
import { fonts } from '@/lib/palette';
import type { Entry } from '@/lib/stats';
import { useTheme } from '@/lib/theme';
import type { Unit } from '@/lib/units';

import { Text } from './ui';

const HEIGHT = 220;

type Props = { entries: Entry[]; today: string; unit: Unit; goalKg: number | null };

export function TrendChart({ entries, today, unit, goalKg }: Props) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const labelWidth = unit === 'kg' ? 34 : 58;
  const plotWidth = Math.max(0, width - labelWidth);
  const chart = buildChart({ entries, today, unit, goalKg, width: plotWidth, height: HEIGHT });

  return (
    <View style={styles.wrap} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 ? (
        <Svg
          width={width}
          height={HEIGHT}
          accessibilityRole="image"
          accessibilityLabel="Daily weights as dots with the 7-day average as a line, last four weeks">
          {chart.ticks.map((tick) => (
            <Line
              key={tick.label}
              x1={0}
              x2={plotWidth}
              y1={tick.y}
              y2={tick.y}
              stroke={theme.grid}
              strokeWidth={1}
            />
          ))}
          {chart.ticks.map((tick) => (
            <SvgText
              key={tick.label}
              x={width}
              y={tick.y + 4}
              textAnchor="end"
              fontSize={13}
              fontFamily={fonts.regular}
              fill={theme.muted}>
              {tick.label}
            </SvgText>
          ))}
          {chart.goalY !== null ? (
            <Line
              x1={0}
              x2={plotWidth}
              y1={chart.goalY}
              y2={chart.goalY}
              stroke={theme.accent}
              strokeWidth={2}
              strokeDasharray="2 6"
              strokeLinecap="round"
            />
          ) : null}
          {chart.dots.map((dot) => (
            <Circle key={dot.x} cx={dot.x} cy={dot.y} r={3} fill={theme.dot} />
          ))}
          <Path
            d={chart.line}
            fill="none"
            stroke={theme.accent}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {chart.end ? (
            <Circle
              cx={chart.end.x}
              cy={chart.end.y}
              r={7}
              fill={theme.accent}
              stroke={theme.background}
              strokeWidth={3}
            />
          ) : null}
        </Svg>
      ) : null}
      <View style={[styles.dates, { marginRight: labelWidth }]}>
        <Text size={13} color="muted">
          {formatShort(addDays(today, 1 - CHART_DAYS))}
        </Text>
        <Text size={13} color="muted">
          Today
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { minHeight: HEIGHT + 24, gap: 6 },
  dates: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 'auto' },
});
