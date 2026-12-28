// Lanceur de rayons sur la carte graphique : combien de lumière reçoit chaque point de la maquette.
// Deux images : la lumière du studio, et celle des lampes des pièces. Usage : lumiere scene.bin sortie rayons
import Foundation
import Metal

let noyau = """
#include <metal_stdlib>
#include <metal_raytracing>
using namespace metal; using namespace raytracing;
struct Point { packed_float3 p, u, v, n; int px, bord; };
struct Lampe { packed_float3 p, n, u, v, rgb; float r, c0, c1, portee2; int type; };
struct Tri { packed_float3 n, c; };
struct Reglages { packed_float3 cle; float cosinus; packed_float3 crgb, haut, bas; int nl, depart, passe, total; };
float alea(thread uint &s) { s = s * 747796405u + 2891336453u; uint w = ((s >> ((s >> 28) + 4)) ^ s) * 277803737u; return float(((w >> 22) ^ w) >> 8) * (1.0 / 16777216.0); }
void base(float3 n, thread float3 &t, thread float3 &b) { float s = n.z < 0 ? -1.0 : 1.0, a = -1 / (s + n.z), c = n.x * n.y * a; t = float3(1 + s * n.x * n.x * a, s * c, -s * n.x); b = float3(c, s + n.y * n.y * a, -n.y); }
float3 cosinus(float3 n, float u, float w) { float3 t, b; base(n, t, b); float r = sqrt(u), a = 6.2831853 * w; return normalize(t * r * cos(a) + b * r * sin(a) + n * sqrt(max(0.0, 1 - u))); }
bool libre(primitive_acceleration_structure s, float3 o, float3 d, float m) { intersector<> i; i.accept_any_intersection(true); i.assume_geometry_type(geometry_type::triangle); return i.intersect(ray(o, d, 0.0, m), s).type == intersection_type::none; }

kernel void eclairer(device const Point *pts [[buffer(0)]], constant Reglages &g [[buffer(1)]], device const Lampe *lampes [[buffer(2)]], device const Tri *tris [[buffer(3)]],
  device packed_float4 *E [[buffer(4)]], device packed_float4 *L [[buffer(5)]], primitive_acceleration_structure scene [[buffer(6)]], uint id [[thread_position_in_grid]]) {
  Point q = pts[id + g.depart]; uint s = uint(q.px) * 2654435761u + 77u; alea(s); float r1 = alea(s), r2 = alea(s); s += uint(g.passe) * 1664525u; alea(s);
  float a = alea(s) - 0.5, b = alea(s) - 0.5; if (q.bord & 1) a = abs(a); if (q.bord & 2) a = -abs(a); if (q.bord & 4) b = abs(b); if (q.bord & 8) b = -abs(b);
  float3 p = float3(q.p) + float3(q.u) * a + float3(q.v) * b, n = q.n, tp = 1, e = 0, l = 0;
  float u1 = fract((g.passe + alea(s)) / g.total + r1), w1 = fract(r2 + g.passe * 0.61803399);
  for (int reb = 0; reb < 5; reb++) {
    float3 t, bb; base(g.cle, t, bb); float ct = 1 - alea(s) * (1 - g.cosinus), st = sqrt(1 - ct * ct), an = 6.2831853 * alea(s);
    float3 d = t * st * cos(an) + bb * st * sin(an) + float3(g.cle) * ct; float c = dot(d, n);
    if (c > 0 && libre(scene, p, d, 1e4)) e += tp * float3(g.crgb) * c;
    float som = 0, choix = 0, qf = 0, qt = 0; int k = -1; float3 qd = 0;
    for (int i = 0; i < g.nl; i++) { device const Lampe &m = lampes[i]; float3 v0 = float3(m.p) - p; if (dot(v0, v0) > m.portee2) continue;
      float3 pt = m.p; if (m.type == 1) pt += float3(m.u) * (alea(s) * 2 - 1) + float3(m.v) * (alea(s) * 2 - 1); else pt += (float3(alea(s), alea(s), alea(s)) * 2 - 1) * m.r * 0.75;
      float3 dl = pt - p; float d2 = dot(dl, dl), di = sqrt(d2); float3 w = dl / di; float cs = dot(w, n); if (cs <= 0) continue;
      float f = cs / max(d2, m.r * m.r + 0.0025);
      if (m.type == 1) { float cl = -dot(w, float3(m.n)); if (cl <= 0) continue; f *= cl; }
      if (m.type == 2) f *= smoothstep(m.c1, m.c0, -dot(w, float3(m.n)));
      float poids = f * (m.rgb[0] + m.rgb[1] + m.rgb[2]); if (poids <= 0) continue; som += poids;
      if (alea(s) * som < poids) { k = i; qd = w; qf = f; choix = poids; qt = di; } }
    if (k >= 0 && libre(scene, p, qd, qt - 0.002)) { float3 x = float3(lampes[k].rgb) * qf * som / choix; if (reb) x *= min(1.0, 10.0 / max3(x.x, x.y, x.z)); l += tp * x; }
    float3 nd = reb ? cosinus(n, alea(s), alea(s)) : cosinus(n, u1, w1);
    intersector<triangle_data> it; it.assume_geometry_type(geometry_type::triangle); auto h = it.intersect(ray(p, nd, 0.0, 1e4), scene);
    if (h.type == intersection_type::none) { e += tp * mix(float3(g.bas), float3(g.haut), 0.5 + 0.5 * nd.y); break; }
    device const Tri &x = tris[h.primitive_id]; float3 xn = x.n;
    if (dot(xn, nd) > 0) { if (!reb && h.distance < 0.6) return; break; } // point caché dans un volume
    tp *= float3(x.c); if (reb > 1) { float m = max3(tp.x, tp.y, tp.z); if (alea(s) > m) break; tp /= m; }
    p = p + nd * h.distance + xn * 0.0012; n = xn;
  }
  E[id] = float4(E[id]) + float4(e, 1); L[id] = float4(L[id]) + float4(l, 1);
}
"""

