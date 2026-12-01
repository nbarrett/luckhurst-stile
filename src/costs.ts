type Line = [item: string, qty: number, price: string];

export type Costing = {
  name: string;
  design: number;
  what: string;
  postcrete: string;
  estimate: string;
  total: string;
  recommended?: boolean;
  alternative?: boolean;
  lines: Line[];
  cuts: string;
};

export const costings: Costing[] = [
  {
    name: "Tubed", design: 1, what: "Pipe over the top wire only", postcrete: "none", estimate: "£12", total: "£12",
    lines: [
      ["40 mm waste pipe, 3 m", 1, "£8"],
      ["Cable ties, pack", 1, "£4"]
    ],
    cuts: "2 × 1300 slit pipe, 10 ties."
  },
  {
    name: "Two-step", design: 2, what: "Low plank across, step each side", postcrete: "7 bags", estimate: "£205", total: "£205.50", recommended: true,
    lines: [
      ["225 × 47 board, 3.0 m", 1, "£21"],
      ["Round post Ø100, 1.8 m", 1, "£8"],
      ["100 × 100 post, 2.4 m", 3, "£48"],
      ["75 × 47, 2.4 m", 1, "£5.50"],
      ["100 × 47, 2.4 m (tie rails)", 1, "£7"],
      ["M10 coach bolts, 120 and 160, nuts, washers", 14, "£25"],
      ["Anti-slip mesh, 3 treads", 1, "£15"],
      ["Postcrete", 7, "£56"],
      ["Pipe and cable ties", 1, "£12"],
      ["Screws and nails", 1, "£8"]
    ],
    cuts: "plank 1500 × 225 × 50; 2 × round 650; 4 × 100 × 100 × 900; handpost 100 × 100 × 2000; 2 × treads 600 × 200; 2 × bearers 500 × 75 × 50; 2 × tie rails 700 × 100 × 50."
  },
  {
    name: "Simple", design: 3, what: "Two-step plus tall grab posts", postcrete: "8 bags", estimate: "£235", total: "£235.50",
    lines: [
      ["225 × 47 board, 3.6 m", 1, "£25"],
      ["Round post Ø100, 1.8 m", 1, "£8"],
      ["100 × 100 post, 2.4 m", 4, "£64"],
      ["75 × 47, 2.4 m", 1, "£5.50"],
      ["100 × 47, 2.4 m", 1, "£7"],
      ["M10 coach bolts, nuts, washers", 16, "£27"],
      ["Anti-slip mesh", 1, "£15"],
      ["Postcrete", 8, "£64"],
      ["Pipe and cable ties", 1, "£12"],
      ["Screws and nails", 1, "£8"]
    ],
    cuts: "plank 1500 × 225 × 50; 2 × round 650; 2 × posts 2050; 4 × 100 × 100 × 800; 2 × 700 × 225; 2 × rails 900 × 75 × 50; 2 × 900 × 100 × 50; 450 × 100 × 50."
  },
  {
    name: "Ladder", design: 4, what: "Four treads each side", postcrete: "10 bags", estimate: "£268", total: "£267.50",
    lines: [
      ["100 × 100 post, 2.4 m", 5, "£80"],
      ["225 × 47 board, 4.8 m", 1, "£33"],
      ["75 × 47, 2.4 m", 1, "£5.50"],
      ["100 × 47, 2.4 m", 1, "£7"],
      ["M10 coach bolts, nuts, washers", 12, "£22"],
      ["Anti-slip mesh, 4 treads", 1, "£20"],
      ["Postcrete", 10, "£80"],
      ["Pipe and cable ties", 1, "£12"],
      ["Screws and nails", 1, "£8"]
    ],
    cuts: "2 × posts 2050; 4 × 100 × 100 × 800; 4 × 100 × 100 × 650; 4 × treads 900 × 225; top rail 900 × 75 × 50; 2 × 900 × 100 × 50."
  },
  {
    name: "Diagonal", design: 5, what: "Angled boards on round posts", postcrete: "6 bags", estimate: "£170", total: "£168.50", alternative: true,
    lines: [
      ["100 × 100 post, 2.4 m", 2, "£32"],
      ["225 × 47 board, 3.6 m", 1, "£25"],
      ["Round post Ø100, 1.8 m", 2, "£16"],
      ["75 × 47, 2.4 m", 1, "£5.50"],
      ["Coach screws and bolts", 1, "£12"],
      ["Anti-slip mesh", 1, "£10"],
      ["Postcrete", 6, "£48"],
      ["Pipe and cable ties", 1, "£12"],
      ["Screws and nails", 1, "£8"]
    ],
    cuts: "2 × posts 2050; top rail 900 × 75 × 50; boards 1600 and 1200 × 225; 2 × round 650; 2 × round 900; 200 block from the post offcut."
  },
  {
    name: "Strapped", design: 6, what: "Braced to the oak with straps", postcrete: "7 bags", estimate: "£260", total: "£260.50",
    lines: [
      ["225 × 47 board, 3.0 m", 1, "£21"],
      ["Round post Ø100, 1.8 m", 1, "£8"],
      ["100 × 100 post, 2.4 m", 4, "£64"],
      ["75 × 47, 2.4 m", 1, "£5.50"],
      ["Ratchet straps, 50 mm (Toolstation or Halfords)", 3, "£36"],
      ["Rubber pads for the bark", 1, "£10"],
      ["M10 coach bolts, nuts, washers", 14, "£25"],
      ["Anti-slip mesh", 1, "£15"],
      ["Postcrete", 7, "£56"],
      ["Pipe and cable ties", 1, "£12"],
      ["Screws and nails", 1, "£8"]
    ],
    cuts: "plank 1500 × 225 × 50; 2 × round 700; 4 × 100 × 100 × 1010; 2 × tree posts 565; handpost 2050; 2 × treads 600 × 200; rails 425, 668 and 1090, block 341 (from offcuts)."
  }
];

export const unitPrices: [string, string][] = [
  ["100 × 100 treated post, 2.4 m / 3.0 m", "£16 / £20"],
  ["Round Ø100 post, 1.8 m / 2.4 m", "£8 / £10"],
  ["225 × 47 treated board, per metre", "about £7"],
  ["75 × 47 / 100 × 47, 2.4 m", "£5.50 / £7"],
  ["Postcrete, 20 kg bag (about one per post)", "£8"],
  ["M10 coach bolt with nut and washer", "£1.80"],
  ["Coach screw", "£0.80"],
  ["Anti-slip mesh, per stile", "£15 to £20"],
  ["Ratchet strap, 50 mm", "£12"]
];

export const branches: [string, string][] = [
  ["Staplehurst", "01580 892037"],
  ["Staplehurst, Woodford depot", "01580 892733"],
  ["Maidstone", "01622 791111"],
  ["Ashford", "01233 850075"]
];
