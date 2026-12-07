// One continuous trefoil cut into rounded, polished laminae. This mesh also
// drives the offline poster so the silhouette survives a lost WebGL context.

const tau = Math.PI * 2;
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0],
];
function unit(v) {
  const length = Math.hypot(...v);
  return [v[0] / length, v[1] / length, v[2] / length];
}
function orient([x, y, z]) {
  const c = Math.cos, s = Math.sin;
  const a = .38, b = -.25, d = -.33;
  const h = y * c(a) - z * s(a), v = y * s(a) + z * c(a);
  const w = x * c(b) + v * s(b);
  return [w * c(d) - h * s(d), w * s(d) + h * c(d), v * c(b) - x * s(b)];
}
export function buildSculpture(segments = 240) {
  const layers = 23, sides = 12;
  const frame = Array.from({length: segments}, (_, i) => {
    const t = tau * i / segments, c = Math.cos, s = Math.sin;
    const r = 1.24 + .53 * c(3*t);
    const p = [r*c(2*t), r*s(2*t), .91*s(3*t)];
    const dr = -1.59*s(3*t);
    const tangent = unit([dr*c(2*t) - 2*r*s(2*t), dr*s(2*t) + 2*r*c(2*t), 2.73*c(3*t)]);
    const axis = unit(cross([c(2*t),s(2*t),0],tangent));
    const rad = unit(cross(tangent,axis));
    const twist = .66 * s(3*t+.55) + .29*c(2*t);
    const u = rad.map((x,k) => x*c(twist) + axis[k]*s(twist));
    const v = axis.map((x,k) => x*c(twist) - rad[k]*s(twist));
    return {p,u,v};
  });
  const positions = new Float32Array(layers * segments * sides * 3);
  const normals = new Float32Array(positions.length);
  const indices = new Uint32Array(layers * segments * sides * 6);
  for (let layer=0; layer<layers; layer++) {
    const level = (2*layer/(layers-1))-1;
    const width = .39 * Math.pow(1-.75*Math.pow(Math.abs(level), 2.45),.42);
    const height = .014, z = level*.37;
    for (let i=0; i<segments; i++) {
      const {p,u,v} = frame[i];
      for (let k=0; k<sides; k++) {
        const right = k < sides/2;
        const angle = -Math.PI/2 + (right ? 0 : Math.PI) + Math.PI*(k%(sides/2))/(sides/2-1);
        const x = (right ? width : -width) + height*Math.cos(angle);
        const y = z + height*Math.sin(angle);
        const id = (layer*segments+i)*sides+k;
        const poi = orient(p.map((n,j)=>n+u[j]*x+v[j]*y));
        positions.set(poi,id*3);
        // Curved edges catch the studio's long reflections.
        const prev = frame[(i+segments-1)%segments], next = frame[(i+1)%segments];
        const longitudinal = next.p.map((n,j) => n-prev.p[j]+(next.u[j]-prev.u[j])*x+(next.v[j]-prev.v[j])*y);
        const profile = u.map((n,j) => -n*Math.sin(angle)+v[j]*Math.cos(angle));
        normals.set(orient(unit(cross(longitudinal,profile))),id*3);
        const across = (layer*segments+i)*sides+(k+1)%sides;
        const ahead = (layer*segments+(i+1)%segments)*sides+k;
        const diag = (layer*segments+(i+1)%segments)*sides+(k+1)%sides;
        indices.set([id,ahead,across,across,ahead,diag],id*6);
      }
    }
  }
  const min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity];
  for (let i=0;i<positions.length;i++) {
    const d=i%3;
    min[d]=Math.min(min[d],positions[i]); max[d]=Math.max(max[d],positions[i]);
  }
  for (let i=0;i<positions.length;i++) positions[i]-=(min[i%3]+max[i%3])/2;
  return {positions,normals,indices,layers,sheetIndices: segments*sides*6};
}
