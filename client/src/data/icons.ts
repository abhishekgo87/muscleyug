/**
 * Steel shapes with a dark edge and blue equipment, like the letters of the logo.
 * The shapes in SYMBOLS are from Material Design Icons by Pictogrammers (Apache License 2.0);
 * the people in PEOPLE are MuscleYug's own.
 */
const STEEL = ['#FFFFFF', '#A3AEC0', '#050609'] as const;
const FIRE = ['#FFE3A3', '#FF7A1F', '#8A2E0A'] as const;

const SYMBOLS = {
  home: 'M10 20v-6h4v6h5v-8h3L12 3L2 12h3v8z',
  gym: 'M20.57 14.86L22 13.43L20.57 12L17 15.57L8.43 7L12 3.43L10.57 2L9.14 3.43L7.71 2L5.57 4.14L4.14 2.71L2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57L3.43 12L7 8.43L15.57 17L12 20.57L13.43 22l1.43-1.43L16.29 22l2.14-2.14l1.43 1.43l1.43-1.43l-1.43-1.43L22 16.29z',
  physique: 'M3 18.34S4 7.09 7 3l5 1l-1 3.09H9v7.16h1c2-3.07 6.14-4.19 8.64-3.07c3.3 1.53 3 6.14 0 8.18C16.24 21 9 22.43 3 18.34',
  hybrid: 'M16.5 5.5a2 2 0 0 0 2-2a2 2 0 0 0-2-2a2 2 0 0 0-2 2a2 2 0 0 0 2 2m-3.6 13.9l1-4.4l2.1 2v6h2v-7.5l-2.1-2l.6-3A7.3 7.3 0 0 0 22 13v-2c-1.76.03-3.4-.89-4.3-2.4l-1-1.6c-.36-.6-1-1-1.7-1c-.3 0-.5.1-.8.1L9 8.3V13h2V9.6l1.8-.7l-1.6 8.1l-4.9-1l-.4 2zM4 9a1 1 0 0 1-1-1a1 1 0 0 1 1-1h3v2zm1-4a1 1 0 0 1-1-1a1 1 0 0 1 1-1h5v2zm-2 8a1 1 0 0 1-1-1a1 1 0 0 1 1-1h4v2z',
  progress: 'm16 11.78l4.24-7.33l1.73 1l-5.23 9.05l-6.51-3.75L5.46 19H22v2H2V3h2v14.54L9.5 8z',
  membership: 'M2 3h20c1.05 0 2 .95 2 2v14c0 1.05-.95 2-2 2H2c-1.05 0-2-.95-2-2V5c0-1.05.95-2 2-2m12 3v1h8V6zm0 2v1h8V8zm0 2v1h7v-1zm-6 3.91C6 13.91 2 15 2 17v1h12v-1c0-2-4-3.09-6-3.09M8 6a3 3 0 0 0-3 3a3 3 0 0 0 3 3a3 3 0 0 0 3-3a3 3 0 0 0-3-3',
  reminder: 'M21 19v1H3v-1l2-2v-6c0-3.1 2.03-5.83 5-6.71V4a2 2 0 0 1 2-2a2 2 0 0 1 2 2v.29c2.97.88 5 3.61 5 6.71v6zm-7 2a2 2 0 0 1-2 2a2 2 0 0 1-2-2m9.75-17.81l-1.42 1.42A8.98 8.98 0 0 1 21 11h2c0-2.93-1.16-5.75-3.25-7.81M1 11h2c0-2.4.96-4.7 2.67-6.39L4.25 3.19A10.96 10.96 0 0 0 1 11',
  plan: 'M19 19H5V8h14m0-5h-1V1h-2v2H8V1H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2m-2.47 8.06L15.47 10l-4.88 4.88l-2.12-2.12l-1.06 1.06L10.59 17z',
  flame: 'M17.66 11.2c-.23-.3-.51-.56-.77-.82c-.67-.6-1.43-1.03-2.07-1.66C13.33 7.26 13 4.85 13.95 3c-.95.23-1.78.75-2.49 1.32c-2.59 2.08-3.61 5.75-2.39 8.9c.04.1.08.2.08.33c0 .22-.15.42-.35.5c-.23.1-.47.04-.66-.12a.6.6 0 0 1-.14-.17c-1.13-1.43-1.31-3.48-.55-5.12C5.78 10 4.87 12.3 5 14.47c.06.5.12 1 .29 1.5c.14.6.41 1.2.71 1.73c1.08 1.73 2.95 2.97 4.96 3.22c2.14.27 4.43-.12 6.07-1.6c1.83-1.66 2.47-4.32 1.53-6.6l-.13-.26c-.21-.46-.77-1.26-.77-1.26m-3.16 6.3c-.28.24-.74.5-1.1.6c-1.12.4-2.24-.16-2.9-.82c1.19-.28 1.9-1.16 2.11-2.05c.17-.8-.15-1.46-.28-2.23c-.12-.74-.1-1.37.17-2.06c.19.38.39.76.63 1.06c.77 1 1.98 1.44 2.24 2.8c.04.14.06.28.06.43c.03.82-.33 1.72-.93 2.27',
  globe: 'M17.9 17.39c-.26-.8-1.01-1.39-1.9-1.39h-1v-3a1 1 0 0 0-1-1H8v-2h2a1 1 0 0 0 1-1V7h2a2 2 0 0 0 2-2v-.41a7.984 7.984 0 0 1 2.9 12.8M11 19.93c-3.95-.49-7-3.85-7-7.93c0-.62.08-1.22.21-1.79L9 15v1a2 2 0 0 0 2 2m1-16A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2',
  cardio: 'M7.5 4A5.5 5.5 0 0 0 2 9.5c0 .5.09 1 .22 1.5H6.3l1.27-3.37c.3-.8 1.48-.88 1.86 0L11.5 13l.59-1.42c.13-.33.48-.58.91-.58h8.78c.13-.5.22-1 .22-1.5A5.5 5.5 0 0 0 16.5 4c-1.86 0-3.5.93-4.5 2.34C11 4.93 9.36 4 7.5 4M3 12.5a1 1 0 0 0-1 1a1 1 0 0 0 1 1h2.44L11 20c1 .9 1 .9 2 0l5.56-5.5H21a1 1 0 0 0 1-1a1 1 0 0 0-1-1h-7.6l-.93 2.3c-.4 1.01-1.55.87-1.92.03L8.5 9.5l-.96 2.33c-.15.38-.49.67-.94.67z'
};

