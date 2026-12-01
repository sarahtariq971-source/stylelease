# Navbar

A white bar with occasion links on the left, the logo in the centre and icons on the right. A gota lace edge sits underneath.

- The links are occasions, not product types: Mehndi, Baraat, Valima, Eid. You can add "Formals" and "New In" if there's room.
- The current page uses `aria-current="page"`, which turns the link red with a 2px `pop-red` underline.
- Logo: "Style" in `ink` and "Lease" in `accent-ink`, in Playfair Display 600 at 28px. Until a logo mark exists, this wordmark is the logo.
- Icons: search, wishlist, account and bag, as 20px Lucide icons in `ink`.
- Below 700px the links collapse into a menu icon, and the logo moves to the left.
- It is sticky on scroll. Once the page scrolls, the gota edge stays and a `border` hairline appears.
