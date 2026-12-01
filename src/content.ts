export type Design = {
  slug: string;
  title: string;
  kicker: string;
  summary: string;
  kind: "image" | "model";
  file: string;
  drawing?: string;
  notes: {heading: string; items: string[]}[];
};

export type Photo = {file: string; caption: string; alt: string};

export const designs: Design[] = [
  {
    slug: "tubed",
    title: "The minimum viable proposition",
    kicker: "Design 1 · 3D model",
    summary: "No stile at all, and the minimum of decorum: slit 40 mm pipe over the bottom two strands so nothing catches on the way through.",
    kind: "model",
    file: "designs/tubed.html",
    drawing: "designs/drawings/tubed.svg",
    notes: [
      {
        heading: "What it is",
        items: [
          "About 1.2 m of slit pipe over each of the bottom two wires, starting at the oak. It needs a bore of about 40 mm: the barbs can be 20 to 25 mm across, so garden hose is too small.",
          "Cable-tied every 300 or so so it can't slide or twist off."
        ]
      },
      {
        heading: "Why it helps",
        items: [
          "The barbs are inside the tube, so a hand, back or coat that touches the wire won't catch.",
          "The wire can be held up or pushed down by the tube without gloves."
        ]
      },
      {
        heading: "Cost",
        items: [
          "A few pounds and ten minutes.",
          "Nothing in the ground, nothing on the tree."
        ]
      },
      {
        heading: "Limits",
        items: [
          "It is still a duck under or between the wires.",
          "The two lower wire heights (about 640 and 580) are estimated from the photos."
        ]
      }
    ]
  },
  {
    slug: "two-step",
    title: "Two-step stile",
    kicker: "Design 2 · 3D model",
    summary: "The measured drawing as a 3D model: a cross plank at 90° to the wire, upper steps either side and a tubed top wire.",
    kind: "model",
    file: "designs/two-step.html",
    drawing: "designs/drawings/two-step.svg",
    notes: [
      {
        heading: "Lower step",
        items: [
          "One plank 1500 × 225 × 50, at 90° to the wire, top at 250, passing under the bottom wire with 330 clear.",
          "A Ø100 round post at each end, 300 in the ground in postcrete."
        ]
      },
      {
        heading: "Upper steps",
        items: [
          "One each side, 600 wide × 200 deep, top at 500, below the wires.",
          "Each on two 100 × 100 posts either side of the plank.",
          "Two tie rails 700 × 100 × 50 run across the fence under the bottom wire, bolted to all four step posts, so the two upper steps hold each other up."
        ]
      },
      {
        heading: "Rises and handholds",
        items: [
          "Ground → 250 → 500, then about 480 over the tubed top wire.",
          "Handpost in the fence line, 1400 high, with the oak as a second handhold."
        ]
      },
      {
        heading: "Wire",
        items: [
          "All the wires stay.",
          "Slit 40 mm blue pipe over the top wire, cable-tied at each end."
        ]
      }
    ]
  },
  {
    slug: "simple",
    title: "Simple two-post stile",
    kicker: "Design 3 · 3D model",
    summary: "The plainest build: two posts in the fence line carrying the top wire, an upper step either side and a cross plank below.",
    kind: "model",
    file: "designs/simple.html",
    drawing: "designs/drawings/simple.svg",
    notes: [
      {
        heading: "Posts",
        items: ["Two 100 × 100 posts in the fence line.", "300 into the ground in postcrete; the steps and rails tie the frame together."]
      },
      {
        heading: "Steps",
        items: [
          "Upper step either side of the fence, top at 500, on bearers bolted to the posts with a short post under each end.",
          "Cross-plank lower step at 250 on Ø100 round posts, resting on a bottom rail, under the bottom wire.",
          "Rises: ground → 250 → 500, then about 480 over the tubed top wire."
        ]
      },
      {
        heading: "Wire",
        items: ["All four wires stay, uncut.", "Top rail carries the top wire, in a slit 40 mm blue pipe."]
      },
      {
        heading: "The oak",
        items: [
          "Optional batten nailed to the oak with galvanised nails, as a handhold.",
          "Tell the landowner before building."
        ]
      }
    ]
  },
  {
    slug: "ladder",
    title: "Ladder-frame stile",
    kicker: "Design 4 · 3D model",
    summary: "A step-ladder stile: two posts and a top rail, with two treads each side parallel to the fence and every wire left in place.",
    kind: "model",
    file: "designs/ladder.html",
    drawing: "designs/drawings/ladder.svg",
    notes: [
      {
        heading: "Posts and rails",
        items: [
          "Two 100 × 100 posts in the fence line, 800 apart, 1450 high, 300 in the ground.",
          "Top rail at 960 carries the top wire. Bearers bolted to the posts pass under the bottom wire, with a short post under each end."
        ]
      },
      {
        heading: "Treads",
        items: [
          "Two each side, 900 × 225: an inner tread at 500 on the bearers, and an outer tread at 250 on short posts."
        ]
      },
      {
        heading: "Rises",
        items: [
          "Ground → 250 → 500, then about 480 over the tubed top wire.",
          "Nothing sits between the wires, so the treads stay below the bottom one at 580."
        ]
      },
      {
        heading: "Wire",
        items: [
          "All four wires stay, uncut. The top wire gets a slit 40 mm blue pipe over the rail."
        ]
      }
    ]
  },
  {
    slug: "diagonal",
    title: "Crossed diagonal‑step stile",
    kicker: "Design 5 · 3D model",
    summary: "Two boards crossing like an X through the gap: step onto the low one, up onto the high one above it, over the rail and down the other side.",
    kind: "model",
    file: "designs/diagonal.html",
    drawing: "designs/drawings/diagonal.svg",
    notes: [
      {
        heading: "Two crossed boards",
        items: [
          "Low board 1600 × 225 × 50, top at 250, angled 20° off straight-across.",
          "High board 1200 × 225 × 50, top at 500, angled 20° the other way so the two cross in a narrow X."
        ]
      },
      {
        heading: "How you cross",
        items: [
          "Step onto the low board, up onto the high board, over the top rail, then down the same way on the far side.",
          "Even rises: ground → 250 → 500, then about 480 over the tubed top wire."
        ]
      },
      {
        heading: "Support",
        items: [
          "Two 100 × 100 fence posts, 1450 high, 300 in the ground, carry the top rail; hold the tops.",
          "A Ø100 round post under each board end, and one block where the boards cross, screwed through both, so they form a rigid X.",
          "Nothing is fixed to the fence posts apart from the top rail, which has one coach screw into each post. Six holes, no bolts."
        ]
      },
      {
        heading: "Wire and stock",
        items: [
          "All four wires stay, uncut. Both boards pass under the bottom wire at 580.",
          "Top wire over a rail (top at 960) in a slit 40 mm blue pipe."
        ]
      }
    ]
  },
  {
    slug: "strapped",
    title: "Strapped to the oak",
    kicker: "Design 6 · 3D model",
    summary: "Tree posts held against the trunk with ratchet straps, so nothing is screwed into the oak.",
    kind: "model",
    file: "designs/strapped.html",
    drawing: "designs/drawings/strapped.svg",
    notes: [
      {
        heading: "Tree posts",
        items: [
          "Two posts against the oak, scribed over the root flare, with a header.",
          "Three ratchet straps round the trunk; nothing screwed into the tree."
        ]
      },
      {
        heading: "Steps",
        items: [
          "Tie rails bolt the step posts to the tree post.",
          "The under-rail carries the top wire.",
          "Handpost 1450 high."
        ]
      },
      {
        heading: "Upkeep",
        items: ["Re-tension the straps once a year.", "Check the treads and tube each spring."]
      },
      {
        heading: "Before building",
        items: ["Needs the landowner's agreement.", "Check whether the oak has a Tree Preservation Order."]
      }
    ]
  }
];

