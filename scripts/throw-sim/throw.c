/*
 * One dart throw, from the hand to the board, in the upright plane. Nothing in here knows a rule about who
 * should want which balance: it is Newton for a rigid dart, springy fingertips and one air force.
 *
 * In the hand: the hand follows an arc around the elbow and tips the dart's nose down as it goes. The dart lies
 * between a thumb below and one to three fingers above. Each fingertip is a patch of flesh: springs and dampers
 * that push at right angles to the barrel and hold on along it until they slip. Each finger opens at its own
 * moment. In the air: gravity and the force on the flight, which follows from the angle it meets the air at.
 *
 * All SI units. x forward, y up; angles from horizontal, nose up is +. Along the dart, s is measured from its
 * balance point towards the point.
 */
#include <math.h>
#include <string.h>

typedef struct {
  double m, I;        /* mass, inertia about the balance point */
  double ac;          /* balance point → where the air pushes on the flight, behind it */
  double S, cna, cd;  /* flight area, normal force slope, drag of the whole dart on that area */
  double r;           /* barrel radius */
  double tip;         /* balance point → tip of the point */
} Dart;

typedef struct {
  double v, a, R;     /* hand speed at release, its acceleration, radius of the arc */
  double gamma, psi, omega; /* path angle, dart angle, turning speed of the hand at release */
  double k, c, kt, mu, pinch, pad; /* flesh: stiffness, damping, along the barrel, friction, force, patch */
  double open;        /* speed at which a finger moves away */
} Hand;

#define RHO 1.2
#define G 9.81

/* Flight from release to the board. s: x, y, vx, vy, angle, turning speed. Gives the height at the board. */
static void air(const Dart *d, const double s[6], double f[6]) {
  double c = cos(s[4]), n = sin(s[4]);
  /* The air at the flight: its own speed, and that of the tail swinging. */
  double ux = s[2] + d->ac * s[5] * n, uy = s[3] - d->ac * s[5] * c;
  double along = ux * c + uy * n, up = -ux * n + uy * c;
  double q = sqrt(ux * ux + uy * uy);
  double alpha = atan2(-up, along);
  double N = 0.5 * RHO * q * q * d->S * d->cna * sin(alpha) * cos(alpha);
  double A = 0.5 * RHO * q * q * d->S * d->cd;
  f[0] = s[2];
  f[1] = s[3];
  f[2] = (-N * n - A * c) / d->m;
  f[3] = (N * c - A * n) / d->m - G;
  f[4] = s[5];
  f[5] = -N * d->ac / d->I;
}
static void step(const Dart *d, double s[6], double h) {
  double k1[6], k2[6], k3[6], k4[6], t[6];
  air(d, s, k1);
  for (int i = 0; i < 6; i++) t[i] = s[i] + h / 2 * k1[i];
  air(d, t, k2);
  for (int i = 0; i < 6; i++) t[i] = s[i] + h / 2 * k2[i];
  air(d, t, k3);
  for (int i = 0; i < 6; i++) t[i] = s[i] + h * k3[i];
  air(d, t, k4);
  for (int i = 0; i < 6; i++) s[i] += h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
}
/* log: angle to the path every 5 ms (up to 200), or 0. out: height at which the point hits, dart angle, path
 * angle and speed at that moment. */
void fly(const Dart *d, const double start[6], double board, double *out, double *log) {
  double s[6];
  memcpy(s, start, sizeof s);
  const double h = 5e-4;
  int i = 0;
  double at = s[0] + d->tip * cos(s[4]);
  for (; i < 4000 && at < board; i++) {
    if (log && i % 10 == 0 && i / 10 < 200) log[i / 10] = s[4] - atan2(s[3], s[2]);
    double p[6];
    memcpy(p, s, sizeof p);
    double was = at;
    step(d, s, h);
    at = s[0] + d->tip * cos(s[4]);
    if (at >= board) {
      double u = (board - was) / (at - was);
      for (int j = 0; j < 6; j++) s[j] = p[j] + u * (s[j] - p[j]);
      break;
    }
  }
  out[0] = s[1] + d->tip * sin(s[4]);
  out[1] = s[4];
  out[2] = atan2(s[3], s[2]);
  out[3] = hypot(s[2], s[3]);
}

/*
 * The dart in the hand until every finger is off it. grip: from the balance point to the middle of the grip,
 * + towards the point. at[]: fingers from the middle of the grip, + towards the point; when[]: the moment each
 * one starts to open, the thumb first (s, around 0). Leaves the dart's state in s; returns the moment it is free.
 */
