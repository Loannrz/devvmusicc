// Avant et après le calcul : où se trouve chaque point de l'image de lumière, puis lissage et écriture.
#include "lissage.h"
#include <math.h>
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { return (V){x, y, z}; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
static inline V had(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline V norm(V a) { float l = sqrtf(dot(a, a)); return l > 0 ? mul(a, 1 / l) : v(0, 1, 0); }


static int W, H, nc; static const V *P, *N; static const float *CU; static const int32_t *I; static const Carte *cartes;
static float *Eb, *Ib; static uint8_t *ok; static atomic_int suivante;
static V melange(V a, V b, float t) { return add(mul(a, 1 - t), mul(b, t)); }

// Position et normale du point (a, b) d'une carte. Renvoie 0 hors de la forme découpée.
static int point_carte(const Carte *c, float a, float b, V *p, V *n, int *vu) {
  if (c->type == 0) {
    int i = 0, j = 0; while (i < c->nu - 2 && CU[(c->v0 + i + 1) * 2] < a) i++; while (j < c->nv - 2 && CU[(c->v0 + (j + 1) * c->nu) * 2 + 1] < b) j++;
    int q = c->v0 + j * c->nu + i; float a0 = CU[q * 2], a1 = CU[(q + 1) * 2], b0 = CU[q * 2 + 1], b1 = CU[(q + c->nu) * 2 + 1];
    float s = (a - a0) / fmaxf(a1 - a0, 1e-6f), t = (b - b0) / fmaxf(b1 - b0, 1e-6f);
    *p = melange(melange(P[q], P[q + 1], s), melange(P[q + c->nu], P[q + c->nu + 1], s), t);
    *n = norm(melange(melange(N[q], N[q + 1], s), melange(N[q + c->nu], N[q + c->nu + 1], s), t));
    return 1;
  }
  for (int m = -1; m < c->nt; m++) { int k = m < 0 ? *vu : c->t0 + m; if (k < 0) continue; int A = I[k * 3], B = I[k * 3 + 1], D = I[k * 3 + 2];
    float ax = CU[A * 2], ay = CU[A * 2 + 1], bx = CU[B * 2] - ax, by = CU[B * 2 + 1] - ay, dx = CU[D * 2] - ax, dy = CU[D * 2 + 1] - ay, det = bx * dy - by * dx; if (fabsf(det) < 1e-12f) continue;
    float x = a - ax, y = b - ay, s = (x * dy - y * dx) / det, t = (bx * y - by * x) / det; if (s < -1e-4f || t < -1e-4f || s + t > 1.0001f) continue;
    *p = add(P[A], add(mul(sub(P[B], P[A]), s), mul(sub(P[D], P[A]), t))); *n = N[A]; *vu = k; return 1; }
  return 0;
}
static void range(float *o, V a) { o[0] = a.x; o[1] = a.y; o[2] = a.z; }

int preparer(int w, int h, int n, const float *p, const float *nr, const float *cu, const int32_t *idx, const Carte *c, Point *sortie) {
  W = w; H = h; nc = n; P = (const V *)p; N = (const V *)nr; CU = cu; I = idx; cartes = c; int m = 0;
  for (int q = 0; q < nc; q++) { const Carte *k = &cartes[q]; int vu = -1; float da = 1.f / (k->w - 1), db = 1.f / (k->h - 1); uint8_t *dans = 0;
    if (k->type == 1) { dans = calloc(k->w, k->h); // zone couverte, triangle par triangle
      for (int t = k->t0; t < k->t0 + k->nt; t++) { float x[3], y[3]; for (int z = 0; z < 3; z++) x[z] = CU[I[t * 3 + z] * 2] / da, y[z] = CU[I[t * 3 + z] * 2 + 1] / db;
        float det = (x[1] - x[0]) * (y[2] - y[0]) - (y[1] - y[0]) * (x[2] - x[0]); if (fabsf(det) < 1e-9f) continue;
        int i0 = fmaxf(0, floorf(fminf(x[0], fminf(x[1], x[2])))), i1 = fminf(k->w - 1, ceilf(fmaxf(x[0], fmaxf(x[1], x[2])))), j0 = fmaxf(0, floorf(fminf(y[0], fminf(y[1], y[2])))), j1 = fminf(k->h - 1, ceilf(fmaxf(y[0], fmaxf(y[1], y[2]))));
        for (int j = j0; j <= j1; j++) for (int i = i0; i <= i1; i++) { float a = i - x[0], b = j - y[0], s = (a * (y[2] - y[0]) - b * (x[2] - x[0])) / det, u = ((x[1] - x[0]) * b - (y[1] - y[0]) * a) / det; if (s > -1e-3f && u > -1e-3f && s + u < 1.001f) dans[j * k->w + i] = 1; } } }
    for (int j = 0; j < k->h; j++) for (int i = 0; i < k->w; i++) { if (dans && !dans[j * k->w + i]) { int pres = 0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { int a = i + x, b = j + y; pres |= a >= 0 && b >= 0 && a < k->w && b < k->h && dans[b * k->w + a]; } if (!pres) continue; }
      float a = i * da, b = j * db; V x, nn, y, z; int bon = point_carte(k, a, b, &x, &nn, &vu), bord = 0;
      if (!bon) { for (int t = 0; t < 24 && !bon; t++) { float an = t * 2.399963f, r = .5f * sqrtf((t + 1) / 24.f); bon = point_carte(k, a + cosf(an) * r * da, b + sinf(an) * r * db, &x, &nn, &vu); } bord = 1; if (!bon) continue; }
      Point *o = &sortie[m++]; o->px = (k->y + j) * W + k->x + i; range(o->n, nn); float e = 1.2e-3f; range(o->p, add(x, mul(nn, e))); range(o->u, v(0, 0, 0)); range(o->v, v(0, 0, 0)); o->bord = 0; if (bord) continue;
      int i2 = i < k->w - 1 ? i + 1 : i - 1, j2 = j < k->h - 1 ? j + 1 : j - 1; V nn2;
      if (point_carte(k, i2 * da, b, &y, &nn2, &vu)) range(o->u, mul(sub(y, x), i2 > i ? 1 : -1)); if (point_carte(k, a, j2 * db, &z, &nn2, &vu)) range(o->v, mul(sub(z, x), j2 > j ? 1 : -1));
      o->bord = (i == 0) | ((i == k->w - 1) << 1) | ((j == 0) << 2) | ((j == k->h - 1) << 3); }
    free(dans); }
  return m;
}

// Lisse le bruit sans passer d'une carte à l'autre ni gommer les ombres nettes.
static void lisser(float *b, const Carte *c, float force) {
  int w = c->w, h = c->h; if (w < 4 || h < 4) return; float *o = malloc(sizeof(float) * 3 * w * h);
  for (int pas = 1; pas <= 2; pas++) {
    for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) { int px = (c->y + j) * W + c->x + i; float *m = &b[px * 3], s[3] = {0}, sw = 0, lm = sqrtf(m[0] + m[1] + m[2] + 1e-4f);
      for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { int a = i + x * pas, d = j + y * pas; if (a < 0 || d < 0 || a >= w || d >= h) continue; int q = (c->y + d) * W + c->x + a; if (!ok[q] || !ok[px]) continue;
        float *g = &b[q * 3], lg = sqrtf(g[0] + g[1] + g[2] + 1e-4f), df = (lg - lm) / (force * (lm + .04f)), k = expf(-(x * x + y * y) * .28f - df * df); for (int z = 0; z < 3; z++) s[z] += g[z] * k; sw += k; }
      for (int z = 0; z < 3; z++) o[(j * w + i) * 3 + z] = sw > 0 ? s[z] / sw : m[z]; }
    for (int j = 0; j < h; j++) memcpy(&b[((c->y + j) * W + c->x) * 3], &o[j * w * 3], sizeof(float) * 3 * w); }
  free(o);
}
// Remplit les points cachés et les marges avec leurs voisins, du bord vers le centre.
static void etaler(const Carte *c) {
  int x0 = c->x - 2, y0 = c->y - 2, w = c->w + 4, h = c->h + 4, n = 0; int *vide = malloc(sizeof(int) * w * h);
  for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) if (!ok[(y0 + j) * W + x0 + i]) vide[n++] = j * w + i;
  while (n) { int m = 0;
    for (int k = 0; k < n; k++) { int i = vide[k] % w, j = vide[k] / w, px = (y0 + j) * W + x0 + i, nb = 0; float s[6] = {0};
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { int a = i + x, b = j + y; if (a < 0 || b < 0 || a >= w || b >= h) continue; int q = (y0 + b) * W + x0 + a; if (ok[q] != 1) continue; for (int z = 0; z < 3; z++) s[z] += Eb[q * 3 + z], s[z + 3] += Ib[q * 3 + z]; nb++; }
      if (nb) { for (int z = 0; z < 3; z++) Eb[px * 3 + z] = s[z] / nb, Ib[px * 3 + z] = s[z + 3] / nb; ok[px] = 2; } else vide[m++] = vide[k]; }
    int f = 0; for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) { uint8_t *o = &ok[(y0 + j) * W + x0 + i]; if (*o == 2) *o = 1, f++; }
    if (!f) break; n = m; }
  free(vide);
}
static void ecrire(const char *base_, const char *suite, float *b) { char n[1024]; snprintf(n, 1024, "%s-%s.ppm", base_, suite); FILE *f = fopen(n, "wb"); fprintf(f, "P6\n%d %d\n255\n", W, H); uint8_t *l = malloc(W * 3);
  for (int j = 0; j < H; j++) { for (int i = 0; i < W * 3; i++) { float x = fmaxf(0, b[j * W * 3 + i]); l[i] = (uint8_t)(sqrtf(x / (1 + x)) * 255.f + .5f); } fwrite(l, 1, W * 3, f); } fclose(f); }

static void *finir(void *arg) { (void)arg; for (;;) { int i = atomic_fetch_add(&suivante, 1); if (i >= nc) return 0; lisser(Eb, &cartes[i], .22f); lisser(Ib, &cartes[i], .22f); etaler(&cartes[i]); } }
static void partager(void *(*f)(void *), int fils) { pthread_t th[16]; pthread_attr_t at; pthread_attr_init(&at); pthread_attr_setstacksize(&at, 1 << 22); atomic_store(&suivante, 0); for (int i = 0; i < fils; i++) pthread_create(&th[i], &at, f, 0); for (int i = 0; i < fils; i++) pthread_join(th[i], 0); }

void terminer(float *E, float *L, uint8_t *bons, const char *base_, int fils) {
  Eb = E; Ib = L; ok = bons; partager(finir, fils); ecrire(base_, "studio", Eb); ecrire(base_, "pieces", Ib);
}
