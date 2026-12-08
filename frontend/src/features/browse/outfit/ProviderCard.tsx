// Provider card beside "About this outfit" (#125): photo or initials, name, type and city, and the
// rating over all their outfits (FR-055), completed rentals and the link to their profile (#253).
// "joined" and "replies within" need times the ERD does not store (D9).
import Link from "next/link";
import { API_ORIGIN } from "@/lib/api/client";
import type { OutfitDetail } from "@/lib/api/outfits";
import { initials } from "@/components/ui/Avatar";

export function ProviderAvatar({ provider, large }: { provider: OutfitDetail["provider"]; large?: boolean }) {
  const cls = `av${large ? " av-l" : ""}`;
  return provider.photoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- photos are served by the backend API (D2)
    <img className={cls} src={`${API_ORIGIN}${provider.photoUrl}`} alt="" style={{ objectFit: "cover" }} />
  ) : (
    <span className={cls} aria-hidden>{initials(provider.name)}</span>
  );
}

export function ProviderCard({ provider }: { provider: OutfitDetail["provider"] }) {
  const type = provider.providerType === "BOUTIQUE" ? "Boutique" : "Individual";
  return (
    <div className="card col" style={{ alignSelf: "start", gap: 10 }}>
      <div className="row">
        <ProviderAvatar provider={provider} large />
        <div>
          <b>{provider.name}</b>
          <div className="xs mut">{[type, provider.city].filter(Boolean).join(" · ")}</div>
        </div>
      </div>
      <div className="row sp sm"><span>Rating</span><b>{provider.rating.average ? `${provider.rating.average.toFixed(1)} ★ (${provider.rating.count})` : "New"}</b></div>
      <div className="row sp sm"><span>Completed rentals</span><b>{provider.completedRentals}</b></div>
      <Link href={`/providers/${provider.userId}`} className="btn btn-s btn-sm" style={{ textAlign: "center" }}>View storefront</Link>
    </div>
  );
}
