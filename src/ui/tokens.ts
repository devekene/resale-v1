const light = {
  canvas: '#F6F5F2',
  surface: '#FFFFFF',
  raisedSurface: '#FFFFFF',
  text: '#222320',
  muted: '#53554F',
  border: '#DCDED7',
  accent: '#2D3830',
  onAccent: '#FFFFFF',
  pressed: '#E5E8E2',
  scrim: '#12161078',
  focus: '#45624E',
  success: '#24623C',
  warning: '#795100',
  danger: '#A42634',
} as const;

type Colors = { readonly [Role in keyof typeof light]: string };

export const colorThemes = {
  light,
  dark: {
    canvas: '#181A17',
    surface: '#232622',
    raisedSurface: '#2B2F29',
    text: '#F1F2EE',
    muted: '#B9BFB4',
    border: '#495047',
    accent: '#C8D8C6',
    onAccent: '#1C281F',
    pressed: '#384137',
    scrim: '#000000B3',
    focus: '#A9C6AE',
    success: '#94CFAB',
    warning: '#EABF79',
    danger: '#F0A1A7',
  },
} as const satisfies Record<'light' | 'dark', Colors>;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

export const radii = { control: 8, card: 16 } as const;
export const layout = { screenGutter: spacing.lg, contentMaxWidth: 640, touchTarget: 48 } as const;

export const typography = {
  title: { fontSize: 42, fontWeight: '700' },
  section: { fontSize: 22, fontWeight: '600' },
  body: { fontSize: 16 },
  label: { fontSize: 16, fontWeight: '600' },
  metadata: { fontSize: 14 },
  price: { fontSize: 18, fontWeight: '600' },
} as const;
