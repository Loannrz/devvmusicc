#include <stdint.h>
typedef struct { int32_t type, x, y, w, h, v0, n, nu, nv, t0, nt; } Carte;
// Un point à éclairer : position, pas vers les voisins, normale, place dans l'image.
typedef struct { float p[3], u[3], v[3], n[3]; int32_t px, bord; } Point;
int preparer(int w, int h, int n, const float *p, const float *nr, const float *cu, const int32_t *idx, const Carte *c, Point *sortie);
void terminer(float *E, float *L, uint8_t *bons, const char *base, int fils);
