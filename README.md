# Kaptai Eco Valley — নতুন ওয়েবসাইট / New website

Static website (HTML + CSS + JS). No database, no booking system — bookings by phone / WhatsApp.
স্ট্যাটিক ওয়েবসাইট — ডাটাবেস নেই, বুকিং সিস্টেম নেই; বুকিং ফোন/হোয়াটসঅ্যাপে।

---

## 1. Going live / লাইভ করা

1. **Backup the old site first** (download everything in `public_html`). / আগে পুরোনো সাইটের ব্যাকআপ নিন।
2. Upload **everything in this folder except `tools/`** to the root of your hosting (`public_html`), so that `index.html` sits at the root. Overwrite the old files. / `tools` ফোল্ডার বাদে সব ফাইল হোস্টিংয়ের রুটে আপলোড করুন।
3. Open `www.kaptaiecovalley.com`, hard-refresh (Ctrl+Shift+R), and test: language button, phone/WhatsApp buttons, a stay page, a package card, the FAQ.
4. If the old site had other pages that are linked from Google or Facebook, tell me and I will add redirects. / পুরোনো সাইটের অন্য পেজ লিংক করা থাকলে জানান, রিডাইরেক্ট দিয়ে দেব।

> Open the site through the web (`https://…`), not by double-clicking `index.html`: YouTube videos do not play from a file on your computer.
> কম্পিউটার থেকে ফাইল ডাবল-ক্লিক করলে YouTube ভিডিও চলবে না — লাইভ সাইটে দেখুন।

## 2. Everything you will edit often: `assets/js/config.js`

Open it in any text editor (Notepad is fine). It controls:

| What | Where in `config.js` |
|---|---|
| Phone, WhatsApp, e-mail, Facebook, Google Map, booking-form link | `whatsapp`, `phone`, `email`, `facebook`, `mapsUrl`, `bookingForm` |
| YouTube channel button | `youtubeChannel` |
| **Home hero video** (YouTube link, plays muted in the background) | `heroVideo: "https://www.youtube.com/watch?v=…"` |
| **Reels gallery** | add lines inside `reels: [ … ]` |
| **Resort video gallery** | add lines inside `videos: [ … ]` |
| **Management team & stakeholders** (photo + name + designation) | add lines inside `team: [ … ]`, photos in `assets/img/team/` |
| **Trade license & other documents** | add lines inside `licenses: [ … ]`, files in `assets/img/licenses/` (JPG/PNG/PDF) |
| Phone-line hours for the Open/Closed badge | `hours` |

Each list item looks like the commented examples in the file. Any YouTube link format works (watch, youtu.be, shorts). Leave a list empty and the section shows a neat "coming soon" placeholder.

## 3. Replacing photos / ছবি বদলানো

The photos in this version are **placeholders cropped from your package posters** — please replace them with your original photographs.

| Folder | Used for |
|---|---|
| `assets/img/hero/` | Home hero slideshow (landscape, ~2000 px wide). Shown while `heroVideo` is empty, and as the video's fallback. |
| `assets/img/stays/<stay-name>/` | Photos of one stay (e.g. `tree-house-1`). **The first file (alphabetically) is the cover.** Name them `01-…jpg`, `02-…jpg` to control the order. Add as many as you like. |
| `assets/img/gallery/<category>/` | Resort gallery. Categories: `lake`, `stays`, `activities`, `camping`, `journey`. Name files `01-…` to order them (the "All" tab sorts by file name). |
| `assets/img/experience/` | The six activity cards. |
| `assets/img/packages/` | The package-card JPEGs, shown as-is. Replace a card by overwriting the same file name. |

After changing photos run the builder (next section) and upload the changed files.

## 4. Re-building the pages / পেজ আবার তৈরি করা

All headings, descriptions, prices, FAQ answers and photo captions live in **`tools/data.py`** (every text has a Bangla and an English version). After editing it or adding photos:

```
python3 tools/build.py
```

It regenerates `index.html`, `stays/*.html`, `sitemap.xml`, and — if Pillow is installed (`pip install pillow`) — makes web-sized copies of big photos in `assets/img/_opt/`, so even 8 MB originals load fast. Without Pillow the photos are used as they are, so please resize originals to about 2000 px on the long side first.

Photo captions: add a line to `CAPTIONS` in `data.py`, using the file name without its number and extension (e.g. `01-camp-milkyway.jpg` → `camp-milkyway`).

## 5. Please check before going live

These came from your posters and WhatsApp chats; a few need your confirmation:

- **Pricing:** shown exactly as on the posters. Where a chat quoted something different (for example Premium Cottage for 6 people at ৳2,700 per person on one booking, versus ৳3,500 on the poster) the site follows the poster. Prices are presented as per night.
- **Twin Cottage** has no poster of its own — it uses the Exclusive Cottage rates (couple ৳4,800, single ৳3,500).
- **3-person tent** and the **Premium Cottage** were added (they are in your posters/chats) in addition to your list of ten.
- **Capacities:** Exclusive Cottage = 3 (poster), Premium Cottage = 5 (poster).
- **Bank details** (FAQ → "How do I pay?") are public on the site — remove them from `data.py` if you prefer to share them only on WhatsApp. Branch is written "Bamna" as in the chat.
- **Speedboat ৳750:** the route poster does not say per person or per boat — the site repeats it as written.
- A few FAQ answers are drafted (winter clothing, group safety, "nearby places"). Edit them in `data.py`.
- Facebook link in `config.js` is the page ID found in your chats — please confirm it opens your page.
