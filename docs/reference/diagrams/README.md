# SRDS diagrams

Every diagram in `../StyleLease-SRDS.pdf`, saved as a PNG straight from the image embedded in the PDF (full resolution, with its caption). The PDF is still the source of truth. "Page" is the number printed on the SRDS page; the PDF viewer shows it 5 pages later (printed page 28 is PDF page 33).

**Figure numbers.** The kit uses the figure captions. The section headings in the SRDS do not match them for the later figures: the sequence diagrams sit under headings 5.4.1 to 5.4.10 but are captioned 5.5.1 to 5.5.11 (5.4.1 holds two diagrams), the state machine sits under heading 5.5 but is captioned 5.6, and the activity diagram sits under 5.6.1 but is captioned 5.7. This is listed under "Known SRDS issues" in `docs/DECISIONS.md`.

| File | Figure | SRDS heading | Page | Phase 1 |
| --- | --- | --- | --- | --- |
| `fig-2.1-system-design.png` | 2.1 System design | 2.1 | 3 | Overview (Phase 1 parts: Admin, Clothing Provider, Rental Booking & Payment, Reviews & Notifications) |
| `fig-3.1-use-case-diagram.png` | 3.1 Use case diagram of StyleLease | 3.2.1 (printed "3.1.1") | 14 | Yes, for the actors and use cases listed below |
| `fig-5.1-package-diagram.png` | 5.1 Package diagram of the system | 5.1.1 | 26 | Structure (Phase 1 packages: Authentication, Administration, Clothing Provider, Rental & Payment, Reviews & Notifications, and Browse Clothing from Search & Discovery) |
| `fig-5.2-deployment-diagram.png` | 5.2 Deployment diagram of StyleLease | 5.1.2 | 27 | Structure (AI Services node is 8th) |
| `fig-5.3-class-diagram.png` | 5.3 Class diagram of StyleLease | 5.2 | 28 | Yes (classes listed below) |
| `fig-5.4-erd.png` | 5.4 Entity relationship diagram of StyleLease | 5.3 | 29 | Yes (entities listed below) |
| `fig-5.5.1-sequence-register.png` | 5.5.1 Sequence: register | 5.4.1 | 30 | Yes |
| `fig-5.5.2-sequence-login.png` | 5.5.2 Sequence: login | 5.4.1 | 30 | Yes |
| `fig-5.5.3-sequence-manage-clothing-listings.png` | 5.5.3 Sequence: manage clothing listings | 5.4.2 | 31 | Yes |
| `fig-5.5.4-sequence-search-and-discover-clothing.png` | 5.5.4 Sequence: search and discover clothing | 5.4.3 | 31 | Part (browse only, assumption A2) |
| `fig-5.5.5-sequence-ai-clothing-attribute-detection.png` | 5.5.5 Sequence: AI clothing attribute detection | 5.4.4 | 32 | 8th |
| `fig-5.5.6-sequence-personalized-styling-and-matching.png` | 5.5.6 Sequence: personalized styling and matching | 5.4.5 | 32 | 8th |
| `fig-5.5.7-sequence-skin-undertone-detection.png` | 5.5.7 Sequence: skin undertone detection | 5.4.6 | 33 | 8th |
| `fig-5.5.8-sequence-rental-booking-and-handover.png` | 5.5.8 Sequence: rental booking and handover | 5.4.7 | 33 | Yes (see D17: the provider decision is missing from this figure) |
| `fig-5.5.9-sequence-reviews-and-notifications.png` | 5.5.9 Sequence: reviews and notifications | 5.4.8 | 34 | Yes |
| `fig-5.5.10-sequence-admin-management-and-dispute-handling.png` | 5.5.10 Sequence: admin management and dispute handling | 5.4.9 | 34 | Yes |
| `fig-5.5.11-sequence-ai-virtual-try-on.png` | 5.5.11 Sequence: AI-based virtual try-on | 5.4.10 | 35 | 8th |
| `fig-5.6-state-machine.png` | 5.6 State machine diagram of StyleLease | 5.5 | 36 | Yes (all three role branches; AI attribute detection on the listing branch is 8th) |
| `fig-5.7-activity-diagram.png` | 5.7 Activity diagram of StyleLease | 5.6.1 | 37 | Yes, except "Use AI Features?" branch and "Detect Attributes (AI)" |

The pseudocode (SRDS 5.6.2, pages 38 to 43) is text only; it is in `../StyleLease-SRDS.txt`.

## What each diagram means for Phase 1

