// Contract between the profile page and each settings tab (#59 to #66).
export type TabProps = {
  onDirty: (dirty: boolean) => void;
  onSaved: (toast?: { title: string; text: string; kind?: "ok" | "in" }) => void;
  onFailed: () => void;
  onCancel: () => void;
};

export type TabId = "personal" | "boutique" | "location" | "preferences" | "measurements" | "security";

export const TAB_LABELS: Record<TabId, string> = {
  personal: "Personal information",
  boutique: "Boutique details",
  location: "Location",
  preferences: "Preferences",
  measurements: "Measurements",
  security: "Security",
};

// Which tabs each role sees (#59 customer, #64 provider); administrators keep the basics.
export const TABS_BY_ROLE = {
  CUSTOMER: ["personal", "location", "preferences", "measurements", "security"],
  CLOTHING_PROVIDER: ["personal", "boutique", "location", "security"],
  ADMINISTRATOR: ["personal", "security"],
} as const satisfies Record<string, readonly TabId[]>;
