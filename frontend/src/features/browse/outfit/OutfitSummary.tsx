// Right-hand column of the outfit page (#125, #127, #128): who listed it, name, provider, price and
// size, availability, handover options, the request button (F10), and for guests the note to log
// in. "Try it on me" and the colour match are 8th semester.
import { Check } from "lucide-react";
import Link from "next/link";
import type { OutfitDetail } from "@/lib/api/outfits";
import { pkr } from "@/lib/format";
import { RatingText } from "@/components/ui/Stars";
import { AvailabilityBox } from "./AvailabilityBox";
import { ProviderAvatar } from "./ProviderCard";
import { RentalBox } from "./RentalBox";
import { RequestButton } from "./RequestButton";

export function OutfitSummary({ outfit, guest, back }: { outfit: OutfitDetail; guest: boolean; back: string }) {
  const { provider } = outfit;
  const place = provider.city ? ` in ${provider.city}` : "";
  return (
    <div className="col" style={{ gap: 16 }}>
      <div className="row">
        <span className="bdg b-mu">Listed by {provider.providerType === "BOUTIQUE" ? "a boutique" : "an individual"}</span>
      </div>
      <h1 className="h1">{outfit.name}</h1>
      <div className="row sm" style={{ gap: 8 }}>
        <ProviderAvatar provider={provider} />
        {provider.name} · <RatingText rating={outfit.rating} />
      </div>
      <RentalBox price={outfit.rentalPrice} deposit={outfit.securityDeposit} size={outfit.size} />
      <AvailabilityBox unavailable={outfit.unavailable} />
      <div className="row xs mut" style={{ gap: 16 }}>
        {outfit.handoverOptions.includes("PICKUP") && (
          <span className="row" style={{ gap: 4 }}><Check size={14} strokeWidth={1.5} aria-hidden />Pickup{place}</span>
        )}
        {outfit.handoverOptions.includes("DELIVERY") && (
          <span className="row" style={{ gap: 4 }}>
            <Check size={14} strokeWidth={1.5} aria-hidden />Delivery{place}
            {outfit.deliveryFee ? ` (${pkr(outfit.deliveryFee)})` : " (free)"}
          </span>
        )}
      </div>
      <RequestButton listingId={outfit.listingId} />
      {guest && (
        <p className="alert a-go">
          <span>
            <Link href={`/login?next=${back}`}>Log in</Link> or <Link href="/register">sign up</Link> to request this outfit.
          </span>
        </p>
      )}
    </div>
  );
}
