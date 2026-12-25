/** Stands in for the phone's database. Reset with `resetForTests` plus these arrays. */
jest.mock('./src/lib/storage', () => {
  const { DEFAULT_SETTINGS } = jest.requireActual('./src/lib/settings');
  const memory = { rows: new Map(), settings: DEFAULT_SETTINGS };
  return {
    memory,
    loadRows: () => [...memory.rows.values()].sort((a, b) => (a.date < b.date ? -1 : 1)),
    saveRows: (rows) => rows.forEach((row) => memory.rows.set(row.date, row)),
    loadSettings: () => memory.settings,
    saveSettings: (settings) => {
      memory.settings = settings;
    },
  };
});
jest.mock('./src/lib/health', () => ({
  healthSupported: true,
  requestHealthAccess: jest.fn(async () => 'granted'),
  readWeights: jest.fn(async () => []),
  openHealthSettings: jest.fn(),
}));
jest.mock('./src/widget/refresh', () => ({ refreshWidgets: jest.fn(async () => {}) }));
jest.mock('expo-haptics');