double release(const Dart *d, const Hand *h, int fingers, const double *at, const double *when, double grip,
               double s[6]) {
  const double dt = 1e-5, t0 = -0.03;
  int n = fingers + 1;
  double w0 = h->v / h->R;
  double drag[8][2];
  memset(drag, 0, sizeof drag);
  /* The hand at time t: speed grows, the path bends down, the dart's nose is tipped. */
  double x = 0, y = 0, vx = 0, vy = 0, th = 0, om = 0;
  double hx = 0, hy = 0;
  {
    /* The hand's place at t0, by going back from (0,0) at t = 0. */
    for (double t = 0; t > t0; t -= dt) {
      double v = h->v + h->a * t, g = h->gamma - w0 * t;
      hx -= v * cos(g) * dt;
      hy -= v * sin(g) * dt;
    }
  }
  double psi0 = h->psi + h->omega * t0;
  /* The balance point is `grip` behind the middle of the grip. */
  th = psi0;
  om = h->omega;
  {
    double v = h->v + h->a * t0, g = h->gamma - w0 * t0;
    x = hx - grip * cos(th);
    y = hy - grip * sin(th);
    vx = v * cos(g) + grip * sin(th) * om;
    vy = v * sin(g) - grip * cos(th) * om;
  }
  double load = d->m * h->v * h->v / h->R; /* what the fingers push down extra to keep it on the arc */
  double last = 0;
  for (double t = t0; t < 0.06; t += dt) {
    double v = h->v + h->a * t, g = h->gamma - w0 * t, psi = h->psi + h->omega * t;
    double hvx = v * cos(g), hvy = v * sin(g);
    double ch = cos(psi), sh = sin(psi), cd = cos(th), sd = sin(th);
    double Fx = 0, Fy = -d->m * G, M = 0;
    int touching = 0, waiting = 0;
    for (int i = 0; i < n; i++) {
      int thumb = i == 0;
      double side = thumb ? -1 : 1; /* the thumb is below */
      double off = thumb ? 0 : at[i - 1];
      double rest = thumb ? h->pinch / h->k : (h->pinch + load) / (h->k * fingers);
      double gap = t > when[i] ? h->open * (t - when[i]) : 0, gv = t > when[i] ? h->open : 0;
      if (t <= when[i]) waiting = 1;
      for (int e = 0; e < 2; e++) {
        double p = off + (e ? h->pad : -h->pad);
        /* The flesh: a place that moves with the hand, `rest` inside the barrel's surface. */
        double lx = p, ly = side * (d->r - rest + gap);
        double px = hx + lx * ch - ly * sh, py = hy + lx * sh + ly * ch;
        double pvx = hvx - h->omega * (lx * sh + ly * ch) - side * gv * sh;
        double pvy = hvy + h->omega * (lx * ch - ly * sh) + side * gv * ch;
        /* The same place on the dart. */
        double rx = px - x, ry = py - y;
        double along = rx * cd + ry * sd, out = side * (-rx * sd + ry * cd);
        double deep = d->r - out;
        double bx = along * cd - side * d->r * sd, by = along * sd + side * d->r * cd;
        double svx = vx - om * by, svy = vy + om * bx;
        double rvx = pvx - svx, rvy = pvy - svy;
        double rate = -side * (-rvx * sd + rvy * cd), slide = rvx * cd + rvy * sd;
        double N = deep > 0 ? h->k / 2 * deep + h->c / 2 * rate : 0;
        if (N <= 0) {
          drag[i][e] = 0;
          continue;
        }
        touching = 1;
        drag[i][e] += slide * dt;
        double T = h->kt / 2 * drag[i][e] + h->c / 4 * slide, most = h->mu * N;
        if (fabs(T) > most) {
          T = T > 0 ? most : -most;
          drag[i][e] = T / (h->kt / 2);
        }
        double fx = T * cd + side * N * sd, fy = T * sd - side * N * cd;
        Fx += fx;
        Fy += fy;
        M += bx * fy - by * fx;
      }
    }
    if (!touching && !waiting) {
      last = t;
      break;
    }
    last = t;
    vx += Fx / d->m * dt;
    vy += Fy / d->m * dt;
    om += M / d->I * dt;
    x += vx * dt;
    y += vy * dt;
    th += om * dt;
    hx += hvx * dt;
    hy += hvy * dt;
  }
  s[0] = x; s[1] = y; s[2] = vx; s[3] = vy; s[4] = th; s[5] = om;
  return last;
}

/* Many throws of one dart by one hand. noise: per throw the thumb's and the fingers' moments (4), then
 * differences in pinch (share), turning speed, dart angle. out: per throw height, dart angle at the board,
 * path angle, turning speed at release, moment free. */
void throws(const Dart *d, const Hand *h, int fingers, const double *at, const double *lead, double grip,
            double board, int count, const double *noise, double *out) {
  for (int i = 0; i < count; i++) {
    const double *z = noise + 7 * i;
    Hand g = *h;
    double when[4], s[6], o[4];
    for (int j = 0; j <= fingers; j++) when[j] = lead[j] + z[j];
    g.pinch *= 1 + z[4];
    g.omega += z[5];
    g.psi += z[6];
    double t = release(d, &g, fingers, at, when, grip, s);
    fly(d, s, board, o, 0);
    double *q = out + 5 * i;
    q[0] = o[0]; q[1] = o[1]; q[2] = o[2]; q[3] = s[5]; q[4] = t;
  }
}
