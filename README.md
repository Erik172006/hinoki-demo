# Hinoki Izakaya & Sake Bar (demo website)

The third demo restaurant website. It has its own design, sections and animations, and it uses the **same Supabase project and the same admin panel** as Ember & Olive and Saltwater.

- Website id in the admin panel: `hinoki` (set in `assets/js/config.js`)
- Live address: `https://erik172006.github.io/hinoki-demo/`
- Edit everything in the shared admin panel: switch the website in the top-left list.

What the admin controls here: menu and tags, home slides, events, gallery, team photos, guest reviews, restaurant info, reservations, mailing list, outside booking system (resmio / Cal.com).
The design is fixed, so "Page layout & looks" and "Header menu" are hidden for this site.

Upload the contents of this folder to an empty GitHub repository named `hinoki-demo`, then turn on Settings → Pages → Deploy from branch → main / root. Keep the hidden file `.nojekyll`.

## Clean page addresses
`/menu/`, `/events/`, `/gallery/`, `/reserve/`, `/visit/`, `/story/` … are real pages (a copy of `index.html` that scrolls to the right section, the address stays clean).
After editing `index.html`, run `python3 build-pages.py` and upload the changed folders too.

## Guest reviews
Guests can write a review with stars at the bottom of the Reviews section. It is saved as "not approved" and appears after you approve it in the admin → Reviews.
