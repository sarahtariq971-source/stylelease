"use client";
// State of one listing in the wizard: loads it, saves the form (creating the draft the first time,
// FR-011), uploads and removes photos (FR-012) and publishes (figure 5.5.3, #284 to #286).
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { listingsApi, type Availability, type Listing } from "@/lib/api/listings";
import { dayKey, daysLabel } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";
import { EMPTY_FORM, formatErrors, serverErrors, toForm, toInput, type Errors, type ListingForm } from "./listingForm";

const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png"];

// "Availability: free all month except 6–8 Dec." (#283), from blocked dates and bookings this month.
function availabilityText(a: Availability | null) {
  const today = new Date();
  const first = dayKey(new Date(today.getFullYear(), today.getMonth(), 1));
  const last = dayKey(new Date(today.getFullYear(), today.getMonth() + 1, 0));
  const taken = [...(a?.blocked ?? []), ...(a?.bookings ?? [])]
    .filter((r) => r.startDate <= last && r.endDate >= first)
    .sort((x, y) => x.startDate.localeCompare(y.startDate))
    .map((r) => daysLabel(r.startDate, r.endDate));
  return taken.length ? `Availability: free all month except ${taken.join(", ")}.` : "Availability: free all month.";
}

export function useListingDraft(initialId: number | null) {
  const toast = useToast();
  const [listing, setListing] = useState<Listing | null>(null);
  const [form, setForm] = useState<ListingForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(initialId !== null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [availability, setAvailability] = useState<Availability | null>(null);
  // How the listing was opened decides the screen: a live listing opens as Edit existing (#287);
  // a draft keeps the wizard look even after it is published (#286).
  const [openedLive, setOpenedLive] = useState(false);

  const adopt = useCallback((l: Listing) => {
    setListing(l);
    // The draft now has an id: keep it in the address so a refresh reopens the same draft.
    if (!window.location.search.includes(`listing=${l.listingId}`))
      window.history.replaceState(null, "", `/provider/listings/new?listing=${l.listingId}`);
  }, []);

  useEffect(() => {
    if (initialId === null) return;
    Promise.all([listingsApi.get(initialId), listingsApi.availability(initialId)])
      .then(([l, a]) => {
        setListing(l);
        setOpenedLive(l.status !== "DRAFT" && l.status !== "REMOVED");
        setForm(toForm(l));
        setAvailability(a);
      })
      .catch((err) => {
        if (!(err instanceof ApiError)) throw err;
        setLoadError(err.status === 404 ? "This listing doesn’t exist." : err.message);
      })
      .finally(() => setLoading(false));
  }, [initialId]);

  const change = (changes: Partial<ListingForm>) => {
    setForm((f) => ({ ...f, ...changes }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in changes))));
  };

  /** Saves the whole form. Returns the saved listing, or null when something was refused. */
  async function save(): Promise<Listing | null> {
    const found = formatErrors(form);
    setErrors(found);
    if (Object.keys(found).length) return null;
    setBusy(true);
    try {
      const saved = listing
        ? await listingsApi.update(listing.listingId, toInput(form))
        : await listingsApi.create(toInput(form));
      adopt(saved);
      setSavedAt(Date.now());
      return saved;
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setErrors(serverErrors(err.fields));
      if (!Object.keys(err.fields).length) toast.show({ kind: "er", title: "Couldn’t save", text: err.message });
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function addPhotos(files: File[]) {
    let current = listing;
    setUploading(true);
    try {
      for (const file of files) {
        if (!TYPES.includes(file.type) || file.size > MAX_BYTES) {
          // #393, checked here first so a wrong file is not uploaded at all.
          toast.show({ kind: "er", title: file.size > MAX_BYTES ? "Photo too large" : "Photo not accepted", text: "Use JPG or PNG under 8 MB." });
          continue;
        }
        if (!current) {
          // Kept at once, so a refused photo does not leave a draft that the next upload repeats.
          current = await listingsApi.create(toInput(form));
          adopt(current);
        }
        current = await listingsApi.addImage(current.listingId, file);
        adopt(current);
        setSavedAt(Date.now());
      }
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      const title = err.code === "PHOTO_TOO_LARGE" ? "Photo too large" : err.code === "PHOTO_TYPE" ? "Photo not accepted" : "Couldn’t add the photo";
      toast.show({ kind: "er", title, text: err.message });
    } finally {
      setUploading(false);
    }
  }

  async function deletePhoto(imageNo: number) {
    if (!listing) return;
    setUploading(true);
    try {
      adopt(await listingsApi.deleteImage(listing.listingId, imageNo));
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Couldn’t remove the photo", text: err.message });
    } finally {
      setUploading(false);
    }
  }

  async function publish(): Promise<Listing | null> {
    const saved = await save();
    if (!saved) return null;
    if (saved.missing.length) return saved;
    setBusy(true);
    try {
      const live = await listingsApi.publish(saved.listingId);
      setListing(live);
      return live;
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Couldn’t publish", text: err.message });
      return null;
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setListing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setSavedAt(null);
    setAvailability(null);
    window.history.replaceState(null, "", "/provider/listings/new");
  }

  return {
    listing, openedLive, form, errors, setErrors, loadError, loading, busy, uploading, savedAt,
    availabilityText: availabilityText(availability), change, save, addPhotos, deletePhoto, publish, reset,
  };
}
