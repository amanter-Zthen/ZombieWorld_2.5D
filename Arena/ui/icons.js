// The enclosing control supplies the accessible name and the two ink colors.
(() => {
  'use strict';

  const solid = d => `<path d="${d}"/>`;
  const accent = d => `<path fill="var(--ink-accent,currentColor)" d="${d}"/>`;
  const line = d => `<path fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="square" stroke-linejoin="bevel" d="${d}"/>`;

  // Split the action silhouettes at the head and leave air between the limbs.
  // Each motion gets its own directional cue, readable in a single ink too.
  const actions = {
    metal:
      solid('M11 29L16 24L12 20L15 17L19 21L36 4L46 1L43 11L26 28L30 32L27 35L23 31L17 37L11 37L8 34Z') +
      accent('M20 23L38 6L41 5L23 26ZM6 4L8 10L14 12L8 14L6 20L4 14L0 12L4 10Z'),
    water:
      accent('M2 29L12 32L25 30L37 25L46 27L37 34L21 37L9 36L2 33ZM35 3L39 1L40 6L37 9L34 7Z') +
      solid('M2 23L12 21L18 16L23 9L31 6L38 9L43 14L44 21L38 17L32 16L28 20L31 23L38 22L33 26L23 29L10 28Z'),
    wood:
      accent('M6 34L9 23L13 22L10 30L19 25L23 28L16 34H44V37H3V34ZM32 13L37 4H46L42 11L37 14Z') +
      solid('M21 34L26 23L23 17L15 16L9 8L8 4L18 6L24 11L26 16L29 14L31 7L35 8L33 17L28 20L30 24L34 21L44 20L42 26L37 29H29L26 35Z'),
    earth:
      accent('M3 26L13 29L19 35H2ZM29 35L37 28L46 26V35ZM5 14L13 16L11 22L4 20ZM36 14L43 11L46 17L39 21Z') +
      solid('M22 2H27V16H34L24 26L14 16H22ZM2 24L16 25L22 30L24 28L26 30L33 24L46 22L44 24L34 27L26 37H22L15 28L4 26Z'),
    dash:
      accent('M5 7H28L25 10H10ZM1 21H14L11 24H1ZM4 27H9L6 30H2ZM30 33H44L39 36H28Z') +
      solid('M33 4H38L40 6V10L37 13H33L31 11V7Z') +
      solid('M17 12H29L32 15L34 19L41 15H45V18L34 25H31L28 20L23 24L30 26V29L23 37H16L17 34L20 33L23 29L16 27L11 33L4 37H1V34L7 30L15 21L23 16H18L12 19H8V17Z'),

    attack:
      accent('M34 2L40 9L46 5L43 12L48 14L42 16L45 23L39 18L33 24L36 17H38V10H36Z') +
      solid('M19 3H24L26 5V10L24 12H19L17 10V6Z') +
      solid('M14 14H26L31 13V11H36V16L34 18H24L20 24H26L31 33L35 35V37H27L22 29H16L7 37H1V34L6 31L13 24L15 18L8 20L7 22H10L9 26H3L1 23L5 17Z'),

    jump:
      accent('M34 13L40 6L46 13H42V23L38 26V13ZM1 35L9 26L5 35ZM19 38L25 30L23 38Z') +
      solid('M16 3H21L23 5V10L21 12H16L14 10V6Z') +
      solid('M28 1H33V6L25 16L23 20L30 16H33L36 26L33 29L30 23L22 28L17 27L14 35L8 39H6V36L10 32L13 22L17 18L12 19L6 24H2V21L10 14H22L28 6Z'),

    fire:
      accent('M35 1L36 9L40 12L42 7L46 14V19L42 23H37L40 18L35 14L34 18L31 20L33 23H29L26 19V15L31 9V13L34 10L32 5ZM25 7H28V10H25ZM43 2H46V5H43Z') +
      solid('M11 4H16L18 6V11L16 13H11L9 11V7Z') +
      solid('M9 15H18L25 25H36L32 29H23L16 21L17 25L28 34H33V37H25L15 30L9 37H1V34L6 33L12 25L10 20L6 22L8 27H4L1 21Z'),

    wind:
      accent('M26 11H39L42 9V7L40 5H37L35 8H31L32 4L35 1H42L46 5V11L42 15H26ZM25 18H47L44 22H23ZM25 25H39L43 29V34L39 38H33L30 35V32H34L35 34H38L39 32V30L37 29H29Z') +
      solid('M10 3H15L17 5V10L15 12H10L8 10V6Z') +
      solid('M9 14H16L19 17L20 10H24V16L21 22H17L15 20L13 25H21L24 34L27 35V37H20L17 30H12L5 37H1V34L7 26L9 19L4 22L1 21V18Z'),

    thunder:
      accent('M36 2H46L38 13H47L30 33L34 19H26ZM19 2H22V5H19ZM42 25H46L40 32Z') +
      solid('M11 5H16L18 7V12L16 14H11L9 12V8Z') +
      solid('M9 16H17L24 9V5H29V10L19 21L18 25L23 28L26 34L30 35V37H22L19 32L13 30L7 37H1V34L4 33L10 24L12 20L7 22L6 28H2V20Z'),
  };

  const controls = {
    skills:
      solid('M2 2L7 3L16 12L13 15L3 7ZM12 17L17 12L19 14L17.5 15.5L22 20L20 22L15.5 17.5L14 19Z') +
      accent('M22 2L21 7L16 11L13 8L17 3ZM9 12L12 15L10 17L12 19L10 21L8 19L5 22L2 19L5 16L3 14L5 12L7 14Z'),
    motions:
      solid('M14 2H17L18 3V6L17 7H14L13 6V3ZM7 8H13L16 12L21 9V12L16 15H15L12 12L10 15L15 17L13 22H10L11 19L7 18L4 22H1L6 15L9 11H7L4 13H1Z'),
    scene: line('M3 6L9 3L15 6L21 3V18L15 21L9 18L3 21ZM9 4V17M15 7V20'),
    cheats: solid('M13 1H20L14 10H21L7 23L10 14H3Z'),
    shelf:
      line('M8 3H16M9 3V9L4 16L5 18H19L20 16L15 9V3') +
      accent('M9 13H15L17.5 17H6.5ZM20 4L21 6L23 7L21 8L20 10L19 8L17 7L19 6Z') +
      solid('M2 21H22V23H2Z'),
    records:
      line('M4 4H20L22 6V18L20 20H4L2 18V6ZM6 19L8 15H16L18 19') +
      solid('M6 8H10V12H6ZM14 8H18V12H14Z'),
    pause: solid('M5 4H10V20H5ZM14 4H19V20H14Z'),
    play: solid('M6 3L21 12L6 21Z'),
    restart: line('M4 5V11H10M5 10A8 8 0 1 1 5 16'),
    close: line('M5 5L19 19M5 19L19 5'),
    left: line('M15 5L8 12L15 19'),
    right: line('M9 5L16 12L9 19'),
    up: line('M5 15L12 8L19 15'),
    down: line('M5 9L12 16L19 9'),
    plus: line('M4 12H20M12 4V20'),
    minus: line('M4 12H20'),
    empty: line('M3 9V4H8M16 4H21V9M21 15V20H16M8 20H3V15M9 12H15'),
    step: solid('M4 4L16 12L4 20ZM17 4H20V20H17Z'),
    pin: line('M19 10C19 15 12 22 12 22S5 15 5 10A7 7 0 1 1 19 10Z') +
      solid('M10 8H14V12H10Z'),
    keyboard: line('M2 5H22V19H2ZM8 15H16') +
      solid('M5 8H7V10H5ZM9 8H11V10H9ZM13 8H15V10H13ZM17 8H19V10H17Z'),
    record: '<circle cx="12" cy="12" r="8"/>',
    check: line('M4 13L9 18L20 6'),
    swap: line('M3 7H20L16 3M21 17H4L8 21'),
    back: line('M20 12H4L11 5M4 12L11 19'),
    info: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.25"/>' +
      solid('M10.75 6H13.25V8.5H10.75ZM10.75 11H13.25V18H10.75Z'),
  };

  // Only interpolate the library's own names, even for imported loadouts.
  const icons = new Map();
  for (const [set, box] of [[actions, '48 40'], [controls, '24 24']]) {
    for (const [name, paths] of Object.entries(set)) {
      icons.set(name, `<svg xmlns="http://www.w3.org/2000/svg" class="glyph glyph-${name}" width="100%" height="100%" viewBox="0 0 ${box}" fill="currentColor" aria-hidden="true" focusable="false">${paths}</svg>`);
    }
  }
  window.ArenaIcon = name => icons.get(name) || icons.get('empty');
})();
