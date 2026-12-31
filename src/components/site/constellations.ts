/*
  The projects page's night sky. Every project is a constellation, and the
  bright stars in it are milestones from that project, taken from projects-data.

  Coordinates run from -1 to 1, with y pointing up.
*/

export type Point = readonly [x: number, y: number];

export interface Milestone {
  title: string;
  text: string;
}

export interface Star {
  at: Point;
  /** Which milestone this star stands for. Small linking stars have none. */
  milestone?: number;
  /** Where the label sits, so it stays clear of the figure. */
  label?: "left" | "right" | "top" | "bottom";
}

export interface Constellation {
  /** Matches the project's id in projects-data. */
  project: string;
  name: string;
  milestones: Milestone[];
  stars: Star[];
  /** Lines between stars, in the order they're drawn. */
  lines: readonly (readonly [from: number, to: number])[];
  /** The faint drawing behind the stars, like an old star atlas. */
  figure: Point[][];
}

/** A smooth curve through the given points. */
function curve(points: Point[], closed = false, detail = 8): Point[] {
  const n = points.length;
  const at = (i: number) =>
    closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))];
  const out: Point[] = [];
  const spans = closed ? n : n - 1;
  for (let i = 0; i < spans; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < detail; k++) {
      const t = k / detail;
      const axis = (j: 0 | 1) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([axis(0), axis(1)]);
    }
  }
  out.push(closed ? points[0] : points[n - 1]);
  return out;
}

