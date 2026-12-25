import { requestWidgetUpdate } from 'react-native-android-widget';

import { loadWidgetData, WIDGET_NAMES } from './task-handler';
import { renderTrendWidget } from './TrendWidget';

/** Redraws any widgets on the home screen. A widget problem never blocks the app. */
export async function refreshWidgets(): Promise<void> {
  try {
    const data = loadWidgetData();
    await Promise.all(
      WIDGET_NAMES.map((widgetName) =>
        requestWidgetUpdate({
          widgetName,
          renderWidget: ({ width }) => renderTrendWidget(data, width),
        }),
      ),
    );
  } catch (error) {
    console.warn('Could not refresh widgets', error);
  }
}
