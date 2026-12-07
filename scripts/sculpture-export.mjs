// Run with Node, then render with Blender.
import { buildSculpture } from "../components/sculptureGeometry.mjs";
import { writeFileSync } from "node:fs";
const { positions, normals, indices, layers, sheetIndices } = buildSculpture();
writeFileSync(
  "/tmp/forma-sculpture.json",
  JSON.stringify({
    points: Array.from(positions),
    normals: Array.from(normals),
    triangles: Array.from(indices),
    layers,
    sheetIndices,
  }),
);
