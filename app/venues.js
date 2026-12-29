// Pixels in the original 1672 × 941 concept photographs. Keep the bezel visible.
export const venues = [
  {
    id: "cafe",
    name: "Café",
    context: "At the table",
    moment: "19:42",
    screen: [938, 141, 244, 433],
    alt: "An evening café by a rain-streaked window in Bengaluru.",
    title: "Your ad,",
    follow: "",
    accent: "In its element.",
    campaign: "After Hours",
    product: "Brownie sundae",
    copy: "Run ads on screens in cafés, gyms, supermarkets and campuses, right where people decide what to buy.",
    flash: ["After", "Hours"],
    shade: "#2044eb",
  },
  {
    id: "gym",
    name: "Gym",
    context: "After a workout",
    moment: "07:15",
    screen: [985, 184, 262, 460],
    alt: "An athlete catches his breath after a set in the morning sun.",
    title: "The last rep.",
    follow: "",
    accent: "The next sip.",
    campaign: "Refuel",
    product: "Protein shake",
    copy: "Show your protein shake in the gym as the weights go back on the rack.",
    flash: ["RE:", "FUEL"],
    shade: "#29412f",
  },
  {
    id: "market",
    name: "Supermarket",
    context: "At the shelf",
    moment: "17:36",
    screen: [954, 160, 282, 485],
    alt: "A shopper comparing cooking oils beside a display in the aisle.",
    title: "Dinner plans?",
    follow: "",
    accent: "Start here.",
    campaign: "Gold Press",
    product: "Cold-pressed oil",
    copy: "Show your cooking oil while shoppers are choosing between two bottles.",
    flash: ["Gold", "Press"],
    shade: "#823304",
  },
  {
    id: "campus",
    name: "Campus",
    context: "Between classes",
    moment: "15:20",
    screen: [979, 224, 236, 423],
    alt: "Students on a shaded brick walkway between classes.",
    title: "Class is out.",
    follow: "",
    accent: "The drop is in.",
    campaign: "Off Clock",
    product: "The campus edit",
    copy: "Launch your streetwear on campus while friends make plans for the evening.",
    flash: ["Off", "Clock"],
    shade: "#2438be",
  },
];
export const sample = {
  name: "After Hours · sample",
  kind: "sample",
  index: 0,
};
export const url = (path) =>
  typeof window === "undefined" ? path : (window.__assets?.[path] ?? path);

// Sample copy belongs to the product–room pair. Uploaded assets are never
// edited, scored, sent to a service, or parsed for brand details.
const lines = [
  [
    "Two spoons with that?",
    "Leg day. Sundae. Same day.",
    "Make room in the freezer.",
    "Meet you for dessert after class?",
  ],
  [
    "Make it a protein cold brew.",
    "Last rep. First sip.",
    "Stock the fridge for Monday’s workout.",
    "Protein for the walk to class.",
  ],
  [
    "Love that crisp dosa? Meet the oil.",
    "What’s in your post-workout bowl?",
    "Tonight’s tadka starts here.",
    "First flat? First bottle of oil.",
  ],
  [
    "Coffee first. Pop-up next door.",
    "From the gym to the street.",
    "Pick up a hoodie on your way out.",
    "Lecture over. Drop starts now.",
  ],
];

const prompts = [
  "What would go with their coffee?",
  "What will they want after the last set?",
  "What makes them reach for your pack?",
  "Where could friends go after class?",
];

export function copyIdea(creative, room) {
  return creative?.kind === "sample"
    ? lines[creative.index][room]
    : prompts[room];
}
