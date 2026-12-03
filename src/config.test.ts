const initialValue = process.env.EXPO_PUBLIC_GOOGLE_API_KEY;

afterEach(() => {
  if (initialValue === undefined) delete process.env.EXPO_PUBLIC_GOOGLE_API_KEY;
  else process.env.EXPO_PUBLIC_GOOGLE_API_KEY = initialValue;
});

test.each([
  [undefined, undefined],
  ['   ', undefined],
  [' public-example ', 'public-example'],
])('normalizes the optional client setting %p', (value, expected) => {
  if (value === undefined) delete process.env.EXPO_PUBLIC_GOOGLE_API_KEY;
  else process.env.EXPO_PUBLIC_GOOGLE_API_KEY = value;

  jest.isolateModules(() => {
    const { config } = jest.requireActual<typeof import('./config')>('./config');
    expect(config.googleApiKey).toBe(expected);
  });
});