/** Head position, then the body and the equipment as [line, thickness]. */
const PEOPLE = {
  legs: {
    head: [32, 17],
    body: [['M32 27L31 39', 7], ['M31 40L45 42L41 57', 7], ['M31 40L19 43L23 57', 7], ['M22 24L32 27L42 24', 5.5]],
    equipment: [['M5 22H59', 3.5], ['M10 14V30M54 14V30', 5]]
  },
  push: {
    head: [13, 38],
    body: [['M22 40H40', 7], ['M40 40L48 44V57', 7], ['M25 38V20', 6]],
    equipment: [['M10 48H38M16 48V58M33 48V58', 3.5], ['M8 18H42', 3.5], ['M10 11V25M40 11V25', 5]]
  },
  pull: {
    head: [32, 23],
    body: [['M19 9L22 24L32 33L42 24L45 9', 5.5], ['M32 34V44', 7], ['M31 45L26 58M33 45L38 58', 6]],
    equipment: [['M6 8H58', 4]]
  },
  shoulders: {
    head: [32, 14],
    body: [['M14 14L17 29L32 27L47 29L50 14', 5.5], ['M32 28V42', 7], ['M31 43L25 58M33 43L39 58', 6]],
    equipment: [['M8 11H20M44 11H56', 3.5], ['M7 6V16M21 6V16M43 6V16M57 6V16', 5]]
  },
  arms: {
    head: [24, 11],
    body: [['M24 23V41', 7], ['M24 42L19 58M25 42L31 58', 6], ['M25 24L30 38L45 30', 5.5]],
    equipment: [['M47 22V37', 3.5], ['M42 21H52M42 38H52', 6]]
  },
  abs: {
    head: [15, 25],
    body: [['M21 34L35 48', 7], ['M35 48L45 31L54 48', 6], ['M23 34L37 33', 5.5]],
    equipment: [['M5 56H59', 3.5]]
  },
  core: {
    head: [11, 31],
    body: [['M20 34L40 40', 7], ['M40 40L56 49', 6], ['M20 35L19 49H9', 5.5]],
    equipment: [['M5 56H59', 3.5]]
  },
  jump: {
    head: [35, 10],
    body: [['M33 20L30 33', 7], ['M20 11L32 21L46 14', 5.5], ['M30 34L42 38L37 50', 6], ['M29 34L20 42L10 38', 6]],
    equipment: [['M22 58H50M28 52H31', 3.5]]
  }
} satisfies Record<string, { head: [number, number]; body: Line[]; equipment: Line[] }>;

type Line = [path: string, thickness: number];

const svg = (size: number, gradients: string, shapes: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><defs>${gradients}</defs>${shapes}</svg>`;

/** Runs across the whole picture, from the top left to the bottom right. */
const gradient = (id: string, size: number, from: string, to: string) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${size * 0.25}" y1="${size * 0.08}" x2="${size * 0.7}" y2="${size * 0.95}"><stop offset="0.1" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;

const symbol = (path: string, [light, dark, shadow]: readonly [string, string, string]) =>
  svg(24, gradient('a', 24, light, dark), `<path transform="translate(0.5 0.7)" d="${path}" fill="${shadow}"/><path d="${path}" fill="url(#a)"/>`);

const lines = (list: Line[], paint: string) =>
  list
    .map(([d, w]) => `<path d="${d}" fill="none" stroke="${paint}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`)
    .join('');

const person = ({ head: [x, y], body, equipment }: { head: [number, number]; body: Line[]; equipment: Line[] }) => {
  const [light, dark, shadow] = STEEL;
  const drawBody = (paint: string) => `${lines(body, paint)}<circle cx="${x}" cy="${y}" r="5.5" fill="${paint}"/>`;
  return svg(
    64,
    gradient('a', 64, light, dark) + gradient('b', 64, '#7DB4FF', '#2563EB'),
    `<g transform="translate(1.3 1.9)">${lines(equipment, shadow)}${drawBody(shadow)}</g>${lines(equipment, 'url(#b)')}${drawBody('url(#a)')}`
  );
};

export type IconName = keyof typeof SYMBOLS | keyof typeof PEOPLE;

export const ICONS = {
  ...Object.fromEntries(Object.entries(SYMBOLS).map(([name, path]) => [name, symbol(path, name === 'flame' ? FIRE : STEEL)])),
  ...Object.fromEntries(Object.entries(PEOPLE).map(([name, shape]) => [name, person(shape)]))
} as Record<IconName, string>;
