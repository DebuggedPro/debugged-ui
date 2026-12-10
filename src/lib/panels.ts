// Settings panel structure for each component page.
export interface PanelRow { name: string; kind: "seg" | "range" | "text" | "check" | "swatch"; opts?: string[]; min?: number; max?: number; step?: number; def?: string | number; unit?: string }
export interface Panel { groups: { title: string; rows: PanelRow[] }[]; closed?: boolean }

const text = (name: string, def: string): PanelRow => ({ name, kind: "text", def });
const range = (name: string, min: number, max: number, step: number, def: number, unit = ""): PanelRow => ({ name, kind: "range", min, max, step, def, unit });
const matterGallery = (tune: string): Panel => ({
  groups: [
    { title: "Basics", rows: [{ name: "Shape", kind: "seg", opts: ["Square", "Portrait", "Wide"], def: "Square" }] },
    { title: "Pictures", rows: [
      text("Picture 1", "/media/highland.jpg"), text("Title 1", "Above the Clouds"),
      text("Picture 2", "/media/alpine.jpg"), text("Title 2", "High Peaks"),
      text("Picture 3", "/media/bali.jpg"), text("Title 3", "Lake Temple"),
    ] },
    { title: "Matter", rows: [range(tune, 0.4, 2, 0.1, 1, "×")] },
    { title: "Motion", rows: [range("Rounded corners", 0, 64, 1, 28, "px"), range("Plays by itself every", 0, 10, 1, 0, "s")] },
  ],
});
const matterCarousel = (reach: string, reachDef: number, rows: PanelRow[]): Panel => ({
  groups: [
    { title: "Basics", rows: [{ name: "Mode", kind: "seg", opts: ["Dark", "Light"], def: "Dark" }] },
    { title: "Cards", rows: [range("Card width", 200, 360, 10, 280, "px"), range("Space between cards", 8, 60, 2, 28, "px"), range("Rounded corners", 0, 48, 2, 26, "px")] },
    { title: "Matter", rows: [range(reach, 0.15, 0.45, 0.01, reachDef), ...rows] },
  ],
});
const blockPanel = (content: PanelRow[]): Panel => ({
  groups: [
    { title: "Content", rows: [{ name: "Copy as", kind: "seg", opts: ["Filled", "Bordered"] }, ...content] },
    { title: "Shape", rows: [
      { name: "Ends", kind: "seg", opts: ["Pill", "Rounded"] },
      { name: "Size", kind: "seg", opts: ["S", "M", "L"], def: "M" },
      { name: "Corners", kind: "range", min: 0, max: 28, def: 28 },
      { name: "Height", kind: "range", min: 32, max: 72, step: 1, def: 44, unit: "px" },
    ] },
    { title: "Colour and type", rows: [
      { name: "Colour", kind: "swatch", def: "" },
      { name: "Animation speed", kind: "range", min: 0.5, max: 2, step: 0.1, def: 1, unit: "×" },
    ] },
  ],
});

