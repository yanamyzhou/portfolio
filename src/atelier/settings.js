/** Everything you would want to adjust by eye: colors, light, where things stand, how the camera moves. Units are centimetres. */

/** material: [color, ink by day, ink by night, gloss 0-1, pencil hatching in shade 0-1, pigment variation 0-1] */
export const paints = {
  oak:      ['#DED1BC', '#94765A', '#B59A7C', 0, .9, 1],
  oakEdge:  ['#CDBA9F', '#8A6B4F', '#A98C6E', 0, .9, 1],
  grain:    ['#B5966F', '#A08362', '#5F4E3D', 0, 0, 0],
  silver:   ['#D6D9D8', '#5F6866', '#9FAAA8', .75, .35, .35],
  silver2:  ['#C3C8C7', '#5F6866', '#98A3A1', .7, .4, .35],
  steel:    ['#AEB4B3', '#59615F', '#96A19F', .9, .4, .3],
  bezel:    ['#2B2F2D', '#2A2E2C', '#7D8783', .25, 0, .2],
  hinge:    ['#3C413F', '#2F3432', '#7D8783', .3, 0, .2],
  key:      ['#F7F5EF', '#9C9F98', '#7D857F', .1, .3, .3],
  darkkey:  ['#363B39', '#4B514E', '#6C7672', .15, 0, .2],
  pad:      ['#CBCFCE', '#7C8583', '#89948F', .5, .2, .2],
  graphite: ['#6B716E', '#3D4340', '#98A29D', .3, .6, .6],
  graphite2:['#585E5B', '#3D4340', '#98A29D', .25, .6, .6],
  folio:    ['#F3F1EA', '#8B8D84', '#9BA198', .05, .5, .6],
  pencil:   ['#FBFAF6', '#7F827A', '#A9AEA5', .35, .4, .3],
  clay:     ['#EDE8DC', '#8C8478', '#ABA396', .08, 1, 1],
  clay2:    ['#E2DACA', '#8C8478', '#ABA396', .08, 1, 1],
  hollow:   ['#8E8576', '#6F675B', '#7F776B', 0, .6, .6],
  leaf:     ['#7F9A78', '#3F5844', '#9DB59A', .1, .8, 1],
  leaf2:    ['#96AD88', '#486049', '#A6BDA0', .1, .8, 1],
  stem:     ['#8BA67F', '#465F48', '#9DB59A', .05, .4, .6],
  white:    ['#FAF6EE', '#8E8D7C', '#B9B8A8', .05, .7, 1],
  ivory:    ['#F4EAD6', '#968A6E', '#BFB499', .05, .7, 1],
  blush:    ['#F0CFC9', '#A5716F', '#D3A5A1', .05, .7, 1],
  tea:      ['#F3E2C6', '#A78F6A', '#B8A37F', .15, 0, .7],
  teaTop:   ['#F8ECD7', '#A78F6A', '#B8A37F', .1, 0, .5],
  ice:      ['#FBF8F0', '#B5AC98', '#C2BCAB', .4, 0, .3],
  straw:    ['#F6F0E2', '#94897A', '#B5AB9A', .15, .5, .3],
  glass:    ['#F4F5F1', '#7C827A', '#AAB3A9', .6, 0, .1],
  stone:    ['#EEEAE0', '#99948A', '#A9A398', .05, .8, 1],
  fur:      ['#F5ECDD', '#A08F78', '#BFAE96', 0, .45, 1],
  fur2:     ['#EEE1CE', '#A08F78', '#BFAE96', 0, .45, 1],
  nose:     ['#D8AAA9', '#A5716F', '#C99795', 0, 0, 0],
  eye:      ['#3A322C', '#3A322C', '#2A2420', .4, 0, 0],
  camera:   ['#3A3E3C', '#262A28', '#8A948F', .35, .3, .5],
  lens:     ['#23282B', '#1E2220', '#7D8783', .9, 0, .2],
  sage:     ['#7E9A80', '#45614D', '#8FAE92', 0, 0, 0],
  sketch:   ['#51584E', '#51584E', '#A4AAA0', 0, 0, 0],
};

/** The same room by day and in the evening. Only the light changes, never the objects. */
export const light = {
  day:   { to: [-.58, .74, -.24], key: [.27, .262, .245], fill: [.775, .772, .772], bounce: [.045, .03, .012], falloff: 0, glow: [0, 0, 0], sheen: 1, screen: 1, ink: 0 },
  night: { to: [-.66, .60, -.02], key: [.66, .50, .325], fill: [.325, .345, .36], bounce: [.03, .02, .01], falloff: 1, glow: [.24, .285, .30], sheen: .62, screen: .92, ink: 1 },
};
/** where the evening lamp stands, just out of the picture */
export const lamp = { at: [-66, 62, 2], reach: 172 };

/** [x, z, turn in degrees]. Anything missing is left out of that composition. */
export const layouts = {
  wide: {
    desk: [158, 72], line: 1,
    monitor: [-1, -17, 2], laptop: [45, -9, -13], keyboard: [-5, 13, 1.5], mouse: [19.5, 14, -6], tablet: [-45, 13.5, 9], pencil: [-26.6, 14, 14],
    flowers: [-61, -15, 0], tea: [67.5, 15.5, 0], bunny: [-39.5, -18.5, 14], camera: [45, 22.5, -20],
  },
  mid: {
    desk: [140, 72], line: .95,
    monitor: [-1, -17, 2], laptop: [42, -7, -13], keyboard: [-3, 14, 1.5], mouse: [20.5, 15, -6], tablet: [-40, 14, 9], pencil: [-21.4, 14.5, 14],
    flowers: [-54, -15, 0], tea: [57, 18, 0], bunny: [-39, -18.5, 14],
  },
  small: {
    desk: [104, 68], line: .8,
    monitor: [5, -16, 2], keyboard: [15.5, 14.5, -2], tablet: [-27, 13, 9], pencil: [-8.6, 14.5, 14],
    flowers: [-43, -14, 62], tea: [43, 19.5, 0], bunny: [42.5, -7, -18],
  },
};

/** the camera: degrees above the desk and around it, at the top of the page and once you have scrolled */
export const view = { fov: 17, from: { up: 47, round: -3.5 }, to: { up: 29, round: 3 }, small: { up: 45, round: -3, toUp: 33, toRound: 2 }, sway: [1.5, .8] };

/** how much scrolling the whole story takes, in px */
export const travel = { min: 300, max: 520, smallMin: 220, smallMax: 340 };

/** the corner of the desk at the bottom of the page */
export const rest = { up: 27, round: 21, fov: 15, laptop: [-1, -3, 4], tea: [24.5, 6.5, 0], bunny: [-23.5, -1, 26], camera: [1, 17.5, 8], tulip: [-1, -2, 14] };
