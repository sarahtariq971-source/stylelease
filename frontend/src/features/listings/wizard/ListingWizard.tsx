"use client";
// #277 to #298 Add or edit a listing (FR-011 to FR-016, UC-02, figure 5.5.3). Drafts go through
// Photos → Details → Price & dates → Review (the AI step #279 to #281 is 8th semester); missing
// fields #284, preview #285, published #286. Live listings open as Edit existing (#287).
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { listingsApi } from "@/lib/api/listings";
import { daysLabel, listingCode } from "@/lib/format";
import { Alert } from "@/components/ui/Alert";
import { Dialog } from "@/components/ui/Dialog";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/Toast";
import { listingTitle, missingSentence } from "../status";
import { DetailsBox } from "./DetailsBox";
import { missingErrors } from "./listingForm";
import { PhotosBox } from "./PhotosBox";
import { PreviewCard } from "./PreviewCard";
import { PricingBox } from "./PricingBox";
import { PublishedCard } from "./PublishedCard";
import { useListingDraft } from "./useListingDraft";
import { WizardSteps } from "./WizardSteps";
import { WizardTopBar } from "./WizardTopBar";

type View = 0 | 1 | 2 | 3 | "edit" | "missing" | "published";

export function ListingWizard({ listingId }: { listingId: number | null }) {
  const router = useRouter();
  const toast = useToast();
  const d = useListingDraft(listingId);
  // null until the provider moves: a draft starts on Photos, a live listing on Edit existing (#287).
  const [view, setView] = useState<View | null>(null);
  const [reached, setReached] = useState(0);
  const [asking, setAsking] = useState(false);
  const live = d.openedLive;
  const current: View = view ?? (live ? "edit" : 0);
  const shown: View = live && (current === 1 || current === 2) ? "edit" : current;

  if (d.loading) return <div className="pad"><span className="spin animate-spin" aria-label="Loading" /></div>;
  if (d.loadError || d.listing?.status === "REMOVED")
    return (
      <>
        <WizardTopBar savedAt={null} canSaveDraft={false} busy={false} onSaveDraft={() => undefined} />
        <div className="pad"><Alert kind="er">{d.loadError || "This listing was removed, so it can’t be edited."}</Alert></div>
      </>
    );

  const open = (v: View) => {
    if (typeof v === "number") setReached((r) => Math.max(r, v));
    setView(v);
  };

  async function next() {
    if (shown === 0) return open(live ? "edit" : 1);
    if (shown === 1 && (await d.save())) return open(2);
    if (shown === 2) {
      const saved = await d.save();
      if (!saved) return;
      if (saved.missing.length) {
        d.setErrors(missingErrors(saved.missing));
        return open("missing");
      }
      return open(3);
    }
    if (shown === "edit" && (await d.save()))
      toast.show({ kind: "ok", title: "Listing updated", text: "New price applies to new requests." });
    if (shown === 3 || shown === "missing") {
      const result = await d.publish();
      if (!result) return;
      if (result.missing.length) {
        d.setErrors(missingErrors(result.missing));
        return open("missing");
      }
      open("published");
      toast.show({ kind: "ok", title: "Listing published", text: `${listingTitle(result)} is now in search.` });
    }
  }

  async function saveDraft() {
    if (await d.save()) {
      toast.show({ kind: "ok", title: "Draft saved", text: "You can finish later." });
      router.push("/provider/listings");
    }
  }

  async function remove() {
    if (!d.listing) return;
    setAsking(false);
    const id = d.listing.listingId;
    try {
      const { previousStatus } = await listingsApi.remove(id);
      toast.show({
        kind: "ok", title: "Listing removed", text: "It no longer appears in search.",
        action: { label: "Undo", run: () => listingsApi.restore(id, previousStatus).then(() => router.push(`/provider/listings/edit?listing=${id}`)) },
      });
      router.push("/provider/listings");
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: err.code === "ACTIVE_BOOKING" ? "Can’t remove" : "Couldn’t remove", text: err.message });
    }
  }

  const at = shown === "edit" ? 1 : shown === "missing" ? 3 : shown === "published" ? 4 : shown;
  const nextLabel = { 0: "Continue", 1: "Continue", 2: "Review listing", 3: "Publish listing", missing: "Publish listing", edit: "Save changes", published: "" }[shown];
  const back = { 0: null, 1: 0, 2: 1, 3: live ? "edit" : 2, missing: 2, edit: null, published: null }[shown] as View | null;
  const sections = { photos: shown === 0 || shown === "missing", details: [1, "edit", "missing"].includes(shown), pricing: [2, "edit", "missing"].includes(shown) };
  const noPhotos = !d.listing?.images.length;

  return (
    <>
      <WizardTopBar savedAt={d.savedAt} canSaveDraft={!live && shown !== "published"} busy={d.busy || d.uploading} onSaveDraft={saveDraft} />
      <div className="pad col" style={{ gap: 20, maxWidth: 980 }}>
        <div>
          <span className="kick">{live ? `Editing ${listingCode(d.listing!.listingId)}` : "M2 · New listing"}</span>
          <h1 className="h1" style={{ marginTop: 6 }}>{live ? `Edit ${listingTitle(d.listing!)}` : "List an outfit"}</h1>
        </div>
        <WizardSteps at={at} reached={live ? 3 : shown === "published" ? -1 : Math.max(reached, at)}
          onOpen={(s) => open(s === 1 || s === 2 ? (live ? "edit" : s) : (s as View))} />
        {shown === "edit" && d.listing?.nextBooking && (
          <Alert kind="in">
            This outfit has a booking on {daysLabel(d.listing.nextBooking.startDate, d.listing.nextBooking.endDate)}. Price changes apply only to new requests.
          </Alert>
        )}
        {shown === "missing" && d.listing && <Alert kind="er">{missingSentence(d.listing.missing)}</Alert>}
        {sections.photos && <PhotosBox listing={d.listing} busy={d.uploading} onAdd={d.addPhotos} onDelete={d.deletePhoto} />}
        {sections.details && <DetailsBox form={d.form} errors={d.errors} onChange={d.change} />}
        {sections.pricing && (
          <PricingBox form={d.form} errors={d.errors} availabilityText={d.availabilityText} onChange={d.change}
            onEditCalendar={async () => {
              const saved = await d.save();
              if (saved) router.push(`/provider/availability?listing=${saved.listingId}`);
            }} />
        )}
        {shown === 3 && d.listing && <PreviewCard listing={d.listing} />}
        {shown === "published" && d.listing && (
          <PublishedCard listingId={d.listing.listingId} onAddAnother={() => (d.reset(), setView(0), setReached(0))} />
        )}
        {shown !== "published" && (
          <div className="row sp">
            {back === null ? (
              <button type="button" className="btn btn-l" onClick={() => router.push("/provider/listings")}>Back</button>
            ) : (
              <button type="button" className="btn btn-l" onClick={() => open(back)}>Back</button>
            )}
            {!(live && shown === 3) && (
              <SubmitButton type="button" busy={d.busy} busyLabel="Saving…" disabled={d.uploading || (shown === 0 && noPhotos)}
                className={`btn ${shown === 0 && noPhotos ? "btn-x" : "btn-p"}`} onClick={next}>
                {nextLabel}
              </SubmitButton>
            )}
          </div>
        )}
        {shown === "edit" && (
          <button type="button" className="btn btn-l" style={{ color: "var(--er)", alignSelf: "flex-start" }} onClick={() => setAsking(true)}>
            Remove this listing
          </button>
        )}
      </div>
      {asking && d.listing && (
        <Dialog title="Remove this listing?" danger cancelLabel="Cancel" confirmLabel="Remove" onCancel={() => setAsking(false)} onConfirm={remove}
          text={`“${listingTitle(d.listing)}” will disappear from search. Past bookings and reviews are kept.`} />
      )}
    </>
  );
}