let args = CommandLine.arguments
let donnees = try Data(contentsOf: URL(fileURLWithPath: args[1])), passes = Int(args[3])!
var ou = 0
func lire<T>(_ n: Int, _ t: T.Type) -> [T] { let o = MemoryLayout<T>.stride * n; defer { ou += o }; return donnees.withUnsafeBytes { b in Array(UnsafeRawBufferPointer(rebasing: b[ou..<ou + o]).withMemoryRebound(to: UInt8.self) { r in [T](unsafeUninitializedCapacity: n) { d, c in memcpy(d.baseAddress!, r.baseAddress!, o); c = n } }) } }
let e = lire(6, Int32.self).map(Int.init), (nv, nt, nc, nl, W, H) = (e[0], e[1], e[2], e[3], e[4], e[5])
let env = lire(13, Float.self), P = lire(nv * 3, Float.self), N = lire(nv * 3, Float.self), C = lire(nv * 3, Float.self), CU = lire(nv * 2, Float.self), cache = lire(nv, UInt8.self), I = lire(nt * 3, Int32.self)
let cartes = lire(nc, Carte.self)

let gpu = MTLCreateSystemDefaultDevice()!, file = gpu.makeCommandQueue()!
let lib = try gpu.makeLibrary(source: noyau, options: nil), tuyau = try gpu.makeComputePipelineState(function: lib.makeFunction(name: "eclairer")!)
func tampon<T>(_ a: [T]) -> MTLBuffer { a.withUnsafeBytes { gpu.makeBuffer(bytes: $0.baseAddress!, length: max(16, $0.count))! } }

// Triangles qui arrêtent la lumière (les lampes et le plexiglas la laissent passer).
var som: [Float] = [], tri: [Float] = []
for t in 0..<nt {
  let i = (0..<3).map { Int(I[t * 3 + $0]) }
  if cache[i[0]] != 0 { continue }
  let p = i.map { SIMD3<Float>(P[$0 * 3], P[$0 * 3 + 1], P[$0 * 3 + 2]) }, u = p[1] - p[0], v = p[2] - p[0]
  let g = SIMD3<Float>(u.y * v.z - u.z * v.y, u.z * v.x - u.x * v.z, u.x * v.y - u.y * v.x), l = (g * g).sum().squareRoot()
  if l < 1e-9 { continue }
  for q in p { som += [q.x, q.y, q.z] }
  tri += [g.x / l, g.y / l, g.z / l] + (0..<3).map { k in (C[i[0] * 3 + k] + C[i[1] * 3 + k] + C[i[2] * 3 + k]) / 3 }
}
let geo = MTLAccelerationStructureTriangleGeometryDescriptor(), desc = MTLPrimitiveAccelerationStructureDescriptor()
let bs = tampon(som)
geo.vertexBuffer = bs; geo.vertexStride = 12; geo.triangleCount = som.count / 9
desc.geometryDescriptors = [geo]
let tailles = gpu.accelerationStructureSizes(descriptor: desc), scene = gpu.makeAccelerationStructure(size: tailles.accelerationStructureSize)!
var cb = file.makeCommandBuffer()!
let ac = cb.makeAccelerationStructureCommandEncoder()!
ac.build(accelerationStructure: scene, descriptor: desc, scratchBuffer: gpu.makeBuffer(length: tailles.buildScratchBufferSize, options: .storageModePrivate)!, scratchBufferOffset: 0)
ac.endEncoding(); cb.commit(); cb.waitUntilCompleted()

