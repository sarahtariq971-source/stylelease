# Dialog

A centred confirmation or alert window, with square corners, a floral divider on top and the only drop shadow in the system (`shadow-float`).

- Use it for booking confirmed, cancel booking, extend rental and deposit refunded.
- The consumer provides: a title (`h-dialog` style), one or two sentences with the real dates and amounts, one primary action and a link-style close.
- Put it over a 40% `ink` scrim. It closes on Escape and moves focus to the first button.
- For destructive dialogs (Cancel booking), the primary action reads "Cancel Booking", and the close link reads "Keep Booking".
