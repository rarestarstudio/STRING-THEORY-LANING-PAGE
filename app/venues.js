// Pixels in the original 1672 × 941 concept photographs. Keep the bezel visible.
export const venues = [
  {
    id: "cafe",
    name: "Café",
    context: "At the table",
    moment: "19:42",
    screen: [938, 141, 244, 433],
    alt: "An evening café by a rain-streaked window in Bengaluru.",
    title: "Show your ad",
    follow: "",
    accent: "on indoor screens.",
    campaign: "After Hours",
    product: "Brownie sundae",
    copy: "Cafés, gyms, supermarkets and campuses. Online booking is unavailable.",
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
    title: "Protein shakes",
    follow: "",
    accent: "at the gym.",
    campaign: "Refuel",
    product: "Protein shake",
    copy: "Show people where to buy a shake after their workout.",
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
    title: "Cooking oil",
    follow: "",
    accent: "in the aisle.",
    campaign: "Gold Press",
    product: "Cold-pressed oil",
    copy: "Show a recipe on the screen beside the oil it uses.",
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
    title: "Hoodies",
    follow: "",
    accent: "on campus.",
    campaign: "Off Clock",
    product: "The campus edit",
    copy: "Tell students where to try on a hoodie between classes.",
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
    "Show diners how to order a sundae.",
    "Show where to get dessert near the gym.",
    "Point shoppers to the frozen desserts.",
    "Show the café’s hours after class.",
  ],
  [
    "List the shakes on the café menu.",
    "Show the shake fridge at reception.",
    "Show which fridge has the shakes.",
    "Show where to buy a shake on campus.",
  ],
  [
    "Name the oil used to make the dosa.",
    "Show how to make a salad dressing.",
    "Show how to use the oil for tadka.",
    "Show a simple recipe for a shared kitchen.",
  ],
  [
    "Give directions from the café to the shop.",
    "Show a hoodie to wear after a workout.",
    "Point shoppers to the clothing section.",
    "Show where to try on hoodies.",
  ],
];

const prompts = [
  "What would go with their coffee?",
  "What will they want after the last set?",
  "How can shoppers find your product?",
  "Where should students go after class?",
];

export function copyIdea(creative, room) {
  return creative?.kind === "sample"
    ? lines[creative.index][room]
    : prompts[room];
}
