export function buildSculpture(segments?: number): {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  layers: number;
  sheetIndices: number;
};
