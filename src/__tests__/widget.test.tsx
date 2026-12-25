import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { buildWidgetTree } from 'react-native-android-widget/lib/commonjs/api/build-widget-tree';

import { widgetTaskHandler } from '@/widget/task-handler';

import { ENTRIES, seed } from './helpers';

type Drawn = { light: React.JSX.Element; dark: React.JSX.Element };

/** Runs the same code Android does, down to the tree the native side draws. */
async function draw(width: number, widgetAction: WidgetTaskHandlerProps['widgetAction']) {
  const renderWidget = jest.fn();
  await widgetTaskHandler({
    widgetAction,
    widgetInfo: { widgetName: 'TrendWide', width, height: 160 } as WidgetTaskHandlerProps['widgetInfo'],
    renderWidget,
  });
  return renderWidget.mock.calls[0]?.[0];
}
const text = (element: React.JSX.Element) => JSON.stringify(buildWidgetTree(element));

beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 11, 25, 8) }));
afterEach(() => jest.useRealTimers());

it('draws the wide widget in both themes', async () => {
  seed(ENTRIES.slice(0, -1));
  const { light, dark }: Drawn = await draw(340, 'WIDGET_ADDED');
  expect(text(light)).toContain('76.4');
  expect(text(light)).toContain('kg on last week');
  expect(text(light)).toContain('Log today');
  expect(text(light)).toContain('<path');
  expect(text(dark)).not.toBe(text(light));
});

it('drops the chart and button when small', async () => {
  seed();
  const { light }: Drawn = await draw(160, 'WIDGET_RESIZED');
  expect(text(light)).toContain('−0.6 kg');
  expect(text(light)).not.toContain('<path');
  expect(text(light)).not.toContain('today');
});

it('offers an edit once today is logged, in stone and a fixed theme', async () => {
  seed(ENTRIES, { unit: 'st', theme: 'dark' });
  const element = await draw(340, 'WIDGET_UPDATE');
  expect(text(element)).toContain('Edit today');
  expect(text(element)).toContain('12st');
});

it('asks for a first weight, and draws nothing once removed', async () => {
  seed([]);
  const { light }: Drawn = await draw(340, 'WIDGET_ADDED');
  expect(text(light)).toContain('Log a weight');
  expect(await draw(340, 'WIDGET_DELETED')).toBeUndefined();
});
