// The pipeline of antigravity_world as a graph (documents README_PT and 03). Positions: w = wide, n = narrow [x, y].
export const nodes = {
  tele: { t: 'Telemetria', w: [95, 130], n: [85, 70] },
  notes: { t: 'Release notes', w: [95, 290], n: [270, 70] },
  hipo: { t: 'Hipótese', s: 'custo e rollback', w: [310, 210], n: [178, 230] },
  base: { t: 'Base H₀', w: [540, 125], n: [525, 130] },
  cand: { t: 'Candidato', w: [540, 295], n: [525, 310] },
  ab: { t: 'Comparação A/B', s: 'testes, micro-evals, E2E', w: [762, 210], n: [715, 220] },
  gate: { t: 'Ganho sem regressão?', kind: 'choice', w: [985, 210], n: [715, 580] },
  rej: { t: 'Rejeitado', kind: 'no', w: [985, 400], n: [525, 580] },
  scope: { t: 'Serve a todo projeto?', kind: 'choice', w: [1195, 210], n: [715, 790] },
  core: { t: 'Core', s: 'vira a nova H₀', kind: 'yes', w: [1405, 110], n: [525, 720] },
  enh: { t: 'Enhancements', s: 'fica opcional', kind: 'yes', w: [1405, 310], n: [525, 860] },
  exp: { t: 'EXPERIENCE.md', s: 'aprovado ou rejeitado', w: [1640, 210], n: [270, 720] },
  rev: { t: 'Revisão por modelo', w: [1640, 400], n: [85, 720] },
};
// [from, side, to, side, stage, label, {w, n}: corner points when the simple elbow is not enough]
export const edges = [
  ['tele', 'r', 'hipo', 'l', 1, '', { n: ['b', 't'] }], ['notes', 'r', 'hipo', 'l', 1, '', { n: ['b', 't'] }],
  ['hipo', 'r', 'base', 'l', 2], ['hipo', 'r', 'cand', 'l', 2], ['base', 'r', 'ab', 'l', 2], ['cand', 'r', 'ab', 'l', 2],
  ['ab', 'r', 'gate', 'l', 3, '', { n: ['b', 't'] }], ['gate', 'b', 'rej', 't', 3, 'não', { n: ['l', 'r'] }], ['gate', 'r', 'scope', 'l', 3, 'sim', { n: ['b', 't'] }],
  ['scope', 'r', 'core', 'l', 3, 'sim'], ['scope', 'r', 'enh', 'l', 3, 'não'],
  ['core', 'r', 'exp', 'l', 4, '', { n: ['l', 'r'] }], ['enh', 'r', 'exp', 'l', 4, '', { n: ['l', 'r'] }], ['rej', 'r', 'exp', 'l', 4, '', { n: ['l', 'r'] }],
  ['exp', 'b', 'rev', 't', 4, '', { n: ['l', 'r'] }], ['rev', 'b', 'hipo', 'b', 4, '', { n: ['t', 'b'] }],
];
// Stage boxes [x0, y0, x1, y1]: what the camera frames.
export const stages = [
  { w: [0, 20, 1735, 520], n: [0, 0, 800, 910] },
  { t: 'Propor', w: [0, 60, 430, 350], n: [0, 10, 355, 290] },
  { t: 'Validar', w: [430, 50, 872, 385], n: [440, 60, 800, 385] },
  { t: 'Compor', w: [890, 40, 1500, 445], n: [440, 500, 800, 905] },
  { t: 'Memória', w: [1300, 60, 1735, 520], n: [0, 640, 355, 790] },
];
export const frame = { t: 'HOME virtualizado', w: [430, 70, 872, 372], n: [440, 80, 800, 380] };
// Where each candidate goes. The base H₀ walks next to it while both are compared.
export const routes = [
  ['tele', 'hipo', 'cand', 'ab', 'gate', 'scope', 'core', 'exp', 'rev', 'hipo'],
  ['notes', 'hipo', 'cand', 'ab', 'gate', 'rej', 'exp', 'rev', 'hipo'],
  ['tele', 'hipo', 'cand', 'ab', 'gate', 'scope', 'enh', 'exp', 'rev', 'hipo'],
];
export const flowEn = {
  nodes: {
    tele: { t: 'Telemetry' }, notes: { t: 'Release notes' }, hipo: { t: 'Hypothesis', s: 'cost & rollback' },
    base: { t: 'Baseline H₀' }, cand: { t: 'Candidate' }, ab: { t: 'A/B comparison', s: 'tests, micro-evals, E2E' },
    gate: { t: 'Gain without regression?' }, rej: { t: 'Rejected' }, scope: { t: 'Fits every project?' },
    core: { t: 'Core', s: 'becomes new H₀' }, enh: { t: 'Enhancements', s: 'stays optional' },
    exp: { t: 'EXPERIENCE.md', s: 'approved or rejected' }, rev: { t: 'Model review' },
  },
  labels: { sim: 'yes', 'não': 'no' },
  stages: ['', 'Propose', 'Validate', 'Compose', 'Memory'],
  frame: 'Virtualized HOME',
};
