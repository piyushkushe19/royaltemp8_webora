# Wedding Invitation Template — Grand Entrance (Template 1)

Exact replica of **shubhweds.in/demo/template-1/** — a self-contained, data-driven wedding invitation.

All content is pulled from `data/invitation.json`, so you can customize names, dates, venues, gallery images, events, and settings without touching the HTML/CSS/JS.

---

## Project Structure

```
Wedding-Invitation/
├── index.html            # Main page — all sections, no inline content
├── data/
│   └── invitation.json   # All customizable content
├── css/
│   └── styles.css        # Full stylesheet with animations & responsive design
├── js/
│   └── invitation.js     # Data loading, animations, interactions
├── assets/
│   ├── images/           # Gallery images, hero image, event card images
│   ├── videos/           # Intro video (optional)
│   ├── music/            # Background music file
│   └── fonts/            # Local fonts (optional — Google Fonts used by default)
└── README.md             # This file
```

---

## How to Customize

### 1. Edit `data/invitation.json`

Every piece of text, date, image path, and toggle is in this file. Here is what each section controls:

#### `couple`
- `groomName` / `brideName` — Display names shown on splash and save-the-date.
- `groomFullName` / `brideFullName` — Full names (optional, reserved for future use).
- `tagline` — Tagline under the names.
- `welcomeMessage` — Welcome message text.

#### `families`
- `groomParents` — Groom's parents, shown as "(S/o ...)".
- `brideParents` — Bride's parents, shown as "(D/o ...)".

#### `wedding`
- `date` — ISO date string (e.g. `"2027-02-14"`).
- `displayDate` — Human-readable date shown on the splash (e.g. `"14 February 2027"`).
- `day` — Day of the week.
- `time` — Ceremony time.
- `countdownEnabled` — Whether to show the countdown timer.

#### `venue`
- `name` — Venue name.
- `address` — Full address.
- `city` — City name.
- `googleMapsUrl` — Link for "Get directions" button.
- `mapEmbedUrl` — Google Maps embed iframe URL.

#### `events` (array)
Each event card in the horizontal scroll section. Set `enabled: false` to hide one.
- `name`, `date`, `displayDate`, `time`, `venue`, `address`, `description`
- `image` — Background image path for the card.
- `enabled` — Show/hide toggle.

#### `gallery` (array)
Each image card in the gallery grid.
- `image` — Image path (background-image on the card).
- `label` — Caption text at the bottom of the card.

#### `media`
- `backgroundMusic` — Path to audio file (MP3 recommended).
- `heroImage` — Hero/background image for splash.
- `introVideo` — Optional intro video.

#### `contact`
- `groomPhone`, `bridePhone`, `whatsappNumber` — Phone numbers.

#### `settings` (toggles)
- `showCountdown` — Show/hide countdown.
- `showEvents` — Show/hide events section.
- `showGallery` — Show/hide gallery section.
- `showMap` — Show/hide map embed.
- `showFamilyDetails` — Show/hide parent details.
- `showMusic` — Show/hide music toggle button.
- `showRSVP` — Show/hide RSVP form.

### 2. Add Your Images

Place images in `assets/images/`:
- Gallery: `gallery1.jpg` through `gallery5.jpg`
- Event cards: `haldi.jpg`, `mehendi.jpg`, `wedding.jpg`
- Hero: `couple.jpg`

Update the paths in `data/invitation.json` to match your filenames.

### 3. Add Background Music

Place an MP3 file at `assets/music/wedding.mp3` (or update the path in `data/invitation.json`). Music plays on first user interaction (click/tap/keydown). A "Turn music on" button on the splash lets guests toggle it.

---

## Sections (in order)

1. **Splash / Entrance** — Dark background, decorative arch frame with double doors, hanging lanterns (sway animation), golden plaque with "You / are / Invited", peacocks with animated tails, topiary bushes, stone steps, ground lanterns and flowers, floating pink hearts, "We are thrilled to announce that" eyebrow, couple names with parent details, date, countdown, "Turn music on" button, pulsing "You are invited ♥" CTA.

2. **Save the Date** — Cream background, couple names with script ampersand, date block (day/month/year in gold), countdown timer with flip animation (days/hours/minutes/seconds), "Our memories →" CTA.

3. **Gallery** — Light cream background, 2-3 column grid of photo cards with hover 3D tilt effect, numbered badges, captions, "Swiping to explore" hint, "The celebrations →" CTA.

4. **Events** — White background, horizontal scrollable event cards with drag-to-scroll, each card has image, badge, name, date, time, venue, address. "The venue →" CTA.

5. **Venue** — Dark background with parallax layers, venue name/address/city on left, Google Maps embed on right, "Get directions →" and "Be our guest ♥" CTAs.

6. **RSVP** — Cream background, form with name, phone (auto-formats with +), attending radio (Joyfully yes / Regretfully no), number of guests, message textarea, submit button. Success states: "Thank you!" for attending, "You will be missed, friend" for not attending, with "Send another response" and "Change my answer" buttons.

7. **Footer** — Fixed bottom bar: "A little piece of forever, crafted by Webora Digital." (`texts.footer` in the data file)

---

## Animations & Effects Included

- **Floating hearts** — 15 pink hearts drifting upward continuously.
- **Scroll progress bar** — Gold gradient bar at top.
- **Section nav dots** — Fixed right-side navigation (hidden on mobile).
- **Fairy lights flicker** — Animated glow across the arch top.
- **Hanging lantern sway** — Lanterns gently rock side to side.
- **Peacock tail wave** — Peacock tail feathers animate.
- **Plaque text fade-in-up** — Entrance animation on splash text.
- **CTA pulse glow** — "You are invited ♥" button glows rhythmically.
- **Countdown flip** — Numbers animate with rotateX on change.
- **Gallery 3D tilt** — Cards tilt on mouse move and touch.
- **Gallery staggered reveal** — Cards appear with staggered delay on scroll.
- **Events drag-to-scroll** — Mouse and touch drag horizontal scroll.
- **Event card 3D hover** — Cards lift and tilt on hover.
- **Venue parallax** — Background image and layers move at different speeds on scroll.
- **Scroll reveal** — Gallery and event cards animate in on scroll.
- **Smooth scroll** — Anchor links scroll smoothly with offset.
- **Music auto-play on gesture** — Plays on first click/tap/keydown.
- **RSVP form animation** — Submit button shows "Sending..." state, success panels fade in.

---

## Responsive / Mobile

- **Mobile-first** design. All sections adapt to narrow screens.
- **Breakpoints:**
  - Desktop: full layout, nav dots visible.
  - ≤768px: nav dots hidden, gallery becomes 2-column, events cards go full-width (78vw), venue stacks vertically, RSVP form stacks.
  - ≤380px: gallery gap tighter, event cards 88vw, date block stacks vertically.
- **Touch interactions:** gallery tilt on touchmove, events track drag on touch, swipe hints.
- **Viewport meta tag** prevents unwanted scaling.

---

## Running Locally

A simple static server is enough:

```bash
# With npx
npx serve@14 -l 8080 -s .

# Or with Python
python -m http.server 8080

# Or with Bun
bun serve -p 8080
```

Then open `http://localhost:8080` (or the relevant port) in a browser.

No build step, no dependencies to install. The template uses Google Fonts loaded from the CDN.

---

## Notes

- The reference site is **shubhweds.in/demo/template-1/**. This replica aims to match it as closely as possible.
- If sections look different side-by-side, inspect the relevant CSS class and adjust values to match the reference.
- The countdown hides automatically if the wedding date has passed or if `showCountdown` is `false`.
- Sections can be hidden via `settings` flags in `data/invitation.json` without removing their markup.
- The RSVP form is a frontend demo — it does not send data anywhere. Replace the `submit` handler with a real endpoint (Formspree, email service, etc.) for production use.
- Background music autoplay is blocked by browsers until a user gesture. The "Turn music on" button and the first-click handler both work around this.
