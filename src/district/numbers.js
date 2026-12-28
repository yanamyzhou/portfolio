/** The few measurements the drawings and the scripts share. Angles are degrees above the horizon. */
export const view = { x: 0, y: -206, w: 1600, h: 236 };
export const tram = { w: 112, h: 26, doors: [-24.5, 24.5], big: 2.15 }; // big: how much larger it is in the footer, where we stand beside it
/** The home page scene. Everything on the ground is placed by g, its distance toward you from the front corners of the buildings. The track never moves on the page. */
export const city = {
  wide: { w: 1200, h: 376, k: 1, line: 317, track: 50, top: 52, street: 24, from: 96, to: 560, pad: [60, 30, 60, 10], label: 339 },
  tall: { w: 360, h: 534, k: 0.69, line: 486, track: 46, top: 46, street: 29, from: 46, to: 176, pad: [30, 20, 30, 8], label: 503, label2: 5 },
};
