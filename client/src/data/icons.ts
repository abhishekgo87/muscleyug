/** MuscleYug's own icons. Light comes from the top left: light top faces, darker right faces. */
const gradient = (id: string, from: string, to: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;

const icon = (gradients: string, shapes: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs>${gradients}</defs>${shapes}</svg>`;

const plate = (x: number, y: number, rx: number, ry: number, front: string, edge: string) =>
  `<ellipse cx="${x + 5}" cy="${y + 2.5}" rx="${rx}" ry="${ry}" fill="${edge}"/><path d="M${x} ${y - ry}l5 2.5v${ry * 2}l-5 -2.5z" fill="${edge}"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${front}"/>`;

export const ICONS = {
  home: icon(
    gradient('ho1', '#FFD28A', '#FF9F43') + gradient('ho2', '#FF7A7A', '#E23B4E'),
    `<path d="M10 30l22 11v18L10 48z" fill="url(#ho1)"/><path d="M54 30L32 41v18l22-11z" fill="#D9772B"/>
     <path d="M32 6L5 28l5 4 22-17z" fill="#FFB0A8"/><path d="M32 6l-22 24 22 11 22-11z" fill="url(#ho2)"/><path d="M32 6l27 22-5 4-22-17z" fill="#B3243A"/>
     <path d="M16 38l8 4v12l-8-4z" fill="#7A3E1D"/><path d="M39 43l8-4v7l-8 4z" fill="#8FE3FF"/>`
  ),
  gym: icon(
    gradient('gy1', '#8FD0FF', '#2F7BFF') + gradient('gy2', '#F4F7FA', '#9AA8B8'),
    `<path d="M14 40L48 21l3 5-34 19z" fill="url(#gy2)"/>
     ${plate(46, 21, 6, 14, 'url(#gy1)', '#1B4FC0')}${plate(38, 26, 5, 11, 'url(#gy1)', '#1B4FC0')}
     ${plate(20, 37, 6, 14, 'url(#gy1)', '#1B4FC0')}${plate(11, 42, 5, 11, 'url(#gy1)', '#1B4FC0')}`
  ),
  physique: icon(
    gradient('ph1', '#FFD9B8', '#F09A62') + gradient('ph2', '#C99BFF', '#7B3FF2'),
    `<path d="M22 9c5-4 13-3 14 2 1 4-2 7-6 7l-2 12c5-5 14-7 21-3 8 5 9 17 3 24-6 6-22 8-34 4-8-3-10-9-9-17l5-24c1-3 4-4 8-5z" fill="url(#ph1)"/>
     <path d="M28 30c5-5 14-7 21-3" fill="none" stroke="#C96F3B" stroke-width="2.5" stroke-linecap="round"/><path d="M35 43c5 3 11 2 15-2" fill="none" stroke="#C96F3B" stroke-width="2.5" stroke-linecap="round"/>
     <path d="M12 26l15 4-2 9-15-4z" fill="url(#ph2)"/><path d="M27 12c2 2 5 2 8 0" fill="none" stroke="#C96F3B" stroke-width="2" stroke-linecap="round"/>`
  ),
  hybrid: icon(
    gradient('hy1', '#7CF5C4', '#12B981') + gradient('hy2', '#FFFFFF', '#C9D3DD'),
    `<path d="M6 22c4 3 9 3 12-1l3-5c7 9 15 15 27 18 7 2 10 5 10 11H6z" fill="url(#hy1)"/><path d="M6 45h52v4c0 3-2 5-5 5H11c-3 0-5-2-5-5z" fill="url(#hy2)"/><path d="M6 50h52c-1 3-3 4-5 4H11c-3 0-5-1-5-4z" fill="#8896A5"/>
     <path d="M27 26l-5 4M32 30l-5 4M37 33l-4 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M8 36c10 3 18 3 24 9H8z" fill="#0B8A61"/>
     <path d="M2 12h12M4 6h16" stroke="#FFC145" stroke-width="3" stroke-linecap="round"/>`
  ),
  progress: icon(
    gradient('pr1', '#7FD8FF', '#2E9BFF') + gradient('pr2', '#FFE08A', '#FFB020') + gradient('pr3', '#8DF0B4', '#22B866'),
    `<path d="M8 40l6-3 8 4v17l-6 3-8-4z" fill="url(#pr1)"/><path d="M16 44l6-3v17l-6 3z" fill="#1766BE"/><path d="M8 40l6-3 8 4-6 3z" fill="#C8EEFF"/>
     <path d="M24 28l6-3 8 4v27l-6 3-8-4z" fill="url(#pr2)"/><path d="M32 32l6-3v27l-6 3z" fill="#C97F0B"/><path d="M24 28l6-3 8 4-6 3z" fill="#FFF1C2"/>
     <path d="M40 14l6-3 8 4v39l-6 3-8-4z" fill="url(#pr3)"/><path d="M48 18l6-3v39l-6 3z" fill="#11824A"/><path d="M40 14l6-3 8 4-6 3z" fill="#D3FBE2"/>
     <path d="M7 27L24 13" stroke="#FF6B6E" stroke-width="4" stroke-linecap="round"/><path d="M15 9l13 0-3 12z" fill="#FF6B6E"/>`
  ),
  membership: icon(
    gradient('me1', '#FF9A8B', '#E5384A'),
    `<path d="M6 25l37-13c2-1 4 0 5 2l10 25c1 2 0 4-2 5v4L20 61c-2 1-4 0-5-2L5 34z" fill="#96192B"/><path d="M6 21L43 8c2-1 4 0 5 2l10 26c1 2 0 4-2 5L20 54c-2 1-4 0-5-2L4 26c-1-2 0-4 2-5z" fill="url(#me1)"/>
     <path d="M7 32l44-16 3 7-44 16z" fill="#5B0F1C"/><path d="M17 43l11-4 2 5-11 4z" fill="#FFD36B"/><path d="M38 36l9-3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
  ),
  reminder: icon(
    gradient('re1', '#FFE58F', '#FF9D1E'),
    `<circle cx="32" cy="52" r="7" fill="#C2600A"/><path d="M32 6c3 0 5 2 5 5 9 2 14 10 14 20 0 8 2 11 6 15v5H7v-5c4-4 6-7 6-15 0-10 5-18 14-20 0-3 2-5 5-5z" fill="url(#re1)"/>
     <path d="M37 11c9 2 14 10 14 20 0 8 2 11 6 15v5H43c4-14 3-30-6-40z" fill="#E07A0C" opacity=".7"/><path d="M20 27c1-5 3-8 7-9" fill="none" stroke="#FFF8DC" stroke-width="3.5" stroke-linecap="round"/><circle cx="50" cy="13" r="7" fill="#F0424B"/>`
  ),
  plan: icon(
    gradient('pl1', '#FFFFFF', '#D5DEE8') + gradient('pl2', '#B08CFF', '#6D3BEB'),
    `<path d="M10 18l34-8 11 5v36l-34 9-11-6z" fill="#4A23A8"/><path d="M10 18l34-8v37l-34 9z" fill="url(#pl1)"/><path d="M10 18l34-8v10l-34 8z" fill="url(#pl2)"/><path d="M44 10l11 5v36l-11-4z" fill="#8B97A6"/>
     <path d="M18 13v7M36 9v7" stroke="#E7DBFF" stroke-width="4" stroke-linecap="round"/><path d="M17 40l6 5 13-15" fill="none" stroke="#1FB868" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
  ),
  flame: icon(
    gradient('fl1', '#FFB347', '#F0353F') + gradient('fl2', '#FFF3B0', '#FFB020'),
    `<path d="M34 4c2 11 17 17 17 34 0 13-8 22-19 22S13 51 13 39c0-9 5-14 9-20 1 5 3 7 6 8 3-7 1-15 6-23z" fill="url(#fl1)"/><path d="M33 31c1 6 8 9 8 17 0 6-4 11-9 11s-10-4-10-11c0-5 3-8 5-11 1 2 2 3 4 3 2-3 1-6 2-9z" fill="url(#fl2)"/>`
  ),
  globe: icon(
    gradient('gl1', '#9AD9FF', '#1F5FE0') + gradient('gl2', '#C9F7E4', '#35C48F'),
    `<circle cx="32" cy="32" r="26" fill="url(#gl1)"/><path d="M50 13c12 13 10 34-5 42-9 4-19 4-27-1 22 2 38-16 32-41z" fill="#133C9C" opacity=".55"/>
     <path d="M12 22c5-8 12-12 20-12l3 4-5 4 2 4-7 3-2 6 6 3 1 7-5 7-6-6-1-8-6-5z" fill="url(#gl2)"/><path d="M40 27l8-3 7 4 1 8-6 9-6-2-1-7-5-3z" fill="url(#gl2)"/>
     <path d="M16 17c4-4 8-6 13-7" stroke="#fff" stroke-width="2.500" stroke-linecap="round" fill="none" opacity=".8"/>`
  ),
  legs: icon(
    gradient('le1', '#FF9A8B', '#E5384A') + gradient('le2', '#F4F7FA', '#9AA8B8'),
    `<path d="M2 31h60v4H2z" fill="url(#le2)"/><path d="M22 12v46M42 12v46" stroke="#5E6B7A" stroke-width="4" stroke-linecap="round"/><path d="M16 58h12M36 58h12" stroke="#8896A5" stroke-width="4" stroke-linecap="round"/>
     ${plate(10, 33, 5, 17, 'url(#le1)', '#96192B')}${plate(50, 33, 5, 17, 'url(#le1)', '#96192B')}`
  ),
  push: icon(
    gradient('pu1', '#FFB27A', '#F0672B') + gradient('pu2', '#F4F7FA', '#9AA8B8'),
    `<path d="M14 44v14M48 38v14M20 47v13" stroke="#7C8998" stroke-width="4" stroke-linecap="round"/><path d="M6 36l38-10 14 6-38 11z" fill="url(#pu1)"/><path d="M6 36l14 7v6L6 42z" fill="#B5430F"/><path d="M20 43l38-11v6L20 49z" fill="#D4551A"/>
     <path d="M24 31V18M44 27V14" stroke="#7C8998" stroke-width="4" stroke-linecap="round"/><path d="M8 21l48-9" stroke="url(#pu2)" stroke-width="4" stroke-linecap="round"/><path d="M12 14v13M53 6v13" stroke="#2F7BFF" stroke-width="7" stroke-linecap="round"/>`
  ),
  pull: icon(
    gradient('pl3', '#F4F7FA', '#9AA8B8') + gradient('pl4', '#7CE8F5', '#0EA5C6'),
    `<path d="M10 10v50M54 10v50" stroke="#5E6B7A" stroke-width="5" stroke-linecap="round"/><path d="M6 12h52" stroke="url(#pl3)" stroke-width="6" stroke-linecap="round"/>
     <path d="M17 12h5M42 12h5" stroke="#F0424B" stroke-width="8" stroke-linecap="round"/><path d="M32 22l13 14h-8v18H27V36h-8z" fill="url(#pl4)"/><path d="M32 22l13 14h-8v18h-5z" fill="#0A7C96" opacity=".55"/>`
  ),
  core: icon(
    gradient('co1', '#8DF0B4', '#18A862') + gradient('co2', '#5FD894', '#0F8A4D'),
    `<path d="M20 40l38-12v8L24 52z" fill="#0B6B3B"/><path d="M20 38l38-14v7L22 47z" fill="url(#co1)"/><path d="M18 14l28-9c8 2 10 12 4 19L22 34z" fill="url(#co2)"/>
     <ellipse cx="18" cy="31" rx="13" ry="18" fill="url(#co1)"/><ellipse cx="18" cy="31" rx="8.500" ry="12.500" fill="#0B6B3B"/><ellipse cx="18" cy="31" rx="5" ry="8" fill="#5FD894"/><ellipse cx="18" cy="31" rx="2" ry="3.500" fill="#0B6B3B"/>`
  ),
  cardio: icon(
    gradient('ca1', '#FF9AA5', '#E3263F'),
    `<path d="M32 58C12 44 5 34 5 23 5 14 11 8 19 8c6 0 10 3 13 8 3-5 7-8 13-8 8 0 14 6 14 15 0 11-7 21-27 35z" fill="url(#ca1)"/><path d="M45 8c8 0 14 6 14 15 0 11-7 21-27 35 14-16 21-34 13-50z" fill="#A81430" opacity=".6"/>
     <path d="M9 32h11l5-10 8 20 5-10h16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 20c1-3 3-5 6-5" fill="none" stroke="#FFE1E5" stroke-width="3" stroke-linecap="round"/>`
  ),
  jump: icon(
    gradient('ju1', '#FFD28A', '#E99A2F') + gradient('ju2', '#C99BFF', '#7B3FF2'),
    `<path d="M10 40l22-8 22 8-22 9z" fill="#FFE7BD"/><path d="M10 40l22 9v13l-22-9z" fill="url(#ju1)"/><path d="M54 40l-22 9v13l22-9z" fill="#A8641A"/>
     <path d="M32 2l14 15h-8v19l-6 3-6-3V17h-8z" fill="url(#ju2)"/><path d="M32 2l14 15h-8v19l-6 3z" fill="#4A1FB0" opacity=".55"/>`
  )
};

export type IconName = keyof typeof ICONS;
