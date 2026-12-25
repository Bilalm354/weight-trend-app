import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { readWeights, requestHealthAccess } from '@/lib/health';
import { loadRows, loadSettings } from '@/lib/storage';
import { getState, refresh } from '@/lib/store';

import { ENTRIES, seed, TODAY } from './helpers';

/** Opens the real screens and lets fonts and the first refresh finish. */
async function open(initialUrl = '/') {
  renderRouter('./src/app', { initialUrl });
  await act(async () => {});
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 25, 8) });
  jest.mocked(readWeights).mockResolvedValue([]);
  jest.mocked(requestHealthAccess).mockResolvedValue('granted');
});
afterEach(() => jest.useRealTimers());

describe('home', () => {
  it('shows the average, weekly change and goal', async () => {
    seed(ENTRIES, { goalKg: 73 });
    await open();
    expect(screen.getByText('76.4')).toBeTruthy();
    expect(screen.getByText('−0.6 kg on last week')).toBeTruthy();
    expect(screen.getByText('3.4 kg above your 73.0 kg goal')).toBeTruthy();
  });

  it('logs today in two taps, starting from yesterday', async () => {
    seed(ENTRIES.slice(0, -1));
    await open();
    expect(screen.getByLabelText('Weight in kilograms').props.value).toBe('76.1');
    fireEvent.press(screen.getByLabelText('Down 0.1 kilograms'));
    fireEvent.press(screen.getByText('Save weight'));
    expect(loadRows().at(-1)).toEqual({
      date: TODAY,
      kg: 76,
      source: 'manual',
      hidden: false,
    });
    expect(screen.getByText('Saved')).toBeTruthy();
  });

  it('starts empty and only saves a believable weight', async () => {
    seed([]);
    await open();
    expect(screen.getByText('Log your weight to start your trend')).toBeTruthy();
    fireEvent.changeText(screen.getByLabelText('Weight in kilograms'), '7');
    fireEvent.press(screen.getByText('Save weight'));
    expect(loadRows()).toEqual([]);
    fireEvent.changeText(screen.getByLabelText('Weight in kilograms'), '80.2');
    fireEvent.press(screen.getByText('Save weight'));
    expect(loadRows()).toHaveLength(1);
  });

  it('shows stone and pounds', async () => {
    seed(ENTRIES, { unit: 'st' });
    await open();
    expect(screen.getByText('−1.4 lb on last week')).toBeTruthy();
    expect(screen.getByLabelText('Stone').props.value).toBe('11');
  });

  it('moves on when the day changes while the app is open', async () => {
    seed();
    await open();
    jest.setSystemTime(new Date(2026, 11, 26, 8));
    await act(() => refresh());
    expect(getState().today).toBe('2026-12-26');
    expect(screen.getByText('Save weight')).toBeTruthy();
  });
});

describe('past days', () => {
  it('edits a day', async () => {
    seed();
    await open('/day/2026-12-20');
    fireEvent.changeText(screen.getByLabelText('Weight in kilograms'), '75.0');
    fireEvent.press(screen.getByText('Save weight'));
    expect(getState().entries.find((entry) => entry.date === '2026-12-20')?.kg).toBe(75);
  });

  it('deletes a day for good, even after an import', async () => {
    seed(ENTRIES, { healthSync: true });
    await open('/day/2026-12-20');
    fireEvent.press(screen.getByText('Delete this day'));
    jest
      .mocked(readWeights)
      .mockResolvedValue([{ time: new Date(2026, 11, 20, 7).toISOString(), kg: 76 }]);
    await act(() => refresh());
    expect(getState().entries.some((entry) => entry.date === '2026-12-20')).toBe(false);
  });

  it('lists gaps to fill in and refuses future days', async () => {
    seed(ENTRIES.slice(0, -1));
    await open('/day/2026-12-26');
    expect(screen.getByText('Yesterday')).toBeTruthy();
    expect(screen.getAllByText('Add')[0]).toBeTruthy();
  });
});

describe('settings', () => {
  it('switches units and theme', async () => {
    seed();
    await open('/settings');
    fireEvent.press(screen.getByText('Stone and lb'));
    fireEvent.press(screen.getByText('Black'));
    expect(loadSettings()).toMatchObject({ unit: 'st', theme: 'dark' });
  });

  it('sets and removes a goal', async () => {
    seed();
    await open('/settings');
    fireEvent.changeText(screen.getByLabelText('Weight in kilograms'), '73');
    fireEvent.press(screen.getByText('Save goal'));
    expect(loadSettings().goalKg).toBe(73);
    fireEvent.press(screen.getByText('Remove goal'));
    expect(loadSettings().goalKg).toBeNull();
  });

  it('imports as soon as Health Connect is allowed', async () => {
    seed(ENTRIES.slice(0, -1));
    await open('/settings');
    jest
      .mocked(readWeights)
      .mockResolvedValue([{ time: new Date(2026, 11, 25, 7).toISOString(), kg: 75.8 }]);
    fireEvent(screen.getByLabelText('Import weights from Health Connect'), 'valueChange', true);
    await waitFor(() => expect(getState().entries.at(-1)).toEqual({ date: TODAY, kg: 75.8 }));
    expect(loadSettings().healthSync).toBe(true);
  });

  it('stays off and explains when access is refused', async () => {
    seed();
    await open('/settings');
    jest.mocked(requestHealthAccess).mockResolvedValue('denied');
    fireEvent(screen.getByLabelText('Import weights from Health Connect'), 'valueChange', true);
    await waitFor(() => expect(screen.getByText(/was not allowed/)).toBeTruthy());
    expect(loadSettings().healthSync).toBe(false);
  });
});
