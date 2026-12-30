/** Everything you would want to adjust by eye: colors, light, where things stand, how the camera moves. Units are centimetres. */

/**
 * material: [color, ink by day, ink by night, gloss, pencil in the shade, pigment, soft, second color]
 * soft above 0 lets light through (petals), below 0 is woven (the rabbit). The second color is blended in by hand, part by part.
 */
export const paints = {
  oak:      ['#DFD5C6', '#9A8169', '#A98F74', 0, .5, .38, 0, '#C9B296'],
  grain:    ['#B5966F', '#A38D74', '#5F4E3D', 0, 0, 0],
  silver:   ['#D9DDE0', '#737B79', '#9FAAA8', .8, .15, .35],
  silver2:  ['#C8CDD0', '#737B79', '#98A3A1', .75, .2, .35],
  steel:    ['#B9BEBD', '#6A7270', '#96A19F', .9, .2, .3],
  bezel:    ['#303432', '#3A403D', '#7D8783', .25, 0, .2],
  hinge:    ['#454A48', '#434946', '#7D8783', .3, 0, .2],
  key:      ['#FAF8F3', '#ABADA6', '#7D857F', .1, .15, .3, 0, '#E4E2DA'],
  darkkey:  ['#3B403E', '#4B514E', '#6C7672', .15, 0, .2],
  pad:      ['#CFD4D6', '#8C9391', '#89948F', .5, .1, .2],
  shell:    ['#F5F2EC', '#8F8C83', '#A8ABA3', .12, .3, .5, 0, '#BDB8AC'],
  folio:    ['#F5F3EC', '#97988F', '#9BA198', .05, .3, .6],
  pencil:   ['#FCFBF8', '#8C8E87', '#A9AEA5', .35, .2, .3],
  clay:     ['#F8F5EE', '#958D81', '#ABA396', .2, .5, 1, 0, '#E0D8C9'],
  hollow:   ['#9A9080', '#7D7467', '#7F776B', 0, .4, .6],
  leaf:     ['#8DA585', '#4B6350', '#9DB59A', .1, .5, 1, .5, '#5F7D62'],
  leaf2:    ['#A3B798', '#546C56', '#A6BDA0', .1, .5, 1, .5, '#73906F'],
  stem:     ['#93AA85', '#546C54', '#9DB59A', .05, .3, .6, .2, '#6F8B68'],
  cream:    ['#FFFDF8', '#A9A28C', '#B9B8A8', .03, .10, .8, 1.3, '#E8E3C9'],
  rose:     ['#FAE6E2', '#B98583', '#CFA09D', .03, .10, .8, 1.3, '#D2979A'],
  bud:      ['#F2D3CF', '#AE7776', '#CFA09D', .03, .25, 1, .6, '#C27F85'],
  tea:      ['#F8EBD5', '#B39C78', '#B8A37F', .15, 0, .7, .3, '#E6CDA6'],
  teaTop:   ['#FBF2E1', '#B39C78', '#B8A37F', .1, 0, .5],
  ice:      ['#FCFAF4', '#BDB5A3', '#C2BCAB', .4, 0, .3],
  straw:    ['#F7F2E6', '#9F9585', '#B5AB9A', .15, .2, .3],
  glass:    ['#F6F6F2', '#8A9087', '#AAB3A9', .6, 0, .1],
  stone:    ['#EFECE3', '#A39E92', '#A9A398', .05, .5, 1],
  fur:      ['#FFF9EE', '#A89881', '#BFAE96', 0, .22, .55, -1, '#E3D4BE'],
  thread:   ['#8A7760', '#8A7760', '#9C8B75', 0, 0, 0],
  nose:     ['#D5AAA9', '#A5716F', '#C99795', 0, 0, 0],
  eye:      ['#453B33', '#3A322C', '#2A2420', .3, 0, 0],
  camera:   ['#3D413F', '#2E3230', '#8A948F', .35, .2, .5],
  lens:     ['#262B2E', '#1E2220', '#7D8783', .9, 0, .2],
  sage:     ['#7E9A80', '#5C7560', '#8FAE92', 0, 0, 0],
};

/** The same room in the afternoon and in the evening. Only the light changes, never the objects. */
export const light = {
  day:   { to: [-.60, .72, -.20], key: [.225, .216, .198], fill: [.825, .820, .812], bounce: [.050, .034, .014], falloff: 0, glow: [0, 0, 0], sheen: 1, screen: 1, ink: 0, veil: .30, ground: [.40, .33, .25, .20] },
  night: { to: [-.66, .60, -.10], key: [.60, .475, .335], fill: [.350, .358, .362], bounce: [.03, .02, .01], falloff: 1, glow: [.24, .285, .30], sheen: .62, screen: .92, ink: 1, veil: .1, ground: [0, 0, 0, .42] },
};
/** a little later in the day, for the end of the page */
export const later = { key: [.25, .218, .172], fill: [.822, .808, .790] };
/** where the evening lamp stands, just out of the picture */
export const lamp = { at: [-66, 62, 2], reach: 172 };

/** [x, z, turn in degrees]. Anything missing is left out of that composition. The things she works with stand close together; the personal ones have air around them. */
export const layouts = {
  wide: {
    desk: [156, 68], line: 1,
    monitor: [0, -15, 1.5], laptop: [39.5, -5.5, -14], keyboard: [-1.5, 13.5, 1.6], mouse: [20.6, 14.2, -5], tablet: [-37, 13, 10], pencil: [-18.9, 13.6, 13],
    flowers: [-56, -14, 0], petal: [-46.5, -1.5, 40], tea: [63.5, 12.5, 0], bunny: [-28, -7, 16],
  },
  mid: {
    desk: [142, 68], line: .95,
    monitor: [0, -15, 1.5], laptop: [38, -5, -14], keyboard: [-1.5, 14, 1.6], mouse: [20.6, 14.6, -5], tablet: [-36, 13.5, 10], pencil: [-17.9, 14, 13],
    flowers: [-52, -14, 0], petal: [-43, -1.5, 40], tea: [59, 15, 0], bunny: [-28, -7, 16],
  },
  small: {
    desk: [104, 70], line: .8,
    monitor: [7, -16, 1.5], keyboard: [10, 13.5, -1.5], mouse: [30.5, 14.5, -8], tablet: [-28.5, 15, 10], pencil: [-10.2, 17, 13],
    flowers: [-37, -13, 0], petal: [-23, 0, 40], tea: [43.5, 6, 0], bunny: [-14, -10.5, 14],
  },
};

/** the camera: degrees above the desk and around it, at the top of the page and once you have scrolled */
export const view = { fov: 17, from: { up: 39, round: -2.5 }, to: { up: 24, round: 1.5 }, small: { up: 43, round: -2, toUp: 33, toRound: 1 }, sway: [1, .55] };

/** how much scrolling the whole story takes, in px */
export const travel = { min: 300, max: 450, smallMin: 200, smallMax: 320 };

/** the corner of the desk at the bottom of the page */
export const rest = { up: 26, round: 20, fov: 15, laptop: [-1, -3, 4], tea: [24.5, 5.5, 0], bunny: [-23, -2, 26], camera: [4, 17.5, 10], peony: [1, -2, 14], petal: [-13, 15.5, 200] };
