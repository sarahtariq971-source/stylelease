// /api/users/me calls: profile, location, preferences, measurements, photo, password (FR-005 to FR-009).
import type { HandoverOption, ProviderType, Session, User } from "./auth";
import { api } from "./client";

export type ProfileUpdate = Partial<{
  name: string;
  phone: string;
  city: string;
  providerType: ProviderType;
  boutiqueName: string | null;
  about: string | null;
  pickupAddress: string | null;
  handoverOptions: HandoverOption[];
}>;

export type Preferences = {
  occasions: string[];
  styles: string[];
  colours: string[];
  size: string | null;
  budget: string | null;
};

export type Measurements = {
  height: number | null;
  bust: number | null;
  waist: number | null;
  hips: number | null;
};

export type Location = { location: string; latitude: number; longitude: number };

export const usersApi = {
  me: () => api<User>("/users/me"),
  update: (changes: ProfileUpdate) => api<User>("/users/me", { method: "PATCH", body: changes }),
  saveLocation: (location: Location) => api<User>("/users/me/location", { method: "PUT", body: location }),
  preferences: () => api<Preferences>("/users/me/preferences"),
  savePreferences: (prefs: Preferences) => api<Preferences>("/users/me/preferences", { method: "PUT", body: prefs }),
  measurements: () => api<Measurements>("/users/me/measurements"),
  saveMeasurements: (m: Measurements) => api<Measurements>("/users/me/measurements", { method: "PUT", body: m }),
  uploadPhoto: (file: File) => {
    const form = new FormData();
    form.append("photo", file);
    return api<User>("/users/me/photo", { method: "POST", form });
  },
  changePassword: (currentPassword: string, newPassword: string) =>
    api<Session>("/users/me/password", { method: "POST", body: { currentPassword, newPassword } }),
};
