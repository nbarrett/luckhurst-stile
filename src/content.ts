export type Design = {
  slug: string;
  title: string;
  kicker: string;
  summary: string;
  kind: "image" | "model";
  file: string;
  notes: {heading: string; items: string[]}[];
};

export type Photo = {file: string; caption: string; alt: string};

export const designs: Design[] = [
  {
    slug: "drawing",
    title: "Two-step stile drawing",
    kicker: "Design 1 · 2D drawing",
    summary: "The measured drawing: a cross plank at 90° to the wire, upper steps either side and a tubed top wire.",
    kind: "image",
    file: "designs/stile-drawing.svg",
    notes: [
      {
        heading: "Lower step",
        items: [
          "One plank 1500 × 225 × 50, at 90° to the wire, top at 300.",
          "Passes under the bottom strand with 280 clear.",
          "A 100 (4\") round post at each end, 600 in the ground."
        ]
      },
      {
        heading: "Upper steps",
        items: [
          "One each side, 600 wide × 200 deep, top at 600.",
          "Each on two 100 × 100 posts either side of the plank.",
          "Same climb from both sides."
        ]
      },
      {
        heading: "Rises and handholds",
        items: [
          "Ground → 300 → 600, then about 400 over the tubed top wire.",
          "Handpost in the fence line, 1400 high.",
          "The oak gives a second handhold."
        ]
      },
      {
        heading: "Wire and treads",
        items: [
          "Bottom wire at 580, top wire at 980.",
          "Slit tube over the top wire, cable-tied at each end.",
          "Step centre line 500 from the tree face. Anti-slip mesh on every tread."
        ]
      }
    ]
  },
  {
    slug: "strapped",
    title: "Strapped to the oak",
    kicker: "Design 2 · 3D model",
    summary: "Tree posts held against the trunk with ratchet straps, so nothing is screwed into the oak.",
    kind: "model",
    file: "designs/strapped.html",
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
  },
  {
    slug: "simple",
    title: "Simple two-post stile",
    kicker: "Design 3 · 3D model",
    summary: "The plainest build: two posts in the fence line, an upper step along the fence and a cross plank below.",
    kind: "model",
    file: "designs/simple.html",
    notes: [
      {
        heading: "Posts",
        items: ["Two 100 × 100 posts in the fence line.", "600 into the ground, rammed with stone."]
      },
      {
        heading: "Steps",
        items: [
          "Upper step along the fence, top at 600.",
          "Cross-plank lower step at 300 on Ø100 round posts."
        ]
      },
      {
        heading: "Wire",
        items: ["Top rail carries the top wire.", "Lower wires cut and stapled off."]
      },
      {
        heading: "The oak",
        items: [
          "Optional batten nailed to the oak with galvanised nails, as a handhold.",
          "Tell the landowner before building."
        ]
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
  | {kind: "missing"};

const base = import.meta.env.BASE_URL;

export const to = (path: string): string => `${base}${path.replace(/^\//, "")}`;
export const asset = (file: string): string => `${base}${file}`;

export const parsePath = (pathname: string): Route => {
  const trimmed = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, "");
  const parts = trimmed.split("/").filter(Boolean);
  if (parts.length === 0) return {kind: "home"};
  const n = parts[1] ? Number(parts[1]) : 1;
  if (parts[0] === "designs" && Number.isInteger(n) && n >= 1 && n <= designs.length) return {kind: "design", index: n - 1};
  if (parts[0] === "photos" && Number.isInteger(n) && n >= 1 && n <= photos.length) return {kind: "photos", index: n - 1};
  return {kind: "missing"};
};