export const photos: Photo[] = [
  {file: "photos/photo-1.jpg", caption: "The fence running past the oak, with the field beyond.", alt: "Wire fence running past the trunk of a large oak, cattle in the field beyond"},
  {file: "photos/photo-2.jpg", caption: "Where the fence meets the trunk.", alt: "Barbed-wire fence meeting the trunk of the oak"},
  {file: "photos/photo-3.jpg", caption: "The same spot, closer on the trunk.", alt: "Close view of the oak trunk where the fence wires meet it"}
];

export type Route =
  | {kind: "home"}
  | {kind: "design"; index: number}
  | {kind: "photos"; index: number}
  | {kind: "costs"}
  | {kind: "missing"};

const base = import.meta.env.BASE_URL;

export const to = (path: string): string => `${base}${path.replace(/^\//, "")}`;
export const asset = (file: string): string => `${base}${file}`;

export const parsePath = (pathname: string): Route => {
  const trimmed = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, "");
  const parts = trimmed.split("/").filter(Boolean);
  if (parts.length === 0) return {kind: "home"};
  if (parts[0] === "costs" && parts.length === 1) return {kind: "costs"};
  const n = parts[1] ? Number(parts[1]) : 1;
  if (parts[0] === "designs" && Number.isInteger(n) && n >= 1 && n <= designs.length) return {kind: "design", index: n - 1};
  if (parts[0] === "photos" && Number.isInteger(n) && n >= 1 && n <= photos.length) return {kind: "photos", index: n - 1};
  return {kind: "missing"};
};
