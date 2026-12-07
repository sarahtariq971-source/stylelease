// Choices shown on the account screens. They match the backend lists in app/schemas/user.py.

// #51, #61
export const OCCASIONS = ["Mehndi", "Baraat", "Valima", "Eid", "Nikkah", "Party", "Formal dinner"];
export const STYLES = ["Lehenga", "Gharara", "Sharara", "Maxi", "Shalwar kameez", "Saree"];
export const COLOURS = [
  { hex: "#a8352b", name: "Red" },
  { hex: "#c9a873", name: "Gold" },
  { hex: "#2f6b4a", name: "Green" },
  { hex: "#f3eadc", name: "Ivory" },
  { hex: "#7a2e4a", name: "Plum" },
  { hex: "#1f3a5f", name: "Navy" },
  { hex: "#e07b39", name: "Orange" },
  { hex: "#111111", name: "Black" },
];
export const SIZES = ["XS", "S", "M", "L", "XL"];
export const BUDGETS = ["Under PKR 3,000", "PKR 3,000 – 8,000", "PKR 8,000 – 15,000", "Over PKR 15,000"];

// #52, #62: height in cm, the rest in inches.
export const MEASUREMENT_FIELDS = [
  { key: "height", label: "Height (cm)", min: 120, max: 200 },
  { key: "bust", label: "Bust (in)", min: 26, max: 56 },
  { key: "waist", label: "Waist (in)", min: 20, max: 50 },
  { key: "hips", label: "Hips (in)", min: 28, max: 60 },
] as const;

export const ROLE_LABELS = {
  CUSTOMER: "Customer",
  CLOTHING_PROVIDER: "Clothing provider",
  ADMINISTRATOR: "Administrator",
} as const;

// Listing choices (DECISIONS 6 Dec 2026). They match app/schemas/listing.py.
export const LISTING_CATEGORIES = ["Lehenga", "Gharara", "Sharara", "Saree", "Maxi", "Anarkali", "Formal suit", "Kurta set"];
export const LISTING_OCCASIONS = ["Mehndi", "Dholki", "Nikkah", "Baraat", "Valima", "Eid", "Party", "Formal", "Casual"];
// Swatch shown beside the colour dropdown, as the attribute row on the AddListing board does.
export const LISTING_COLOURS: Record<string, string | null> = {
  Red: "#b3261e",
  Maroon: "#6e1f2a",
  Pink: "#e7a3b4",
  Peach: "#f2c1a0",
  Mustard: "#e0b23a",
  Gold: "#c9a873",
  Green: "#2f6b4a",
  Blue: "#1f3a5f",
  Purple: "#6b3f7a",
  Black: "#111111",
  White: "#ffffff",
  Beige: "#e8dcc6",
  Silver: "#c0c0c0",
  // No single colour to show, and the brand avoids gradients.
  Multi: null,
};
export const HANDOVER_LABELS = { PICKUP: "Pickup", DELIVERY: "Delivery" } as const;