var bl: [Float] = []
for _ in 0..<nl { let t = lire(1, Int32.self)[0], q = lire(18, Float.self); bl += Array(q[0..<12]) + Array(q[13..<16]) + [q[12], q[16], q[17], (q[13] + q[14] + q[15]) / 0.004, Float(bitPattern: UInt32(t))] }
let blampes = tampon(bl), btri = tampon(tri)

let nbMax = cartes.reduce(0) { $0 + Int($1.w * $1.h) }
let bp = gpu.makeBuffer(length: nbMax * MemoryLayout<Point>.stride)!
let n = Int(cartes.withUnsafeBufferPointer { preparer(Int32(W), Int32(H), Int32(nc), P, N, CU, I, $0.baseAddress!, bp.contents().assumingMemoryBound(to: Point.self)) })
let pts = bp.contents().assumingMemoryBound(to: Point.self)
let E = UnsafeMutablePointer<Float>.allocate(capacity: W * H * 3), L = UnsafeMutablePointer<Float>.allocate(capacity: W * H * 3), ok = UnsafeMutablePointer<UInt8>.allocate(capacity: W * H)
E.initialize(repeating: 0, count: W * H * 3); L.initialize(repeating: 0, count: W * H * 3); ok.initialize(repeating: 0, count: W * H)
let lot = 1 << 18, t0 = Date()
let be = gpu.makeBuffer(length: lot * 16)!, bi = gpu.makeBuffer(length: lot * 16)!
var depart = 0
while depart < n {
  let m = min(lot, n - depart); memset(be.contents(), 0, lot * 16); memset(bi.contents(), 0, lot * 16)
  var passe = 0
  while passe < passes {
    cb = file.makeCommandBuffer()!
    let en = cb.makeComputeCommandEncoder()!
    en.setComputePipelineState(tuyau); en.useResource(scene, usage: .read)
    for (i, b) in [bp, nil, blampes, btri, be, bi].enumerated() where b != nil { en.setBuffer(b, offset: 0, index: i) }
    en.setAccelerationStructure(scene, bufferIndex: 6)
    for p in passe..<min(passe + 4, passes) {
      let r: [Float] = Array(env[0..<13]) + [Int32(nl), Int32(depart), Int32(p), Int32(passes)].map { Float(bitPattern: UInt32(bitPattern: $0)) }
      en.setBytes(r, length: r.count * 4, index: 1)
      en.dispatchThreads(MTLSize(width: m, height: 1, depth: 1), threadsPerThreadgroup: MTLSize(width: 64, height: 1, depth: 1))
      en.memoryBarrier(scope: .buffers)
    }
    en.endEncoding(); cb.commit(); cb.waitUntilCompleted()
    if let x = cb.error { print("erreur", x); exit(1) }
    passe += 4
  }
  let a = be.contents().assumingMemoryBound(to: Float.self), b = bi.contents().assumingMemoryBound(to: Float.self)
  for i in 0..<m {
    let c = a[i * 4 + 3], q = Int(pts[depart + i].px)
    if c * 3 < Float(passes) { continue }
    ok[q] = 1
    for k in 0..<3 { E[q * 3 + k] = a[i * 4 + k] / c; L[q * 3 + k] = b[i * 4 + k] / c }
  }
  depart += m
}
print("rayons", n, "points", passes, "passes", String(format: "%.0f s", -t0.timeIntervalSinceNow))
cartes.withUnsafeBufferPointer { _ in terminer(E, L, ok, args[2], 6) }
