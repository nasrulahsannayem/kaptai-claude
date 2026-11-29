/* ============================================================
   Kaptai Eco Valley — site settings (edit this file, no coding needed)
   ============================================================ */
window.KEV_CONFIG = {

  /* --- Contact -------------------------------------------------- */
  whatsapp: "8801577299381",            // WhatsApp number, country code first, no + or spaces
  phone: "+8801577299381",              // used for the "Call" buttons
  phoneDisplay: "01577-299381",
  email: "hr.kaptaiecovalley@gmail.com",
  facebook: "https://www.facebook.com/profile.php?id=61577294574474",   // Facebook page link
  youtubeChannel: "",                    // e.g. "https://www.youtube.com/@KaptaiEcoValley"  (leave "" to hide)
  bookingForm: "https://forms.gle/ehNhBTfyP1A5JRkB8",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kaptai+Eco+Valley+Langadu+Rangamati",

  /* --- Phone line hours (Bangladesh time). Drives the "open / closed" badge --- */
  hours: { open: 10, close: 22, openBn: "সকাল ১০টা", openEn: "10 AM", closeBn: "রাত ১০টা", closeEn: "10 PM" },

  /* --- Home page hero video ------------------------------------
     Paste any YouTube link (watch / youtu.be / shorts). It plays muted & looping in the background.
     Leave "" to show the photo slideshow instead. */
  heroVideo: "",

  /* --- YouTube reels (vertical videos) --------------------------
     Add as many as you like:
       { url: "https://www.youtube.com/shorts/XXXXXXXXXXX", title_bn: "বাংলা শিরোনাম", title_en: "English title" }  */
  reels: [
    // { url: "", title_bn: "", title_en: "" },
  ],

  /* --- YouTube video gallery (normal videos) -------------------- */
  videos: [
    // { url: "https://www.youtube.com/watch?v=XXXXXXXXXXX", title_bn: "", title_en: "" },
  ],

  /* --- Management team & stakeholders ----------------------------
     Put photos in assets/img/team/ (square photos look best).
       { name_bn: "নাম", name_en: "Name", role_bn: "পদবি", role_en: "Designation", photo: "assets/img/team/name.jpg" }  */
  team: [
    // { name_bn: "", name_en: "", role_bn: "", role_en: "", photo: "" },
  ],

  /* --- Trade license & other documents ---------------------------
     Put scans in assets/img/licenses/ (JPG/PNG opens in a viewer, PDF opens in a new tab).
       { title_bn: "ট্রেড লাইসেন্স", title_en: "Trade License", number: "License No. …", note_bn: "", note_en: "", file: "assets/img/licenses/trade-license.jpg" }  */
  licenses: [
    // { title_bn: "ট্রেড লাইসেন্স", title_en: "Trade License", number: "", note_bn: "", note_en: "", file: "" },
  ]
};
