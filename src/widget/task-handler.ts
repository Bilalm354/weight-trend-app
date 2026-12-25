import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { loadRows, loadSettings } from '@/lib/storage';

import { todayKey, type WidgetData } from './data';
import { renderTrendWidget } from './TrendWidget';

/** Must match the widget names in app.config.ts. */
export const WIDGET_NAMES = ['TrendWide', 'TrendSmall'];

export function loadWidgetData(): WidgetData {
  const { unit, theme } = loadSettings();
  const entries = loadRows()
    .filter((row) => !row.hidden)
    .map(({ date, kg }) => ({ date, kg }));
  return { entries, today: todayKey(), unit, theme };
}

/** Android calls this when a widget is added, resized, or due a refresh. */
export async function widgetTaskHandler({
  widgetAction,
  widgetInfo,
  renderWidget,
}: WidgetTaskHandlerProps): Promise<void> {
  if (widgetAction === 'WIDGET_DELETED') return;
  renderWidget(renderTrendWidget(loadWidgetData(), widgetInfo.width));
}