**Use case diagram (3.1).** Actors: Customer, Clothing Provider, Administrator, and the systems Notification Service, AI Services, Payment Gateway, Location Service.
- Phase 1 use cases: Register / Login; Manage Profile & Location; Manage Body Measurements & Clothing Preferences; Manage Clothing Listings (includes Upload Clothing Images; "Detect Clothing Attributes" is 8th); Set Rental Price & Availability; Review Rental Requests (Accept / Reject) (includes Send Booking Notification); Coordinate Pickup / Delivery & Return (extended by Send Rental & Return Reminders); Upload Before / After Clothing Photos; Report Clothing Damage; Book Clothing Rental (includes Select Rental Dates & Check Availability, Choose Pickup / Delivery Option, Pay Rental Charges & Security Deposit); Track Rental Status; Submit Rating & Review (extended by Upload Review Photo); View Rental History; Manage Users & Roles; Generate Reports (extends Monitor Bookings & Platform Activity); Monitor Bookings & Platform Activity; Review Damage Reports & Resolve Disputes (includes Send Dispute Notification, Process Deposit Refund / Deduction); Moderate Clothing Listings (extends Manage Clothing Listings).
- Part: Search & Filter Clothing (only browsing, A2) and View Clothing Details.
- 8th: Get Personalized Recommendations, Detect Skin Undertone, Use AI Virtual Try-On, Discover Nearby Clothing.

**Class diagram (5.3) and ERD (5.4).** Phase 1 classes and entities: User, BodyMeasurement, Notification, Report, DamageReport, ClothingListing, ListingImage, Availability, Booking, Payment, ConditionPhoto, Review. 8th: ClothingAttribute, Recommendation, SkinAnalysis, VirtualTryOn. The ERD holds the foreign keys (Provider_ID, Customer_ID, Listing_ID, Booking_ID, User_ID, Admin_ID, Reported_By, Resolved_By); the class diagram holds the operations and multiplicities. Use both: tables from the ERD, method and service names from the class diagram (for example `Booking.submitRequest()`, `accept()`, `reject()`, `calculateTotal()`, `updateStatus(status)`, `cancel()`; `Payment.processPayment()`, `holdDeposit()`, `refundDeposit()`; `Availability.isAvailableFor(start, end)`; `ClothingListing.checkAvailability(start, end)`, `calculateAverageRating()`).

**Sequence diagrams.** Build each flow in the same order with the same outcomes:
- 5.5.1 Register: `signUp(email, password)` → `validateInput()` → Invalid Info, or `storeCredentials()` → Successful. Role selection comes from UC-01 step 3 and FR-002.
- 5.5.2 Login: `login(email, password)` → `verifyCredentials()` → Login Failed or Login Success.
- 5.5.3 Manage clothing listings: `addListing(images, details)` → `validateInput()` → Missing Information, or `saveListing()` → Listing Added.
- 5.5.8 Rental booking: `requestBooking(listing, dates)` → `checkAvailability()` → Item Unavailable; then `processPayment(rent, deposit)` to the Payment Gateway → Payment Failed or Payment Success → `confirmBooking()` → Booking Confirmed. The provider accept/reject step of UC-07 is not drawn here (D17).
- 5.5.9 Reviews and notifications: `sendNotification(booking)` → Booking Update; `submitReview(rating, comment)` → `checkRentalStatus()` → Rental Not Completed, or `saveReview()` → Review Submitted.
- 5.5.10 Admin and disputes: `viewReportedIssues()` → `fetchReports()` → No Reported Issues; `resolveDispute(report, action)` → `updateRecords()` → Dispute Resolved.

**State machine (5.6).** Three branches after "System Entry / Login & Role Detection" (invalid credentials loop back):
- Customer: Customer Dashboard → Browsing Listings → Rental Requested → (Item unavailable → Rejected) / (Availability verified → Pending Approval) → (Provider rejects → Rejected) / (Customer cancels → Cancelled) / (Provider accepts → Accepted) → Proceed to payment → Payment Pending (Payment failed loops) → Rental payment & deposit successful → Confirmed → (Cancel before handover → Cancelled) / (Pickup / Delivery completed → Rental Active) → (Damage reported → Damage Reported) / (Item returned → Returned) → (Damage found → Damage Reported) / (Before/After photos match, deposit refunded → Completed); Damage Reported → Submit report → Dispute Under Review → Admin resolves → Dispute Resolved → Deposit settled → Completed → Rating & Review (optional) → Review Submitted.
- Clothing Provider: Clothing Provider Dashboard → Create Listing & Upload Images → Listing Draft → (AI attribute detection, set price & availability) → Active Listing ↔ Booked (Rental confirmed / Item returned); Active Listing → Listing reported → Flagged → Admin approves → Active Listing, or Admin removes → Removed; Provider removes → Removed. The dashboard also leads to Review Rental Requests (Pending Approval).
- Administrator: Administrator Dashboard → Manage Users → Managing Users & Roles → Done; Generate Reports → Generating Reports → Done; Moderate Listings (Flagged); Resolve Disputes (Dispute Under Review).
- Do not add states or transitions that are not drawn. Stored status values: `docs/DECISIONS.md`.

**Activity diagram (5.7).** Swimlanes Customer, Administrator, Clothing Provider, System. Phase 1 follows every path except "Use AI Features?" (take the No branch) and "Detect Attributes (AI) & Store Listing" (store the listing without AI).

If a PNG is unclear, open the PDF page. If a diagram disagrees with the SRDS text or with another diagram, stop and ask; do not pick one yourself (D17 is the known case).
