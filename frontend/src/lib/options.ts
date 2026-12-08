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
export const LISTING_CATEGORIES = ["Lehenga", "Gharara", "Sharara", "Saree", "Maxi", "Anarkali", "Formal suit", "Kurta set",
  "Casual dress", "Other"];
export const LISTING_OCCASIONS = ["Mehndi", "Dholki", "Nikkah", "Baraat", "Valima", "Eid", "Party", "Formal", "Casual"];
export const HANDOVER_LABELS = { PICKUP: "Pickup", DELIVERY: "Delivery" } as const;
