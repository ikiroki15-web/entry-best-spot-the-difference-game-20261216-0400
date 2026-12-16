// Scene catalogue for Twinlight Atelier: four hand-painted places, each with
// a set of planted differences. Coordinates are normalised to one picture
// panel (0..1 across, 0..1 down); paint.js draws both variants from them.

export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor at First Light',
    subtitle: 'Scene 1 · warm-up waters',
    seconds: 150,
    accent: '#ffb454',
    diffs: [
      { x: 0.160, y: 0.180, r: 0.075, label: 'the sun changed colour' },
      { x: 0.845, y: 0.452, r: 0.060, label: 'a lighthouse stripe changed' },
      { x: 0.395, y: 0.585, r: 0.075, label: 'the middle sail changed' },
      { x: 0.620, y: 0.150, r: 0.055, label: 'a gull vanished' },
      { x: 0.255, y: 0.465, r: 0.050, label: 'a cottage window went dark' },
      { x: 0.725, y: 0.482, r: 0.055, label: 'the harbour flag changed' },
      { x: 0.905, y: 0.800, r: 0.055, label: 'the buoy lost its stripe' },
      { x: 0.530, y: 0.850, r: 0.055, label: 'a fish stopped jumping' },
    ],
  },
  {
    id: 'greenhouse',
    name: 'The Glasshouse Cats',
    subtitle: 'Scene 2 · leaves and whiskers',
    seconds: 165,
    accent: '#7fe0a8',
    diffs: [
      { x: 0.500, y: 0.150, r: 0.060, label: 'the hanging lamp changed colour' },
      { x: 0.760, y: 0.270, r: 0.055, label: 'a butterfly vanished' },
      { x: 0.180, y: 0.700, r: 0.060, label: 'a flower pot changed colour' },
      { x: 0.860, y: 0.760, r: 0.060, label: 'the watering can changed' },
      { x: 0.315, y: 0.790, r: 0.065, label: 'the cat lost its bow' },
      { x: 0.640, y: 0.470, r: 0.050, label: 'a shelf jar emptied' },
      { x: 0.110, y: 0.350, r: 0.060, label: 'a monstera leaf vanished' },
      { x: 0.905, y: 0.420, r: 0.050, label: 'the wall clock changed time' },
    ],
  },
  {
    id: 'market',
    name: 'Lantern Night Market',
    subtitle: 'Scene 3 · a hundred small lights',
    seconds: 180,
    accent: '#ff7a9e',
    diffs: [
      { x: 0.140, y: 0.200, r: 0.055, label: 'a lantern changed colour' },
      { x: 0.500, y: 0.130, r: 0.055, label: 'the moon changed phase' },
      { x: 0.835, y: 0.272, r: 0.055, label: 'a string light went out' },
      { x: 0.270, y: 0.462, r: 0.060, label: 'an awning stripe changed' },
      { x: 0.605, y: 0.568, r: 0.055, label: 'the tea sign changed symbol' },
      { x: 0.450, y: 0.720, r: 0.060, label: 'a fruit crate changed fruit' },
      { x: 0.120, y: 0.800, r: 0.055, label: 'a paper fan vanished' },
      { x: 0.925, y: 0.858, r: 0.060, label: 'the drum lost a tassel' },
      { x: 0.600, y: 0.860, r: 0.050, label: 'a cat silhouette moved' },
    ],
  },
  {
    id: 'alpine',
    name: 'Observatory Above the Pines',
    subtitle: 'Scene 4 · the final freeze',
    seconds: 195,
    accent: '#8fd0ff',
    diffs: [
      { x: 0.720, y: 0.170, r: 0.065, label: 'the aurora changed colour' },
      { x: 0.300, y: 0.385, r: 0.060, label: 'the dome slit moved' },
      { x: 0.120, y: 0.445, r: 0.055, label: 'a pine lost its snow cap' },
      { x: 0.535, y: 0.600, r: 0.050, label: 'a cabin window went dark' },
      { x: 0.880, y: 0.460, r: 0.055, label: 'the owl vanished' },
      { x: 0.420, y: 0.780, r: 0.060, label: 'the sled changed colour' },
      { x: 0.180, y: 0.860, r: 0.050, label: 'a snowman lost a button' },
      { x: 0.790, y: 0.782, r: 0.055, label: 'a lantern went out' },
      { x: 0.500, y: 0.120, r: 0.050, label: 'a bright star vanished' },
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((scene) => scene.id === id) || SCENES[0];
}
