// Widths of Archivo Black capitals at 70% width, in em, measured in the browser. Used to size big uppercase
// headings so they fit their container (via `cqi` units) without measuring the DOM.
const GLYPH_EM: Record<string, number> = {
  A: 0.582, B: 0.557, C: 0.569, D: 0.566, E: 0.517, F: 0.458, G: 0.604, H: 0.58, I: 0.285, J: 0.498, K: 0.578,
  L: 0.482, M: 0.761, N: 0.584, O: 0.613, P: 0.535, Q: 0.613, R: 0.566, S: 0.522, T: 0.527, U: 0.573, V: 0.551,
  W: 0.786, X: 0.559, Y: 0.544, Z: 0.527, '!': 0.28, $: 0.445, '&': 0.634, '.': 0.245, ',': 0.245, "'": 0.227,
  '’': 0.227, '?': 0.463, '-': 0.26, ' ': 0.2,
}

/** Width of `text` in em once uppercased. */
export function textEm(text: string) {
  return [...text.toUpperCase()].reduce((em, ch) => em + (GLYPH_EM[ch] ?? (/\d/.test(ch) ? 0.49 : 0.6)), 0)
}

/** Largest `cqi` font size at which `em` worth of text fits the container, with 4% spare for rounding. */
export function fitCqi(em: number) {
  return (100 / (Math.max(em, 1) * 1.04)).toFixed(2)
}