export const PANELS: Record<string, Panel> = {
 "action-button": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Timing",
    "rows": [
     {
      "name": "Wait before loading shows",
      "kind": "range",
      "min": 0,
      "max": 4000,
      "step": 10,
      "def": 150,
      "unit": "ms"
     },
     {
      "name": "Loading stays at least",
      "kind": "range",
      "min": 0,
      "max": 4000,
      "step": 10,
      "def": 500,
      "unit": "ms"
     },
     {
      "name": "Success stays for",
      "kind": "range",
      "min": 0,
      "max": 4000,
      "step": 10,
      "def": 1600,
      "unit": "ms"
     },
     {
      "name": "Usual time the work takes",
      "kind": "range",
      "min": 0,
      "max": 4000,
      "step": 10,
      "def": 2000,
      "unit": "ms"
     }
    ]
   },
   {
    "title": "Effects",
    "rows": [
     {
      "name": "Light follows the cursor",
      "kind": "check",
      "def": "On"
     },
     {
      "name": "Strength of the light",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.35,
      "unit": ""
     },
     {
      "name": "Press ripple",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 2,
      "unit": "px"
     },
     {
      "name": "Draw on the graphics chip",
      "kind": "check",
      "def": "On"
     }
    ]
   }
  ]
 },
 "segmented-control": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Options",
      "kind": "seg",
      "opts": [
       "2",
       "3",
       "4",
       "5"
      ],
      "def": "3"
     },
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Marker speed",
      "kind": "range",
      "min": 0,
      "max": 460,
      "step": 1,
      "def": 230,
      "unit": ""
     },
     {
      "name": "Back edge speed (lower trails more)",
      "kind": "range",
      "min": 0,
      "max": 300,
      "step": 1,
      "def": 150,
      "unit": ""
     },
     {
      "name": "Stretch while moving",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.28,
      "unit": ""
     },
     {
      "name": "Pull towards the cursor",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.25,
      "unit": ""
     },
     {
      "name": "Light that follows the cursor",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.35,
      "unit": ""
     }
    ]
   },
   {
    "title": "More behaviour",
    "rows": [
     {
      "name": "Drop under the option you point at",
      "kind": "check",
      "def": "On"
     },
     {
      "name": "Draw on the graphics chip",
      "kind": "check",
      "def": "On"
     }
    ]
   }
  ]
 },
 "smart-field": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     }
    ]
   },
   {
    "title": "Colour",
    "rows": [
     {
      "name": "Colour",
      "kind": "swatch",
      "def": ""
     }
    ]
   }
  ]
 },
 "password-field": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     }
    ]
   },
   {
    "title": "Colour",
    "rows": [
     {
      "name": "Colour",
      "kind": "swatch",
      "def": ""
     }
    ]
   }
  ]
 },
 "tabs": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Tabs",
      "kind": "seg",
      "opts": [
       "3",
       "4",
       "6"
      ],
      "def": "4"
     },
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     }
    ]
   },
   {
    "title": "Colour",
    "rows": [
     {
      "name": "Colour",
      "kind": "swatch",
      "def": ""
     }
    ]
   }
  ]
 },
 "carousel": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Slide width",
      "kind": "range",
      "min": 0,
      "max": 100,
      "step": 1,
      "def": 76,
      "unit": "%"
     },
     {
      "name": "Space between slides",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 12,
      "unit": "px"
     },
     {
      "name": "Side slides step back",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.45,
      "unit": ""
     },
     {
      "name": "Arrows lean to the cursor",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 5,
      "unit": "px"
     }
    ]
   }
  ]
 },
 "switch": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Label",
      "kind": "text",
      "def": "Email me product updates"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "How far the thumb stretches",
      "kind": "range",
      "min": 0,
      "max": 16,
      "step": 1,
      "def": 6,
      "unit": ""
     },
     {
      "name": "Lean towards the cursor",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 3,
      "unit": "px"
     },
     {
      "name": "Light that follows the cursor",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.35,
      "unit": ""
     }
    ]
   }
  ]
 },
 "accordion": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content 1",
    "rows": [
     {
      "name": "Question 1",
      "kind": "text",
      "def": "How long does delivery take?"
     },
     {
      "name": "Answer 1",
      "kind": "text",
      "def": "Most orders arrive in 3 to 5 working days. You get a tracking link as soon as it ships."
     },
     {
      "name": "Question 2",
      "kind": "text",
      "def": "Can I return an order?"
     }
    ]
   },
   {
    "title": "Content 2",
    "rows": [
     {
      "name": "Answer 2",
      "kind": "text",
      "def": "Yes. Send it back within 30 days and we refund you in full."
     },
     {
      "name": "Question 3",
      "kind": "text",
      "def": "Do you ship abroad?"
     },
     {
      "name": "Answer 3",
      "kind": "text",
      "def": "We ship to over 40 countries. Duties are shown at checkout."
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Only one open at a time",
      "kind": "check",
      "def": "On"
     },
     {
      "name": "Opening speed",
      "kind": "range",
      "min": 0,
      "max": 100,
      "step": 1,
      "def": 14,
      "unit": ""
     },
     {
      "name": "How far the highlight stretches",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.6,
      "unit": ""
     },
     {
      "name": "Plus leans to the cursor",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 3,
      "unit": "px"
     }
    ]
   }
  ]
 },
 "range-slider": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     }
    ]
   },
   {
    "title": "Content 1",
    "rows": [
     {
      "name": "Label",
      "kind": "text",
      "def": "Monthly budget"
     },
     {
      "name": "Sign before the number",
      "kind": "text",
      "def": "$"
     },
     {
      "name": "Lowest value",
      "kind": "text",
      "def": "0"
     }
    ]
   },
   {
    "title": "Content 2",
    "rows": [
     {
      "name": "Highest value",
      "kind": "text",
      "def": "500"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "How high the bubble rises",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 30,
      "unit": "px"
     },
     {
      "name": "Bubble trail (lower is longer)",
      "kind": "range",
      "min": 0,
      "max": 360,
      "step": 1,
      "def": 180,
      "unit": ""
     },
     {
      "name": "Thumb swells near the cursor",
      "kind": "check",
      "def": "On"
     },
     {
      "name": "Sheen that follows the cursor",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.35,
      "unit": ""
     },
     {
      "name": "Draw on the graphics chip",
      "kind": "check",
      "def": "On"
     }
    ]
   }
  ]
 },
 "hold-to-confirm": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Wording at rest",
      "kind": "text",
      "def": "Hold to delete"
     },
     {
      "name": "Wording when done",
      "kind": "text",
      "def": "Deleted"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Light that follows the cursor",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.35,
      "unit": ""
     },
     {
      "name": "How long to hold",
      "kind": "range",
      "min": 0,
      "max": 4000,
      "step": 10,
      "def": 1200,
      "unit": "ms"
     },
     {
      "name": "How fast it drains",
      "kind": "range",
      "min": 0,
      "max": 100,
      "step": 1,
      "def": 5,
      "unit": ""
     },
     {
      "name": "Wave on the liquid",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 7,
      "unit": "px"
     }
    ]
   }
  ]
 },
 "quantity-stepper": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Wording at zero",
      "kind": "text",
      "def": "Add to bag"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Highest count",
      "kind": "range",
      "min": 0,
      "max": 198,
      "step": 1,
      "def": 99,
      "unit": ""
     },
     {
      "name": "Space between the parts",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 6,
      "unit": "px"
     },
     {
      "name": "Splitting speed",
      "kind": "range",
      "min": 0,
      "max": 100,
      "step": 1,
      "def": 11,
      "unit": ""
     },
     {
      "name": "Lean towards the cursor",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 3,
      "unit": "px"
     },
     {
      "name": "Edge reaches for the cursor",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.05,
      "def": 0.3,
      "unit": ""
     }
    ]
   },
   {
    "title": "More behaviour",
    "rows": [
     {
      "name": "Sheen that follows the cursor",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.35,
      "unit": ""
     },
     {
      "name": "Draw on the graphics chip",
      "kind": "check",
      "def": "On"
     }
    ]
   }
  ]
 },
 "merging-chips": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Label above the chips",
      "kind": "text",
      "def": "Sizes in stock"
     },
     {
      "name": "Options",
      "kind": "text",
      "def": "Small, Medium, Large, Extra large"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Chosen neighbours join",
      "kind": "check",
      "def": "On"
     },
     {
      "name": "Filling speed",
      "kind": "range",
      "min": 0,
      "max": 100,
      "step": 1,
      "def": 12,
      "unit": ""
     },
     {
      "name": "Swell towards the cursor",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 3,
      "unit": "px"
     },
     {
      "name": "Sheen that follows the cursor",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.35,
      "unit": ""
     },
     {
      "name": "Draw on the graphics chip",
      "kind": "check",
      "def": "On"
     }
    ]
   }
  ]
 },
 "dialog": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content 1",
    "rows": [
     {
      "name": "Question",
      "kind": "text",
      "def": "Delete this project?"
     },
     {
      "name": "Details",
      "kind": "text",
      "def": "Its pages and files will be deleted for everyone. This can't be undone."
     },
     {
      "name": "Main button",
      "kind": "text",
      "def": "Delete"
     }
    ]
   },
   {
    "title": "Content 2",
    "rows": [
     {
      "name": "Other button",
      "kind": "text",
      "def": "Keep it"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "How liquid the opening is",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.05,
      "def": 0.6,
      "unit": ""
     },
     {
      "name": "How quickly it settles",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   }
  ]
 },
 "toast": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Message",
      "kind": "text",
      "def": "File moved to Trash"
     },
     {
      "name": "Second line (optional)",
      "kind": "text",
      "def": ""
     },
     {
      "name": "Button on the Trash toast",
      "kind": "text",
      "def": "Undo"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "How long a toast stays",
      "kind": "range",
      "min": 0,
      "max": 10000,
      "step": 10,
      "def": 5000,
      "unit": "ms"
     },
     {
      "name": "How many show at once",
      "kind": "range",
      "min": 1,
      "max": 5,
      "step": 1,
      "def": 3,
      "unit": ""
     }
    ]
   }
  ]
 },
 "popover": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Button",
      "kind": "text",
      "def": "Share"
     },
     {
      "name": "Title",
      "kind": "text",
      "def": "Share this page"
     },
     {
      "name": "Words",
      "kind": "text",
      "def": "Anyone with the link can view it."
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "How liquid the opening is",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.05,
      "def": 0.6,
      "unit": ""
     },
     {
      "name": "Gap to the button",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 12,
      "unit": "px"
     }
    ]
   }
  ]
 },
 "web-loader": {
  "groups": [
   {
    "title": "Colour",
    "rows": [
     {
      "name": "Colour",
      "kind": "swatch",
      "def": ""
     }
    ]
   },
   {
    "title": "Dots and strings",
    "rows": [
     {
      "name": "Loader size",
      "kind": "range",
      "min": 80,
      "max": 320,
      "step": 1,
      "def": 200,
      "unit": "px"
     },
     {
      "name": "Dot size",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     },
     {
      "name": "String thickness",
      "kind": "range",
      "min": 0.5,
      "max": 3,
      "step": 0.1,
      "def": 1,
      "unit": "px"
     },
     {
      "name": "String opacity",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.5,
      "unit": ""
     }
    ]
   },
   {
    "title": "Motion",
    "rows": [
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.2,
      "max": 4,
      "step": 0.1,
      "def": 2.2,
      "unit": "×"
     },
     {
      "name": "Randomness",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     },
     {
      "name": "Movement",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1.2,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Web physics",
    "rows": [
     {
      "name": "Tension",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     },
     {
      "name": "Elasticity",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     },
     {
      "name": "Stiffness",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     },
     {
      "name": "Damping",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   }
  ]
 },
 "magnetic-smear": {
  "groups": [],
  "closed": true
 },
 "fire-cursor": {
  "groups": [
   {
    "title": "Fire",
    "rows": [
     {
      "name": "Ring size",
      "kind": "range",
      "min": 6,
      "max": 40,
      "step": 1,
      "def": 13,
      "unit": "px"
     },
     {
      "name": "Embers",
      "kind": "range",
      "min": 0,
      "max": 320,
      "step": 1,
      "def": 160,
      "unit": ""
     }
    ]
   },
   {
    "title": "Glass",
    "rows": [
     {
      "name": "Glass reflection",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.25,
      "unit": ""
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Hide the normal cursor",
      "kind": "check",
      "def": "On"
     }
    ]
   }
  ]
 },
 "water-cursor": {
  "groups": [
   {
    "title": "Water",
    "rows": [
     { "name": "Ring size", "kind": "range", "min": 8, "max": 48, "step": 1, "def": 18, "unit": "px" },
     { "name": "Droplets", "kind": "range", "min": 0, "max": 280, "step": 1, "def": 140, "unit": "" }
    ]
   },
   {
    "title": "Glass",
    "rows": [
     { "name": "Glass reflection", "kind": "range", "min": 0, "max": 1, "step": 0.01, "def": 0.35, "unit": "" }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     { "name": "Hide the normal cursor", "kind": "check", "def": "On" }
    ]
   }
  ]
 },
 "ice-cursor": {
  "groups": [
   {
    "title": "Ice",
    "rows": [
     { "name": "Ring size", "kind": "range", "min": 8, "max": 48, "step": 1, "def": 16, "unit": "px" },
     { "name": "Crystals", "kind": "range", "min": 0, "max": 220, "step": 1, "def": 90, "unit": "" }
    ]
   },
   {
    "title": "Glass",
    "rows": [
     { "name": "Glass reflection", "kind": "range", "min": 0, "max": 1, "step": 0.01, "def": 0.4, "unit": "" }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     { "name": "Hide the normal cursor", "kind": "check", "def": "On" }
    ]
   }
  ]
 },
 "glass-tab-bar": {
  "groups": [
   {
    "title": "Glass",
    "rows": [
     {
      "name": "Refraction",
      "kind": "range",
      "min": 0,
      "max": 200,
      "step": 1,
      "def": 100,
      "unit": ""
     },
     {
      "name": "Colour fringe",
      "kind": "range",
      "min": 0,
      "max": 100,
      "step": 1,
      "def": 48,
      "unit": ""
     },
     {
      "name": "Frost",
      "kind": "range",
      "min": 0,
      "max": 100,
      "step": 1,
      "def": 0,
      "unit": ""
     },
     {
      "name": "Rim light",
      "kind": "range",
      "min": 0,
      "max": 100,
      "step": 1,
      "def": 80,
      "unit": "%"
     },
     {
      "name": "Light angle",
      "kind": "range",
      "min": -180,
      "max": 180,
      "step": 1,
      "def": -45,
      "unit": "°"
     }
    ]
   },
   {
    "title": "Mercury",
    "rows": [
     {
      "name": "Magnetism",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.3,
      "unit": ""
     },
     {
      "name": "Float toward the cursor",
      "kind": "check",
      "def": "On"
     }
    ]
   }
  ]
 },
 "wave-preloader": {
  "groups": [
   {
    "title": "Style",
    "rows": [
     {
      "name": "Style",
      "kind": "seg",
      "opts": [
       "Drift",
       "Sway",
       "Halo",
       "Tide",
       "Whirl",
       "Smoke"
      ]
     }
    ]
   },
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Mode",
      "kind": "seg",
      "opts": [
       "Light",
       "Dark"
      ],
      "def": "Dark"
     }
    ]
   },
   {
    "title": "Motion",
    "rows": [
     {
      "name": "Ripple speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     },
     {
      "name": "Ripple size",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Interaction",
    "rows": [
     {
      "name": "Dot size",
      "kind": "range",
      "min": 1,
      "max": 6,
      "step": 0.5,
      "def": 2.5,
      "unit": "px"
     },
     {
      "name": "Dots near the pointer",
      "kind": "check",
      "def": "On"
     }
    ]
   },
   {
    "title": "Interface",
    "rows": [
     {
      "name": "Counter",
      "kind": "check",
      "def": "On"
     },
     {
      "name": "Progress bar",
      "kind": "check",
      "def": "On"
     }
    ]
   }
  ]
 },
 "select": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Label",
      "kind": "text",
      "def": "Country"
     },
     {
      "name": "Options, one per line. Add a hint after |",
      "kind": "text",
      "def": "India|+91\nUnited States|+1\nUnited Kingdom|+44\nGermany|+49\nJapan|+81\nBrazil|+55\nCanada|+1\nAustralia|+61\nSingapore|+65"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "How liquid the opening is",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.05,
      "def": 0.6,
      "unit": ""
     },
     {
      "name": "Marker pull towards the cursor",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.25,
      "unit": ""
     }
    ]
   }
  ]
 },
 "otp": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Label",
      "kind": "text",
      "def": "Enter the code we sent to your phone"
     },
     {
      "name": "Note under the boxes",
      "kind": "text",
      "def": "Try 123456. Any other code shakes."
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Number of boxes",
      "kind": "range",
      "min": 4,
      "max": 8,
      "step": 1,
      "def": 6,
      "unit": ""
     },
     {
      "name": "Split into two groups",
      "kind": "check",
      "def": "Off"
     },
     {
      "name": "How far the ring stretches",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.05,
      "def": 0.5,
      "unit": ""
     }
    ]
   }
  ]
 },
 "checkbox-radio": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Checkboxes, one per line",
      "kind": "text",
      "def": "Extra cheese\nMushrooms\nOlives\nJalapeños"
     },
     {
      "name": "Radio question",
      "kind": "text",
      "def": "Delivery"
     },
     {
      "name": "Radio options, one per line. Add a hint after |",
      "kind": "text",
      "def": "Standard|3 to 5 days\nExpress|Tomorrow\nPick up in store|Today"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Drag across to tick several",
      "kind": "check",
      "def": "On"
     },
     {
      "name": "How far the radio dot stretches",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.05,
      "def": 0.5,
      "unit": ""
     }
    ]
   }
  ]
 },
 "command-menu": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Placeholder",
      "kind": "text",
      "def": "Search or jump to"
     },
     {
      "name": "Items, one per line. # starts a group. Add a hint after |",
      "kind": "text",
      "def": "# Pages\nHome\nPricing\nComponents\nChangelog\n# Actions\nCopy link|⌘C\nSwitch to dark mode\nInvite a teammate\nContact support"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Marker pull towards the cursor",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.2,
      "unit": ""
     }
    ]
   }
  ]
 },
 "tooltip": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   },
   {
    "title": "Shape",
    "rows": [
     {
      "name": "Ends",
      "kind": "seg",
      "opts": [
       "Pill",
       "Rounded"
      ]
     },
     {
      "name": "Size",
      "kind": "seg",
      "opts": [
       "S",
       "M",
       "L"
      ],
      "def": "M"
     },
     {
      "name": "Corners",
      "kind": "range",
      "min": 0,
      "max": 28,
      "def": 28,
      "unit": ""
     },
     {
      "name": "Height",
      "kind": "range",
      "min": 0,
      "max": 88,
      "step": 1,
      "def": 44,
      "unit": "px"
     },
     {
      "name": "Outline",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 1,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Colour and type",
    "rows": [
     {
      "name": "Font",
      "kind": "text",
      "def": "Your site's font"
     },
     {
      "name": "Animation speed",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Content",
    "rows": [
     {
      "name": "Buttons, one per line. Add a shortcut after |",
      "kind": "text",
      "def": "Bold|⌘B\nItalic|⌘I\nAdd a link|⌘K\nBulleted list\nInsert an image\nMore options"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Wait before it shows",
      "kind": "range",
      "min": 0,
      "max": 4000,
      "step": 10,
      "def": 450,
      "unit": "ms"
     },
     {
      "name": "Glide between buttons",
      "kind": "check",
      "def": "On"
     },
     {
      "name": "Gap to the button",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 8,
      "unit": "px"
     }
    ]
   }
  ]
 },
 "liquid-carousel": {
  groups: [
   { title: "Basics", rows: [{ name: "Mode", kind: "seg", opts: ["Dark", "Light"], def: "Dark" }] },
   { title: "Behaviour", rows: [
    { name: "Card width", kind: "range", min: 200, max: 360, step: 10, def: 280, unit: "px" },
    { name: "Space between cards", kind: "range", min: 8, max: 60, step: 2, def: 28, unit: "px" },
    { name: "Rounded corners", kind: "range", min: 0, max: 48, step: 2, def: 26, unit: "px" },
   ] },
   { title: "Lens", rows: [
    { name: "How far the lens comes in", kind: "range", min: 0.15, max: 0.45, step: 0.01, def: 0.32 },
    { name: "Sideways pull at the edges", kind: "range", min: 0, max: 0.85, step: 0.05, def: 0.7 },
    { name: "Cards grow taller at the edges", kind: "range", min: 0, max: 1.2, step: 0.05, def: 0.6 },
    { name: "Softness at the edges", kind: "range", min: 0, max: 2, step: 0.1, def: 1, unit: "×" },
    { name: "Colour split", kind: "range", min: 0, max: 2, step: 0.1, def: 1, unit: "×" },
    { name: "Flares and reflections (optional)", kind: "range", min: 0, max: 2, step: 0.1, def: 0, unit: "×" },
    { name: "Burning edges (optional)", kind: "range", min: 0, max: 2, step: 0.1, def: 0, unit: "×" },
   ] },
   { title: "Motion", rows: [
    { name: "Lens sways with speed", kind: "range", min: 0, max: 2, step: 0.1, def: 1, unit: "×" },
    { name: "Cards hover at rest", kind: "range", min: 0, max: 3, step: 0.1, def: 1, unit: "×" },
    { name: "Glides by itself", kind: "range", min: 0, max: 80, step: 2, def: 0, unit: "px/s" },
    { name: "Bounce when it settles", kind: "range", min: 0, max: 1, step: 0.05, def: 0.3 },
   ] },
  ],
 },
 "liquid-gallery": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Shape",
      "kind": "seg",
      "opts": [
       "Square",
       "Portrait",
       "Wide"
      ]
     }
    ]
   },
   {
    "title": "Content 1",
    "rows": [
     {
      "name": "Picture 1",
      "kind": "text",
      "def": "/media/highland.jpg"
     },
     {
      "name": "Title 1",
      "kind": "text",
      "def": "Above the Clouds"
     },
     {
      "name": "Picture 2",
      "kind": "text",
      "def": "/media/alpine.jpg"
     }
    ]
   },
   {
    "title": "Content 2",
    "rows": [
     {
      "name": "Title 2",
      "kind": "text",
      "def": "High Peaks"
     },
     {
      "name": "Picture 3",
      "kind": "text",
      "def": "/media/bali.jpg"
     },
     {
      "name": "Title 3",
      "kind": "text",
      "def": "Lake Temple"
     }
    ]
   },
   {
    "title": "Behaviour",
    "rows": [
     {
      "name": "Rounded corners",
      "kind": "range",
      "min": 0,
      "max": 64,
      "step": 1,
      "def": 28,
      "unit": "px"
     }
    ]
   },
   {
    "title": "Glass",
    "rows": [
     {
      "name": "Thickness of the glass edge",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     },
     {
      "name": "Colour split when moving fast",
      "kind": "range",
      "min": 0.5,
      "max": 2,
      "step": 0.1,
      "def": 1,
      "unit": "×"
     }
    ]
   },
   {
    "title": "Motion",
    "rows": [
     {
      "name": "Bounce when it settles",
      "kind": "range",
      "min": 0,
      "max": 1,
      "step": 0.01,
      "def": 0.35,
      "unit": ""
     },
     {
      "name": "Plays by itself every",
      "kind": "range",
      "min": 0,
      "max": 10,
      "step": 1,
      "def": 0,
      "unit": "s"
     }
    ]
   },
   {
    "title": "Pointer",
    "rows": [
     {
      "name": "Glass drop under the pointer",
      "kind": "check",
      "def": "On"
     },
     {
      "name": "Size of the drop",
      "kind": "range",
      "min": 0,
      "max": 300,
      "step": 1,
      "def": 150,
      "unit": "px"
     }
    ]
   }
  ]
 },
 "solid-gallery": matterGallery("Slab weight"),
 "gaseous-gallery": matterGallery("How thick the gas is"),
 "vapor-gallery": matterGallery("How fast it rises"),
 "texture-gallery": matterGallery("How coarse the grain is"),
 "moisture-gallery": matterGallery("Bead size"),
 "solid-carousel": matterCarousel("How far the slab comes in", 0.36, [range("Darken at the sides", 0, 2, 0.1, 1, "×")]),
 "gaseous-carousel": matterCarousel("How far the haze comes in", 0.42, [range("Billow", 0, 2, 0.1, 1.2, "×"), range("Lift", 0, 2, 0.1, 1, "×")]),
 "vapor-carousel": matterCarousel("How far the mist comes in", 0.36, [range("Rise", 0, 2, 0.1, 1.3, "×"), range("Streaks", 0, 2, 0.1, 1, "×")]),
 "texture-carousel": matterCarousel("How far the grain comes in", 0.4, [range("Weave", 0, 2, 0.1, 1.2, "×")]),
 "moisture-carousel": matterCarousel("How far the wet edge comes in", 0.34, [range("Bead size", 0, 2, 0.1, 1.1, "×")]),
 "sign-in": blockPanel([
  text("Title", "Sign in"), text("Subtitle", "Use the email you signed up with."),
  text("Email label", "Email"), text("Email hint", "We'll send the receipt here."),
  text("Remember", "Remember this device"), text("Button", "Sign in"),
 ]),
 "contact-form": blockPanel([
  text("Title", "Contact"), text("Subtitle", "We reply within one working day."),
  text("Name label", "Name"), text("Name hint", "3 to 16 letters or numbers."),
  text("Email label", "Email"), text("Email hint", "So we can write back."),
  text("Topic label", "Topic"), text("Topics", "A new project|Tell us what you need\nSomething broken|We'll look today\nA press enquiry|For interviews"),
  text("Button", "Send message"),
 ]),
 "team-invite": blockPanel([
  text("Title", "Invite a teammate"), text("Subtitle", "They get a link that expires in seven days."),
  text("Email label", "Work email"), text("Email hint", "Use their work address."),
  text("Role label", "Role"), text("Roles", "Admin|Can change billing\nEditor|Can edit and publish\nViewer|Can look, not change"),
  text("Button", "Send invite"),
 ]),
 "buy-box": blockPanel([
  text("Title", "Everyday tote"), text("Subtitle", "Canvas, made in small batches."),
  text("Sizes label", "Size"), text("Sizes", "Small, Medium, Large"), text("Price", "$48"),
  text("Wording at zero", "Add to bag"),
 ]),
 "checkout": blockPanel([
  text("Title", "Checkout"), text("Subtitle", "How should we send it?"),
  text("Select all", "All extras"),
  text("Checkboxes, one per line", "Gift wrap\nLeave at the door\nEmail the receipt"),
  text("Radio question", "Delivery"),
  text("Radio options, one per line. Add a hint after |", "Standard|3 to 5 days\nExpress|Tomorrow\nPick up in store|Today"),
  text("Button", "Place order"),
 ]),
 "verify-code": blockPanel([
  text("Title", "Check your email"), text("Subtitle", "We sent a code that lasts ten minutes."),
  text("Label", "Enter the 6-digit code"), text("Note", "Try 123456. Any other code shakes."),
  text("Button", "Verify"),
 ]),
 "list-filters": blockPanel([
  text("Title", "Orders"), text("Views", "List, Board, Calendar"),
  text("Filter label", "Status"), text("Filters", "Open, Paid, Refunded, Draft"),
 ]),
 "plan-picker": blockPanel([
  text("Title", "Pro"), text("Subtitle", "For a team that ships every week."),
  text("Cycles", "Monthly, Yearly"), text("Prices", "$12, $96"), text("Periods", "/ month, / year"),
  text("Button", "Start plan"),
 ]),
 "account-settings": blockPanel([
  text("Title", "Account"), text("Subtitle", "How you appear, and what we send you."),
  text("Name label", "Display name"), text("Name hint", "This is what teammates see."),
  text("Switch 1", "Email me product updates"), text("Switch 2", "Weekly summary"), text("Switch 3", "Offers from partners"),
  text("Button", "Save settings"),
 ]),
 "newsletter": blockPanel([
  text("Title", "A short letter"), text("Subtitle", "One note a month. No offers, no noise."),
  text("Email label", "Email"), text("Email hint", "Where should we send it?"),
  text("Button", "Join the list"),
 ]),
 "cookie-notice": blockPanel([
  text("Title", "Cookies"), text("Subtitle", "We use a few to keep you signed in, and one to see which pages help."),
  text("Switch 1", "Keep me signed in"), text("Switch 2", "Allow analytics"),
  text("Button", "Save choice"),
 ]),
 "site-search": blockPanel([
  text("Title", "Search the site"), text("Subtitle", "Look through guides, components and templates."),
  text("Name label", "Search"), text("Name hint", "3 to 16 letters or numbers."),
  text("Filter label", "Look in"), text("Filters", "Guides, Components, Templates"),
  text("Button", "Search"),
 ]),
 "metric-strip": blockPanel([
  text("Title", "This week"), text("Subtitle", "The numbers a team checks before the day starts."),
  text("Views", "Today, Week, Month"),
  text("Stat 1", "12.4k, Sales"), text("Stat 2", "86, Orders"), text("Stat 3", "14, Waiting"),
  text("Button", "Export"),
 ]),
 "approval-list": blockPanel([
  text("Title", "Needs a yes"), text("Subtitle", "Tick what you have checked, then approve or send it back."),
  text("Select all", "All checks"),
  text("Checkboxes, one per line", "Budget checked\nOwner assigned\nNotes added"),
  text("Radio question", "Decision"),
  text("Radio options, one per line. Add a hint after |", "Approve|Send it on\nSend back|Needs a change\nHold|Look again tomorrow"),
  text("Button", "Approve"),
 ]),
 "staff-filter": blockPanel([
  text("Title", "People"), text("Subtitle", "Find someone by team, then by what they are doing."),
  text("Place label", "Team"), text("Places", "Design|Product\nEngineering|Platform\nSupport|Inbox"),
  text("Filter label", "Status"), text("Filters", "Online, Away, Off"),
  text("Name label", "Name"), text("Name hint", "3 to 16 letters or numbers."),
  text("Button", "Find"),
 ]),
 "site-loader": {
  "groups": [
   { "title": "Loader", "rows": [
     { "name": "Type", "kind": "seg", "opts": ["Full screen", "Spinner", "Skeleton"] },
     { "name": "Mark", "kind": "seg", "opts": ["Web", "Ring", "Counter"] },
     { "name": "Brand", "kind": "text", "def": "DUI" },
     { "name": "Messages", "kind": "text", "def": "Loading fonts, Fetching data, Almost there" }
   ] },
   { "title": "Colour", "rows": [{ "name": "Colour", "kind": "swatch", "def": "" }] },
   { "title": "Timing", "rows": [
     { "name": "Load time", "kind": "range", "min": 800, "max": 6000, "step": 100, "def": 2400, "unit": "ms" },
     { "name": "Animation speed", "kind": "range", "min": 0.5, "max": 2, "step": 0.1, "def": 1, "unit": "×" },
     { "name": "Shimmer", "kind": "check", "def": "On" }
   ] }
  ]
 },
 "default": {
  "groups": [
   {
    "title": "Basics",
    "rows": [
     {
      "name": "Copy as",
      "kind": "seg",
      "opts": [
       "Filled",
       "Bordered"
      ]
     }
    ]
   }
  ]
 }
};