const circle = (x: number, y: number, r: number, from = 0, to = 360) => {
  const steps = Math.max(10, Math.round((to - from) / 9));
  return Array.from({ length: steps + 1 }, (_, i): Point => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
};

export const CONSTELLATIONS: Constellation[] = [
  {
    project: "victors-hill-estates",
    name: "The Crown",
    milestones: [
      {
        title: "Built from zero",
        text: "A new website on a domain with no history behind it.",
      },
      {
        title: "103 pages fixed",
        text: "They were sending Google mixed signals about which to rank.",
      },
      {
        title: "91 out of 100",
        text: "The website's health score, rated Excellent.",
      },
      {
        title: "53 → 108 a day",
        text: "Times shown in Google search, May to July 2026.",
      },
      {
        title: "0 → 169 clicks",
        text: "From Google in the first 73 days, with no paid ads.",
      },
      {
        title: "Top 3 on Google",
        text: "For “real estate in Zambia”.",
      },
    ],
    stars: [
      { at: [0, -0.66], milestone: 0, label: "bottom" },
      { at: [-0.68, -0.56], milestone: 1, label: "bottom" },
      { at: [-0.94, 0.34], milestone: 2, label: "top" },
      { at: [-0.42, -0.06] },
      { at: [0.68, -0.56], milestone: 3, label: "bottom" },
      { at: [0.94, 0.34], milestone: 4, label: "top" },
      { at: [0.42, -0.06] },
      { at: [0, 0.72], milestone: 5, label: "top" },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 4],
      [4, 5],
      [5, 6],
      [3, 7],
      [6, 7],
    ],
    figure: [
      curve([
        [-0.72, -0.5],
        [-0.36, -0.6],
        [0, -0.63],
        [0.36, -0.6],
        [0.72, -0.5],
      ]),
      curve([
        [-0.69, -0.68],
        [-0.36, -0.78],
        [0, -0.81],
        [0.36, -0.78],
        [0.69, -0.68],
      ]),
      [
        [-0.72, -0.5],
        [-0.69, -0.68],
      ],
      [
        [0.72, -0.5],
        [0.69, -0.68],
      ],
      curve([
        [-0.72, -0.5],
        [-0.82, -0.1],
        [-0.92, 0.27],
      ]),
      curve([
        [-0.92, 0.27],
        [-0.7, 0.04],
        [-0.42, -0.08],
      ]),
      curve([
        [-0.42, -0.08],
        [-0.16, 0.24],
        [0, 0.64],
      ]),
      curve([
        [0, 0.64],
        [0.16, 0.24],
        [0.42, -0.08],
      ]),
      curve([
        [0.42, -0.08],
        [0.7, 0.04],
        [0.92, 0.27],
      ]),
      curve([
        [0.92, 0.27],
        [0.82, -0.1],
        [0.72, -0.5],
      ]),
      circle(-0.94, 0.34, 0.075),
      circle(0.94, 0.34, 0.075),
      circle(0, 0.72, 0.085),
      ...[-0.46, 0, 0.46].map((x): Point[] => {
        const y = -0.715 + x * x * 0.3;
        return [
          [x, y + 0.055],
          [x + 0.075, y],
          [x, y - 0.055],
          [x - 0.075, y],
          [x, y + 0.055],
        ];
      }),
      curve([
        [0, -0.36],
        [-0.12, -0.18],
        [0, 0.06],
        [0.12, -0.18],
        [0, -0.36],
      ]),
    ],
  },
  {
    project: "summit-stone-properties",
    name: "The Summit",
    milestones: [
      {
        title: "Built from nothing",
        text: "A complete website for a Lusaka real estate agency.",
      },
      {
        title: "Searchable listings",
        text: "Buyers can search every property in one place.",
      },
      {
        title: "A blog",
        text: "Written to bring in visitors from Google.",
      },
      {
        title: "A private dashboard",
        text: "The team adds and manages properties themselves.",
      },
      {
        title: "Found automatically",
        text: "Every new listing is built for search engines to discover.",
      },
    ],
    stars: [
      { at: [-0.98, -0.6], milestone: 0, label: "bottom" },
      { at: [-0.5, 0.16], milestone: 1, label: "top" },
      { at: [-0.24, -0.16] },
      { at: [0.98, -0.6], milestone: 2, label: "bottom" },
      { at: [0.62, 0.02], milestone: 3, label: "right" },
      { at: [0.42, -0.02] },
      { at: [0.1, 0.78], milestone: 4, label: "top" },
      { at: [-0.06, 0.32] },
      { at: [0.26, 0.34] },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [0, 3],
      [3, 4],
      [4, 5],
      [2, 7],
      [5, 8],
      [7, 8],
      [7, 6],
      [8, 6],
    ],
    figure: [
      [
        [-1, -0.6],
        [-0.82, -0.28],
        [-0.74, -0.22],
        [-0.5, 0.18],
        [-0.36, -0.02],
        [-0.3, -0.04],
        [-0.24, -0.16],
        [-0.1, 0.2],
        [-0.04, 0.28],
        [0.1, 0.8],
        [0.22, 0.46],
        [0.3, 0.36],
        [0.42, 0],
        [0.5, -0.06],
        [0.62, 0.06],
        [0.74, -0.16],
        [0.82, -0.22],
        [1, -0.6],
      ],
      [
        [-0.06, 0.3],
        [0.02, 0.2],
        [0.08, 0.34],
        [0.14, 0.18],
        [0.2, 0.32],
        [0.29, 0.34],
      ],
      [
        [-0.62, -0.02],
        [-0.54, -0.08],
        [-0.49, 0],
        [-0.43, -0.08],
        [-0.36, -0.02],
      ],
      [
        [0.1, 0.8],
        [0.12, 0.5],
        [0.08, 0.34],
      ],
      [
        [0.14, 0.18],
        [0.2, -0.08],
        [0.12, -0.3],
        [0.22, -0.6],
      ],
      [
        [-0.49, 0],
        [-0.44, -0.24],
        [-0.52, -0.6],
      ],
      [
        [0.62, 0.06],
        [0.6, -0.2],
        [0.68, -0.6],
      ],
      curve([
        [-1, -0.6],
        [-0.5, -0.66],
        [0, -0.62],
        [0.5, -0.66],
        [1, -0.6],
      ]),
    ],
  },
  {
    project: "classic-zambia",
    name: "The Elephant",
    milestones: [
      {
        title: "A full check-up",
        text: "Fixed the hidden issues stopping Google from trusting its pages.",
      },
      {
        title: "Key pages rewritten",
        text: "So they answer visitors' questions, not just describe the business.",
      },
      {
        title: "99 out of 100",
        text: "The website's health score, with virtually no broken links.",
      },
      {
        title: "137 new searches",
        text: "Terms the site wasn't showing up for before.",
      },
      {
        title: "200K impressions",
        text: "Times the site was shown on Google.",
      },
      {
        title: "132 → 227 visitors",
        text: "Every month, from Google search.",
      },
    ],
    stars: [
      { at: [-0.9, -0.62], milestone: 0, label: "bottom" },
      { at: [-0.9, -0.12] },
      { at: [-0.68, 0.5], milestone: 1, label: "top" },
      { at: [-0.26, 0.5] },
      { at: [0.16, 0.6], milestone: 2, label: "top" },
      { at: [0.84, 0.28], milestone: 3, label: "right" },
      { at: [0.74, -0.82], milestone: 4, label: "bottom" },
      { at: [0.52, -0.28] },
      { at: [-0.12, -0.28] },
      { at: [-0.26, -0.82], milestone: 5, label: "bottom" },
      { at: [-0.5, -0.08] },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [10, 2],
      [10, 3],
    ],
    figure: [
      curve(
        [
          [-0.98, -0.6],
          [-1, -0.3],
          [-0.92, 0.02],
          [-0.82, 0.32],
          [-0.66, 0.54],
          [-0.44, 0.6],
          [-0.24, 0.5],
          [0.08, 0.6],
          [0.48, 0.56],
          [0.8, 0.34],
          [0.9, 0.02],
          [0.86, -0.4],
          [0.86, -0.84],
          [0.62, -0.86],
          [0.58, -0.46],
          [0.42, -0.28],
          [0.1, -0.33],
          [-0.12, -0.3],
          [-0.15, -0.6],
          [-0.15, -0.86],
          [-0.38, -0.86],
          [-0.4, -0.5],
          [-0.46, -0.14],
          [-0.62, -0.06],
          [-0.76, -0.2],
          [-0.82, -0.42],
          [-0.82, -0.64],
        ],
        true,
        6,
      ),
      curve(
        [
          [-0.4, 0.46],
          [-0.16, 0.42],
          [-0.06, 0.16],
          [-0.18, -0.12],
          [-0.34, 0.02],
          [-0.44, 0.24],
        ],
        true,
      ),
      curve([
        [-0.6, -0.06],
        [-0.64, -0.24],
        [-0.76, -0.36],
        [-0.9, -0.36],
      ]),
      curve([
        [0.88, 0.16],
        [0.98, -0.06],
        [0.96, -0.32],
      ]),
      circle(-0.62, 0.26, 0.025),
      curve([
        [0.36, -0.3],
        [0.38, -0.58],
        [0.36, -0.8],
        [0.52, -0.82],
        [0.56, -0.5],
      ]),
    ],
  },
  {
    project: "house-to-home",
    name: "The House",
    milestones: [
      {
        title: "Built from scratch",
        text: "The website, listings, database and everything behind them.",
      },
      {
        title: "Readable by Google",
        text: "Every page, even though the site runs as a modern app.",
      },
      {
        title: "95 out of 100",
        text: "The website's health score, rated Excellent.",
      },
      {
        title: "111K impressions",
        text: "Times the site was shown on Google.",
      },
      {
        title: "0 → 20 visitors",
        text: "Every month, from a standing start.",
      },
      {
        title: "2 → 18 trust score",
        text: "How much search engines trust the site.",
      },
    ],
    stars: [
      { at: [-0.62, -0.74], milestone: 0, label: "bottom" },
      { at: [0.62, -0.74], milestone: 1, label: "bottom" },
      { at: [0.62, 0.04] },
      { at: [0.92, -0.04], milestone: 2, label: "right" },
      { at: [-0.62, 0.04] },
      { at: [-0.92, -0.04], milestone: 3, label: "left" },
      { at: [0, -0.16], milestone: 4, label: "top" },
      { at: [-0.17, -0.74] },
      { at: [0.17, -0.74] },
      { at: [0, 0.76], milestone: 5, label: "top" },
    ],
    lines: [
      [0, 7],
      [7, 8],
      [8, 1],
      [1, 2],
      [2, 3],
      [0, 4],
      [4, 5],
      [7, 6],
      [8, 6],
      [5, 9],
      [3, 9],
    ],
    figure: [
      [
        [-1, -0.1],
        [0, 0.8],
        [1, -0.1],
        [0.9, -0.14],
        [0, 0.66],
        [-0.9, -0.14],
        [-1, -0.1],
      ],
      [
        [-0.66, 0.06],
        [-0.66, -0.76],
        [0.66, -0.76],
        [0.66, 0.06],
      ],
      [
        [-0.17, -0.76],
        [-0.17, -0.3],
        ...circle(0, -0.3, 0.17, 0, 180).reverse(),
        [0.17, -0.76],
      ],
      circle(0.1, -0.5, 0.02),
      ...[-0.42, 0.42].flatMap((x): Point[][] => [
        [
          [x - 0.13, -0.46],
          [x - 0.13, -0.16],
          [x + 0.13, -0.16],
          [x + 0.13, -0.46],
          [x - 0.13, -0.46],
        ],
        [
          [x, -0.46],
          [x, -0.16],
        ],
        [
          [x - 0.13, -0.31],
          [x + 0.13, -0.31],
        ],
      ]),
      [
        [0.46, 0.39],
        [0.46, 0.68],
        [0.66, 0.68],
        [0.66, 0.2],
      ],
      circle(0, 0.26, 0.11),
      [
        [-0.95, -0.76],
        [0.95, -0.76],
      ],
    ],
  },
  {
    project: "portfolio",
    name: "The Cursor",
    milestones: [
      {
        title: "Designed from scratch",
        text: "No template: every section is made for this site.",
      },
      {
        title: "Built with Next.js",
        text: "Along with React, TypeScript, Tailwind CSS and Motion.",
      },
      {
        title: "Made to rank",
        text: "Built to load fast, look sharp and do well on Google.",
      },
      {
        title: "You're on it now",
        text: "Held to the same standard as every other project here.",
      },
    ],
    stars: [
      { at: [-0.5, -0.6], milestone: 0, label: "left" },
      { at: [-0.5, 0.1] },
      { at: [-0.16, -0.28] },
      { at: [0.1, -0.88], milestone: 1, label: "left" },
      { at: [0.34, -0.78] },
      { at: [0.08, -0.18] },
      { at: [0.56, -0.16], milestone: 2, label: "right" },
      { at: [0.02, 0.34] },
      { at: [-0.5, 0.86], milestone: 3, label: "right" },
    ],
    lines: [
      [0, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [0, 1],
      [6, 7],
      [1, 8],
      [7, 8],
    ],
    figure: [
      [
        [-0.56, 0.98],
        [-0.56, -0.74],
        [-0.18, -0.4],
        [0.06, -0.98],
        [0.44, -0.82],
        [0.18, -0.26],
        [0.7, -0.22],
        [-0.56, 0.98],
      ],
      [
        [-0.44, 0.7],
        [-0.44, -0.47],
        [-0.14, -0.19],
        [0.12, -0.83],
        [0.28, -0.76],
        [0.02, -0.13],
        [0.42, -0.11],
        [-0.44, 0.7],
      ],
      ...[
        [0.5, 0.5, 0.78, 0.72],
        [0.28, 0.72, 0.4, 1],
        [0.62, 0.22, 0.94, 0.3],
      ].map(([a, b, c, d]): Point[] => [
        [a, b],
        [c, d],
      ]),
    ],
  },
];

/** The share of a constellation's reveal spent drawing lines. */
const DRAW = 0.84;

/** When each line is drawn and each star lights up, from 0 to 1. */
export function timeline({ stars, lines }: Constellation) {
  const step = DRAW / lines.length;
  const lit = stars.map(() => DRAW);
  lit[lines[0][0]] = 0.02;
  lines.forEach(([, to], i) => {
    lit[to] = Math.min(lit[to], (i + 1) * step);
  });
  return {
    lit,
    lines: lines.map((_, i) => [i * step, (i + 1) * step] as const),
  };
}
