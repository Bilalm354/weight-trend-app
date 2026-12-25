import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';

import { buildChart } from '@/lib/chart';
import { fonts, palettes, type Palette } from '@/lib/palette';
import { formatChange, weightParts } from '@/lib/units';

import { widgetSummary, type WidgetData } from './data';

const CHART = { width: 140, height: 56 };
/** Below this many dp there is no room for the chart and button. */
const WIDE = 250;

type Props = { data: WidgetData; width: number; palette: Palette };

function Sparkline({ data, palette }: { data: WidgetData; palette: Palette }) {
  'use no memo';
  const chart = buildChart({ entries: data.entries, today: data.today, ...CHART, padding: 6 });
  const end = chart.end
    ? `<circle cx="${chart.end.x}" cy="${chart.end.y}" r="5" fill="${palette.accent}"/>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CHART.width}" height="${CHART.height}" viewBox="0 0 ${CHART.width} ${CHART.height}"><path d="${chart.line || 'M0 0'}" fill="none" stroke="${palette.accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${end}</svg>`;
  return <SvgWidget svg={svg} style={CHART} />;
}

// Widgets are drawn by Android, not React, so the React Compiler must leave them alone.
export function TrendWidget({ data, width, palette }: Props) {
  'use no memo';
  const wide = width >= WIDE;
  const { averageKg, changeKg, loggedToday } = widgetSummary(data);
  const parts = averageKg === null ? null : weightParts(averageKg, data.unit);
  const numberSize = data.unit === 'kg' ? (wide ? 60 : 54) : wide ? 38 : 32;

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      accessibilityLabel="Weight Trend"
      style={{
        width: 'match_parent',
        height: 'match_parent',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: palette.background,
        borderRadius: 24,
        paddingHorizontal: 18,
        paddingVertical: 12,
      }}>
      <FlexWidget style={{ flexDirection: 'column' }}>
        <TextWidget
          text="7-day average"
          style={{ fontFamily: fonts.medium, fontSize: 14, color: palette.muted }}
        />
        {parts ? (
          <FlexWidget style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            {parts.map((part) => (
              <TextWidget
                key={part.label}
                text={data.unit === 'kg' ? part.value : `${part.value}${part.label} `}
                allowFontScaling={false}
                maxLines={1}
                style={{ fontFamily: fonts.number, fontSize: numberSize, color: palette.text }}
              />
            ))}
          </FlexWidget>
        ) : (
          <TextWidget
            text="Log a weight"
            style={{ fontFamily: fonts.semibold, fontSize: 20, color: palette.text }}
          />
        )}
        {changeKg !== null ? (
          <TextWidget
            text={`${formatChange(changeKg, data.unit)}${wide ? ' on last week' : ''}`}
            maxLines={1}
            style={{ fontFamily: fonts.semibold, fontSize: 16, color: palette.accent }}
          />
        ) : null}
      </FlexWidget>
      {wide ? (
        <FlexWidget style={{ flexDirection: 'column', alignItems: 'flex-end', flexGap: 8 }}>
          {parts ? <Sparkline data={data} palette={palette} /> : null}
          <FlexWidget
            clickAction="OPEN_APP"
            style={{
              height: 44,
              paddingHorizontal: 18,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 14,
              backgroundColor: loggedToday ? palette.button : palette.accent,
            }}>
            <TextWidget
              text={loggedToday ? 'Edit today' : 'Log today'}
              style={{
                fontFamily: fonts.semibold,
                fontSize: 16,
                color: loggedToday ? palette.text : palette.onAccent,
              }}
            />
          </FlexWidget>
        </FlexWidget>
      ) : null}
    </FlexWidget>
  );
}

/** Follows the phone's dark mode unless a theme was picked in the app. */
export function renderTrendWidget(data: WidgetData, width: number) {
  const light = <TrendWidget data={data} width={width} palette={palettes.light} />;
  const dark = <TrendWidget data={data} width={width} palette={palettes.dark} />;
  if (data.theme === 'light') return light;
  if (data.theme === 'dark') return dark;
  return { light, dark };
}
