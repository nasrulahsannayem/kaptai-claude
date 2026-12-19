// Single source of truth for public content, ported from tools/data.py + assets/js/config.js.
// When the Neon DB is seeded, these constants can be replaced by live DB reads in server components.
export interface Bi {
  bn: string;
  en: string;
}

export const bi = (bn: string, en: string): Bi => ({ bn, en });

export const SITE = {
  domain: "https://www.kaptaiecovalley.com",
  name_bn: "কাপ্তাই ইকো ভ্যালি",
  name_en: "Kaptai Eco Valley",
  location_bn: "লংগদু · রাঙ্গামাটি",
  location_en: "Langadu · Rangamati",
  phone_display: "01577-299381",
  phone_intl: "+8801577299381",
  whatsapp: "8801577299381",
  email: "hr.kaptaiecovalley@gmail.com",
  address_bn: "কাপ্তাই ইকো ভ্যালি, লংগদু, রাঙ্গামাটি",
  address_en: "Kaptai Eco Valley, Langadu, Rangamati",
  facebook: "https://www.facebook.com/profile.php?id=61577294574474",
  youtubeChannel: "",
  bookingForm: "https://forms.gle/ehNhBTfyP1A5JRkB8",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kaptai+Eco+Valley+Langadu+Rangamati",
  hours: { open: 10, close: 22 },
  heroVideo: "",
  wa_default_bn: "আসসালামু আলাইকুম, কাপ্তাই ইকো ভ্যালিতে বুকিং ও তথ্য জানতে চাই।",
  wa_default_en: "Hello! I'd like to know about booking at Kaptai Eco Valley.",
} as const;

export const HERO_SLIDES = [
  { src: "01-camp-milkyway.jpg", w: 1290, h: 1160 },
  { src: "02-act-lake-boats.jpg", w: 1290, h: 1160 },
  { src: "03-jum-main.jpg", w: 1580, h: 1240 },
  { src: "04-tree-couple.jpg", w: 1290, h: 1160 },
];

export const HERO = {
  h1: { bn: "লেকের নীল জল, পাহাড়ের নীরবতা — কাপ্তাই ইকো ভ্যালি", en: "Blue lake, quiet hills — Kaptai Eco Valley" },
  sub: bi(
    "রাঙ্গামাটির লংগদুতে কাপ্তাই লেকের তীরে ১০০% সোলারে চলা ইকো রিসোর্ট। ট্রি হাউজ, কটেজ, জুমঘর বা টেন্ট — থাকুন প্রকৃতির ঠিক মাঝখানে।",
    "A 100% solar-powered eco resort on the shore of Kaptai Lake in Langadu, Rangamati. Tree houses, cottages, jumghors or tents — stay right inside nature."
  ),
  facts: [
    { icon: "sun", b: bi("১০০% সোলার", "100% solar"), d: bi("গ্রিড বিদ্যুৎ ছাড়া, প্রকৃতিবান্ধব", "Off-grid and eco-friendly") },
    { icon: "boat", b: bi("বোট পিক-আপ", "Boat pick-up"), d: bi("কাট্টলী বাজার থেকে, প্যাকেজেই", "From Kattoli Bazar, included") },
    { icon: "utensils", b: bi("৩ বেলা খাবার", "3 meals a day"), d: bi("সাথে সন্ধ্যার নাস্তা", "plus an evening snack") },
    { icon: "waves", b: bi("লেক, হ্যামক, ক্যাম্পফায়ার", "Lake, hammocks, campfire"), d: bi("অ্যাক্টিভিটি ও ফান", "activities and fun") },
  ],
};

export const FILTERS: [string, Bi][] = [
  ["all", bi("সব", "All")],
  ["tree", bi("ট্রি হাউজ", "Tree House")],
  ["cottage", bi("কটেজ", "Cottage")],
  ["jumghor", bi("জুমঘর", "Jumghor")],
  ["tent", bi("টেন্ট", "Tent")],
];

export interface StayType {
  cat: string;
  badge: Bi;
  icon: string;
  tagline: Bi;
  desc: [Bi, Bi];
  cap: Bi;
  attached: boolean;
  wash: Bi;
  power: Bi | null;
  wifi: Bi;
  charge: Bi;
  price: { amt: number; unit: Bi; prefix: boolean };
  rows: { label: Bi; total: number; per: Bi | null; rec: boolean }[];
  extra_know: { icon: string; text: Bi }[];
  extra_inc: { icon: string; text: Bi }[];
  poster: string;
}

const WIFI = bi("স্টারলিংক ওয়াইফাই (রেস্টুরেন্ট জোনে সিগন্যাল বেশি স্ট্রং)", "Starlink Wi-Fi (strongest in the restaurant zone)");
const CHARGE_ROOM = bi("রুমের মধ্যে মোবাইল চার্জের ব্যবস্থা", "Mobile charging inside the room");
const COMMON_WASH = bi("পর্যাপ্ত কমন ওয়াশরুম ও চেঞ্জিং রুম", "Plenty of shared washrooms & changing rooms");

export const COMMON_INCLUDES: { icon: string; text: Bi }[] = [
  { icon: "utensils", text: bi("৩ বেলার খাবার ও এক বেলার নাস্তা (ফুড চার্ট দেখুন)", "3 meals + 1 evening snack (see the food chart)") },
  { icon: "boat", text: bi("কাট্টলী বাজার থেকে বোটে পিক-আপ ও ড্রপ", "Boat pick-up & drop from Kattoli Bazar") },
  { icon: "waves", text: bi("লেকে সুইমিং (লাইফ জ্যাকেট ও লাইফ বয়াসহ), গেমস, হ্যামক ও ক্যাম্পফায়ার", "Lake swimming (life jackets & buoys provided), games, hammocks and campfire") },
];

export const COMMON_KNOW: { icon: string; text: Bi }[] = [
  { icon: "sun", text: bi("পাহাড়ি এলাকা বলে এখানে গ্রিড বিদ্যুৎ নেই — রিসোর্ট ১০০% সোলারে চলে। বিদ্যুৎ অপচয় না করার অনুরোধ।", "There is no grid electricity here — the resort runs 100% on solar. Please use power mindfully.") },
  { icon: "clock", text: bi("চেক-ইন সকাল ১১:০০, চেক-আউট পরদিন সকাল ১০:০০।", "Check-in 11:00 AM, check-out 10:00 AM the next day.") },
  { icon: "check", text: bi("বুকিং নিশ্চিত করতে ৫০% অ্যাডভান্স লাগে; অ্যাডভান্স ফেরতযোগ্য নয়।", "A 50% advance confirms your booking; the advance is non-refundable.") },
  { icon: "id", text: bi("জাতীয় পরিচয়পত্রের কপি সাথে রাখুন।", "Please carry a copy of your National ID.") },
  { icon: "boat", text: bi("বোটিং আলাদা: ঘণ্টায় জনপ্রতি ৫০ টাকা (এক বোটে সর্বোচ্চ ৪ জন)।", "Boating is extra: ৳50 per person per hour (max 4 per boat).") },
];

const money = (n: number) => bi("৳" + n.toLocaleString(), "৳" + n.toLocaleString());

export const TYPES: Record<string, StayType> = {
  tree: {
    cat: "tree",
    badge: bi("ট্রি হাউজ", "Tree House"),
    icon: "home",
    tagline: bi("লেক ও পাহাড়ের নির্জনতায় ট্রি হাউজ স্টে", "A tree-house stay in the stillness of lake and hills"),
    desc: [
      bi("লেকের কিনারায় খুঁটির ওপর, গাছের পাশে গড়া কাঠের ঘর। সামনের কাঠের ডেকে বসলেই চোখের সামনে খোলা লেক আর পাহাড়ের সারি।", "A timber house on stilts at the lake's edge, built beside a tree. Sit on the front deck and the open lake and the line of hills are right in front of you."),
      bi("ঘরের ভেতরে সোলার ফ্যান, মোবাইল চার্জের ব্যবস্থা আর স্টারলিংক ওয়াইফাই আছে। ওয়াশরুম ও চেঞ্জিং রুম কমন।", "Inside you will find solar fans, mobile charging and Starlink Wi-Fi. Washrooms and changing rooms are shared."),
    ],
    cap: bi("সর্বোচ্চ ৪ জন", "Up to 4 guests"),
    attached: false,
    wash: COMMON_WASH,
    power: bi("২টি সোলার ফ্যান", "2 solar fans"),
    wifi: WIFI,
    charge: CHARGE_ROOM,
    price: { amt: 2500, unit: bi("জনপ্রতি", "per person"), prefix: false },
    rows: [
      { label: bi("১ জন", "1 guest"), total: 4500, per: null, rec: false },
      { label: bi("২ জন (কাপল প্যাকেজ)", "2 guests (couple package)"), total: 6000, per: bi("জনপ্রতি ৳৩,০০০", "৳3,000 per person"), rec: true },
      { label: bi("৪ জন", "4 guests"), total: 10000, per: bi("জনপ্রতি ৳২,৫০০", "৳2,500 per person"), rec: false },
    ],
    extra_know: [],
    extra_inc: [],
    poster: "tree-house",
  },
  cottage: {
    cat: "cottage",
    badge: bi("এক্সক্লুসিভ কটেজ", "Exclusive Cottage"),
    icon: "home",
    tagline: bi("পাহাড়, লেক আর নির্জনতায় অনন্য কটেজ স্টে", "A one-of-a-kind cottage between hills, lake and quiet"),
    desc: [
      bi("বাঁশের দেয়াল আর লাল চালের কটেজ, উঁচু মাচায় ছোট্ট বারান্দা — পাহাড়, লেক আর নির্জনতার ঠিক মাঝখানে।", "A bamboo-walled cottage with a red roof and a small balcony on stilts — right between the hills, the lake and the quiet."),
      bi("ভেতরে সোলার ফ্যান, মোবাইল চার্জ ও ওয়াইফাই আছে। ওয়াশরুম ও চেঞ্জিং রুম কমন।", "Inside: a solar fan, mobile charging and Wi-Fi. Washrooms and changing rooms are shared."),
    ],
    cap: bi("সর্বোচ্চ ৩ জন", "Up to 3 guests"),
    attached: false,
    wash: COMMON_WASH,
    power: bi("১টি সোলার ফ্যান", "1 solar fan"),
    wifi: WIFI,
    charge: CHARGE_ROOM,
    price: { amt: 2400, unit: bi("জনপ্রতি", "per person"), prefix: false },
    rows: [
      { label: bi("১ জন", "1 guest"), total: 3500, per: null, rec: false },
      { label: bi("২ জন (কাপল প্যাকেজ)", "2 guests (couple package)"), total: 4800, per: bi("জনপ্রতি ৳২,৪০০", "৳2,400 per person"), rec: true },
      { label: bi("৩ জন", "3 guests"), total: 6000, per: bi("জনপ্রতি ৳২,০০০", "৳2,000 per person"), rec: false },
    ],
    extra_know: [],
    extra_inc: [],
    poster: "exclusive-cottage",
  },
  twin: {
    cat: "cottage",
    badge: bi("টুইন কটেজ", "Twin Cottage"),
    icon: "home",
    tagline: bi("দুজনের জন্য আরামদায়ক, নিরিবিলি কটেজ", "A cosy, quiet cottage for two"),
    desc: [
      bi("কাপল বা দুই বন্ধুর জন্য ছোট্ট কটেজ — লাল চাল, বাঁশের দেয়াল আর লেকের দিকে খোলা দরজা।", "A small cottage for a couple or two friends — red roof, bamboo walls and a door that opens onto the lake."),
      bi("ভেতরে সোলার ফ্যান, মোবাইল চার্জ ও ওয়াইফাই আছে। ওয়াশরুম ও চেঞ্জিং রুম কমন।", "Inside: a solar fan, mobile charging and Wi-Fi. Washrooms and changing rooms are shared."),
    ],
    cap: bi("২ জন", "2 guests"),
    attached: false,
    wash: COMMON_WASH,
    power: bi("১টি সোলার ফ্যান", "1 solar fan"),
    wifi: WIFI,
    charge: CHARGE_ROOM,
    price: { amt: 4800, unit: bi("কাপল প্যাকেজ", "per couple"), prefix: false },
    rows: [
      { label: bi("২ জন (কাপল প্যাকেজ)", "2 guests (couple package)"), total: 4800, per: bi("জনপ্রতি ৳২,৪০০", "৳2,400 per person"), rec: true },
      { label: bi("১ জন", "1 guest"), total: 3500, per: null, rec: false },
    ],
    extra_know: [],
    extra_inc: [],
    poster: "exclusive-cottage",
  },
  premium: {
    cat: "cottage",
    badge: bi("প্রিমিয়াম কটেজ", "Premium Cottage"),
    icon: "home",
    tagline: bi("এক্সক্লুসিভ প্রিমিয়াম কটেজ — অ্যাটাস্ট ওয়াশরুমসহ", "Exclusive premium cottage — with attached washroom"),
    desc: [
      bi("কাঁচের বড় তির্যক জানালা আর লেকমুখী কাঠের সান-ডেকসহ কাঠের কটেজ — ঘরে বসেই লেকের নীল জল।", "A wooden cottage with a large slanted glass window and a lake-facing sun deck — you can watch the blue water from your bed."),
      bi("অ্যাটাস্ট ওয়াশরুম আছে — যাঁদের আলাদা ওয়াশরুম জরুরি, তাঁদের জন্য সবচেয়ে সুবিধাজনক। ঘরে দুইটি স্ট্যান্ড ফ্যান, মোবাইল চার্জ ও ওয়াইফাই।", "It has an attached washroom, so it suits anyone who needs a private bathroom. Two stand fans, mobile charging and Wi-Fi inside."),
    ],
    cap: bi("সর্বোচ্চ ৫ জন", "Up to 5 guests"),
    attached: true,
    wash: bi("অ্যাটাস্ট ওয়াশরুম আছে", "Attached washroom"),
    power: bi("২টি স্ট্যান্ড ফ্যান", "2 stand fans"),
    wifi: WIFI,
    charge: CHARGE_ROOM,
    price: { amt: 3500, unit: bi("জনপ্রতি", "per person"), prefix: false },
    rows: [
      { label: bi("২ জন (কাপল প্যাকেজ)", "2 guests (couple package)"), total: 7000, per: bi("জনপ্রতি ৳৩,৫০০", "৳3,500 per person"), rec: true },
      { label: bi("৩ জন", "3 guests"), total: 10500, per: bi("জনপ্রতি ৳৩,৫০০", "৳3,500 per person"), rec: false },
      { label: bi("৪ জন", "4 guests"), total: 14000, per: bi("জনপ্রতি ৳৩,৫০০", "৳3,500 per person"), rec: false },
      { label: bi("৫ জন", "5 guests"), total: 17500, per: bi("জনপ্রতি ৳৩,৫০০", "৳3,500 per person"), rec: false },
    ],
    extra_know: [],
    extra_inc: [],
    poster: "premium-cottage",
  },
  jumghor: {
    cat: "jumghor",
    badge: bi("জুমঘর", "Jumghor"),
    icon: "home",
    tagline: bi("কাপ্তাই লেকের কোলে, পাহাড়ের কোণে সুখের নীড়", "A happy nest in the lap of Kaptai Lake, in a corner of the hills"),
    desc: [
      bi("বাঁশের তৈরি ঐতিহ্যবাহী জুমঘর — উঁচু মাচায় ১৫×১০ ফুটের মূল রুম, সামনে ও পেছনে দুই দিকেই বারান্দা।", "A traditional bamboo jumghor on stilts — a 15 × 10 ft main room with a veranda at both the front and the back."),
      bi("৫ থেকে ৮ জনের দলের জন্য আদর্শ। ভেতরে সোলার ফ্যান, মোবাইল চার্জ ও ওয়াইফাই; ওয়াশরুম ও চেঞ্জিং রুম কমন।", "Ideal for groups of 5 to 8. Inside: a solar fan, mobile charging and Wi-Fi; washrooms and changing rooms are shared."),
    ],
    cap: bi("৫ থেকে ৮ জন", "5 to 8 guests"),
    attached: false,
    wash: COMMON_WASH,
    power: bi("সোলার ফ্যান", "Solar fan"),
    wifi: WIFI,
    charge: CHARGE_ROOM,
    price: { amt: 1700, unit: bi("জনপ্রতি", "per person"), prefix: false },
    rows: [
      { label: bi("৫ জন (সর্বনিম্ন)", "5 guests (minimum)"), total: 8500, per: bi("জনপ্রতি ৳১,৭০০", "৳1,700 per person"), rec: true },
      { label: bi("৬ জন", "6 guests"), total: 10200, per: bi("জনপ্রতি ৳১,৭০০", "৳1,700 per person"), rec: false },
      { label: bi("৮ জন (সর্বোচ্চ)", "8 guests (maximum)"), total: 13600, per: bi("জনপ্রতি ৳১,৭০০", "৳1,700 per person"), rec: false },
    ],
    extra_know: [
      { icon: "users", text: bi("জুমঘরে সর্বনিম্ন বুকিং ৫ জনের, সর্বোচ্চ ৮ জনের। ৫ জনের কম হলেও ৫ জনের মূল্য দিতে হয়।", "Minimum booking is 5 guests, maximum 8. If you are fewer than 5 you still pay for 5.") },
      { icon: "home", text: bi("১১–১২ জনের দলের জন্য ২টি জুমঘর নিতে হয় (যেমন ১২ জন হলে প্রতিটিতে ৬ জন)।", "Groups of 11–12 take two jumghors (for example 6 guests in each).") },
    ],
    extra_inc: [],
    poster: "jumghor",
  },
  tent: {
    cat: "tent",
    badge: bi("ক্যাম্পিং", "Camping"),
    icon: "tent",
    tagline: bi("এনজয় এ ইউনিক ক্যাম্পিং এক্সপেরিয়েন্স", "Enjoy a unique camping experience"),
    desc: [
      bi("লেকের পাড়ের সবুজ ঘাসে রঙিন টেন্ট, গাছের ছায়ায় হ্যামক আর রাতে ক্যাম্পফায়ারের আলো।", "Colourful tents on the green grass beside the lake, hammocks in the shade of the trees and a campfire after dark."),
      bi("পর্যাপ্ত কমন ওয়াশরুম ও চেঞ্জিং রুম আছে। মোবাইল চার্জ ও ওয়াইফাই রেস্টুরেন্ট এলাকায়।", "There are plenty of shared washrooms and changing rooms. Mobile charging and Wi-Fi are at the restaurant area."),
    ],
    cap: bi("৫ থেকে ৮ জন", "5 to 8 guests"),
    attached: false,
    wash: COMMON_WASH,
    power: null,
    wifi: WIFI,
    charge: bi("রেস্টুরেন্টের কমন পয়েন্টে মোবাইল চার্জ", "Mobile charging at the common point in the restaurant"),
    price: { amt: 1400, unit: bi("জনপ্রতি", "per person"), prefix: false },
    rows: [
      { label: bi("২ জন", "2 guests"), total: 2800, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: true },
      { label: bi("৩ জন", "3 guests"), total: 4200, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: false },
      { label: bi("৫ জন", "5 guests"), total: 7000, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: false },
      { label: bi("৬ জন", "6 guests"), total: 8400, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: false },
      { label: bi("৮ জন", "8 guests"), total: 11200, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: false },
    ],
    extra_know: [
      { icon: "leaf", text: bi("হ্যামক রিসোর্টের বিভিন্ন জায়গায় সবার জন্য টানানো আছে; আলাদা এক্সট্রা হ্যামক দেওয়া হয় না।", "Hammocks are set up around the resort for everyone; extra hammocks are not provided.") },
    ],
    extra_inc: [],
    poster: "camping",
  },
};

export interface StayUnit {
  slug: string;
  type: string;
  name: Bi;
  cap?: Bi;
  rows?: { label: Bi; total: number; per: Bi | null; rec: boolean }[];
  photos: string[];
}

export const UNITS: StayUnit[] = [
  { slug: "tree-house-1", type: "tree", name: bi("ট্রি হাউজ ১", "Tree House 1"), photos: ["tree-couple", "tree-deck", "tree-door", "tree-room", "tree-bed", "tree-stairs"] },
  { slug: "tree-house-2", type: "tree", name: bi("ট্রি হাউজ ২", "Tree House 2"), photos: ["tree-deck", "tree-couple", "tree-bed", "tree-door", "tree-room", "tree-stairs"] },
  { slug: "premium-cottage", type: "premium", name: bi("প্রিমিয়াম কটেজ", "Premium Cottage"), photos: ["premium-cabin", "premium-bed", "premium-lake", "premium-deck", "premium-window"] },
  { slug: "exclusive-cottage-gulbahar", type: "cottage", name: bi("এক্সক্লুসিভ কটেজ — গুলবাহার", "Exclusive Cottage — Gulbahar"), photos: ["cottage-balcony", "cottage-field", "cottage-door", "cottage-bed", "cottage-fan", "cottage-roof"] },
  { slug: "twin-cottage-room-1", type: "twin", name: bi("টুইন কটেজ — রুম ১", "Twin Cottage — Room 1"), photos: ["cottage-field", "cottage-door", "cottage-bed", "cottage-roof", "cottage-balcony", "cottage-fan"] },
  { slug: "twin-cottage-room-2", type: "twin", name: bi("টুইন কটেজ — রুম ২", "Twin Cottage — Room 2"), photos: ["cottage-roof", "cottage-bed", "cottage-field", "cottage-door", "cottage-fan", "cottage-balcony"] },
  { slug: "jumghor-1", type: "jumghor", name: bi("জুমঘর ১", "Jumghor 1"), photos: ["jum-main", "jum-aerial", "jum-deck", "jum-night", "jum-hill", "jum-lakeside"] },
  { slug: "jumghor-2", type: "jumghor", name: bi("জুমঘর ২", "Jumghor 2"), photos: ["jum-hill", "jum-main", "jum-deck", "jum-lakeside", "jum-aerial", "jum-night"] },
  { slug: "jumghor-3", type: "jumghor", name: bi("জুমঘর ৩", "Jumghor 3"), photos: ["jum-lakeside", "jum-night", "jum-main", "jum-aerial", "jum-hill", "jum-deck"] },
  { slug: "tent-2-person", type: "tent", name: bi("২ জনের টেন্ট", "2 Person Tent"), cap: bi("সর্বোচ্চ ২ জন", "Up to 2 guests"), rows: [{ label: bi("২ জন", "2 guests"), total: 2800, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: true }], photos: ["camp-blue", "camp-lake", "camp-hammock", "camp-colors", "camp-milkyway", "camp-night"] },
  { slug: "tent-3-person", type: "tent", name: bi("৩ জনের টেন্ট", "3 Person Tent"), cap: bi("সর্বোচ্চ ৩ জন", "Up to 3 guests"), rows: [{ label: bi("২ জন", "2 guests"), total: 2800, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: false }, { label: bi("৩ জন", "3 guests"), total: 4200, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: true }], photos: ["camp-colors", "camp-blue", "camp-lake", "camp-hammock", "camp-milkyway", "camp-night"] },
  { slug: "tent-8-person", type: "tent", name: bi("৮ জনের টেন্ট", "8 Person Tent"), cap: bi("৫ থেকে ৮ জন", "5 to 8 guests"), rows: [{ label: bi("৫ জন", "5 guests"), total: 7000, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: true }, { label: bi("৬ জন", "6 guests"), total: 8400, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: false }, { label: bi("৮ জন", "8 guests"), total: 11200, per: bi("জনপ্রতি ৳১,৪০০", "৳1,400 per person"), rec: false }], photos: ["camp-milkyway", "camp-colors", "camp-hammock", "camp-lake", "camp-blue", "camp-night"] },
];

export function unitPhotoPaths(slug: string, names: string[]) {
  return names.map((n, i) => ({ thumb: `img/stays/${slug}/${String(i + 1).padStart(2, "0")}-${n}.jpg`, full: `img/stays/${slug}/${String(i + 1).padStart(2, "0")}-${n}.jpg` }));
}

export const POSTERS: { slug: string; title: Bi; hint: Bi }[] = [
  { slug: "tree-house", title: bi("ট্রি হাউজ", "Tree House"), hint: bi("ট্রি হাউজ প্যাকেজ কার্ড — ৳২,৫০০ জনপ্রতি", "Tree House package card — ৳2,500 per person") },
  { slug: "premium-cottage", title: bi("প্রিমিয়াম কটেজ", "Premium Cottage"), hint: bi("প্রিমিয়াম কটেজ প্যাকেজ কার্ড — ৳৩,৫০০ জনপ্রতি", "Premium Cottage package card — ৳3,500 per person") },
  { slug: "exclusive-cottage", title: bi("এক্সক্লুসিভ কটেজ", "Exclusive Cottage"), hint: bi("এক্সক্লুসিভ কটেজ প্যাকেজ কার্ড", "Exclusive Cottage package card") },
  { slug: "jumghor", title: bi("জুমঘর", "Jumghor"), hint: bi("জুমঘর প্যাকেজ কার্ড — ৳১,৭০০ জনপ্রতি", "Jumghor package card — ৳1,700 per person") },
  { slug: "camping", title: bi("ক্যাম্পিং", "Camping"), hint: bi("ক্যাম্পিং প্যাকেজ কার্ড — ৳১,৪০০ জনপ্রতি", "Camping package card — ৳1,400 per person") },
  { slug: "activities", title: bi("অ্যাক্টিভিটি ও ফান", "Activities & fun"), hint: bi("আনলিমিটেড অ্যাক্টিভিটি এন্ড ফান", "Unlimited activities and fun") },
  { slug: "food-chart", title: bi("ফুড চার্ট", "Food chart"), hint: bi("প্যাকেজে ইনক্লুডেড ফুড চার্ট", "Food chart included in every package") },
];

export const EXPERIENCE: { photo: string; icon: string; title: Bi; text: Bi }[] = [
  { photo: "act-swim", icon: "waves", title: bi("লেকের পানিতে সুইমিং", "Swim in the lake"), text: bi("লাইফ জ্যাকেট ও লাইফ বয়া দেওয়া হয় — পরে নেমে পড়ুন নীল জলে।", "Life jackets and life buoys are provided — then dive into the blue water.") },
  { photo: "act-lake-boats", icon: "boat", title: bi("বোটিং (আলাদা চার্জ)", "Boating (extra)"), text: bi("ঘণ্টায় জনপ্রতি ৫০ টাকা; এক বোটে সর্বোচ্চ ৪ জন।", "৳50 per person per hour; up to 4 people per boat.") },
  { photo: "act-cricket", icon: "ball", title: bi("ক্রিকেট, ফুটবল ও গেমস", "Cricket, football & games"), text: bi("বিভিন্ন ইনডোর ও আউটডোর গেম ইকুপমেন্ট আছে।", "A range of indoor and outdoor game equipment is available.") },
  { photo: "camp-hammock", icon: "leaf", title: bi("হ্যামকে বিশ্রাম ও আড্ডা", "Hammock rest & adda"), text: bi("গাছের ছায়ায় নেট ও মাচাং — বিশ্রাম বা আড্ডার জন্য।", "Nets and machang in the shade of the trees — for resting or chatting.") },
  { photo: "camp-milkyway", icon: "flame", title: bi("ক্যাম্পফায়ার", "Campfire"), text: bi("রাতে আগুনের পাশে গান-আড্ডা, মাথার ওপর আকাশভরা তারা।", "Evenings by the fire, with a sky full of stars above.") },
  { photo: "act-swing", icon: "waves", title: bi("লেকপাড়ে দোলনা", "Swings by the lake"), text: bi("সূর্যাস্তের আলোয় লেকের ধারে দোলনায় দুলুন।", "Swing by the water as the sun goes down.") },
];

// experience thumbnail: some use the _opt variant
export const EXP_THUMB: Record<string, string> = {
  "act-lake-boats": "img/_opt/experience__act-lake-boats-s.jpg",
  "camp-milkyway": "img/_opt/experience__camp-milkyway-s.jpg",
};

export const ECO_STRIP: { icon: string; text: Bi }[] = [
  { icon: "sun", text: bi("১০০% সোলার পাওয়ার", "100% solar power") },
  { icon: "wifi", text: bi("স্টারলিংক ওয়াইফাই", "Starlink Wi-Fi") },
  { icon: "shield", text: bi("লাইফ জ্যাকেট ও লাইফ বয়া", "Life jackets & buoys") },
  { icon: "boat", text: bi("বোট পিক-আপ/ড্রপ", "Boat pick-up/drop") },
  { icon: "bath", text: bi("পর্যাপ্ত কমন ওয়াশরুম", "Plenty of shared washrooms") },
];

export const MEALS: { icon: string; title: Bi; time: Bi; menu: Bi }[] = [
  { icon: "clock", title: bi("দুপুরের খাবার", "Lunch"), time: bi("দুপুর ১:৩০ – ৩:৩০", "1:30 – 3:30 PM"), menu: bi("ভাত, ভর্তা, সবজি, ডাল ও লেকের মাছ", "Rice, bhorta, vegetables, dal and lake fish") },
  { icon: "clock", title: bi("সন্ধ্যার নাস্তা", "Evening snack"), time: bi("সন্ধ্যা ৭:০০ – ৯:০০", "7:00 – 9:00 PM"), menu: bi("মুড়িমাখা ও চা", "Muri-makha and tea") },
  { icon: "clock", title: bi("রাতের খাবার", "Dinner"), time: bi("রাত ৯:০০ – ১১:০০", "9:00 – 11:00 PM"), menu: bi("তাওয়া চিকেন (২ পিস), ২টি পরোটা ও টমেটো সস", "Tawa chicken (2 pieces), 2 parota and tomato sauce") },
  { icon: "clock", title: bi("সকালের নাস্তা", "Breakfast"), time: bi("সকাল ৯:০০ – ১০:৩০", "9:00 – 10:30 AM"), menu: bi("খিচুড়ি, ডিম ভাজা ও মরিচ ভর্তা", "Khichuri, egg fry and chilli bhorta") },
];

export const GAL_CATS: [string, Bi][] = [
  ["lake", bi("লেক ও দৃশ্য", "Lake & views")],
  ["stays", bi("থাকার জায়গা", "Stays")],
  ["activities", bi("অ্যাক্টিভিটি", "Activities")],
  ["camping", bi("ক্যাম্পিং", "Camping")],
  ["journey", bi("যাত্রাপথ", "The journey")],
];

export interface GalleryItem {
  n: string; // NN number
  key: string;
  cat: string;
  cap: Bi;
  opt?: string; // _opt thumb when available
}

export const GALLERY: GalleryItem[] = [
  { n: "01", key: "camp-milkyway", cat: "camping", cap: bi("তারাভরা আকাশের নিচে রঙিন টেন্ট", "Colourful tents under the Milky Way"), opt: "img/_opt/gallery__camping__01-camp-milkyway-s.jpg" },
  { n: "02", key: "tree-couple", cat: "stays", cap: bi("লেকের ওপর ট্রি হাউজ", "Tree house over the lake"), opt: "img/_opt/gallery__stays__02-tree-couple-s.jpg" },
  { n: "03", key: "act-lake-boats", cat: "lake", cap: bi("লেকে কমলা বোট", "Orange boats on the lake"), opt: "img/_opt/gallery__lake__03-act-lake-boats-s.jpg" },
  { n: "04", key: "jum-main", cat: "stays", cap: bi("বাঁশের জুমঘর", "Bamboo jumghor"), opt: "img/_opt/gallery__stays__04-jum-main-s.jpg" },
  { n: "05", key: "act-swim", cat: "activities", cap: bi("লেকে সুইমিং", "Swimming in the lake") },
  { n: "06", key: "premium-cabin", cat: "stays", cap: bi("প্রিমিয়াম কটেজ", "Premium cottage"), opt: "img/_opt/gallery__stays__06-premium-cabin-s.jpg" },
  { n: "07", key: "route-launch", cat: "journey", cap: bi("কাট্টলীর পথে লঞ্চ", "Launch on the way to Kattoli") },
  { n: "08", key: "camp-colors", cat: "camping", cap: bi("লেকপাড়ে ক্যাম্পিং", "Camping by the lake") },
  { n: "09", key: "tree-deck", cat: "lake", cap: bi("লেকমুখী কাঠের ডেক", "Lake-facing wooden deck") },
  { n: "10", key: "act-swing", cat: "activities", cap: bi("লেকের ধারে দোলনা", "Swing by the lake") },
  { n: "11", key: "jum-aerial", cat: "stays", cap: bi("ওপর থেকে জুমঘর", "Jumghor from above") },
  { n: "12", key: "cottage-balcony", cat: "stays", cap: bi("কটেজের বারান্দা", "Cottage balcony"), opt: "img/_opt/gallery__stays__12-cottage-balcony-s.jpg" },
  { n: "13", key: "route-speed", cat: "journey", cap: bi("লেকে স্পিডবোট", "Speedboats on the lake") },
  { n: "14", key: "premium-lake", cat: "lake", cap: bi("জানালায় লেকের নীল জল", "The lake through the window") },
  { n: "15", key: "camp-hammock", cat: "camping", cap: bi("গাছের নিচে হ্যামক", "Hammocks under the tree") },
  { n: "16", key: "act-cricket", cat: "activities", cap: bi("লেকপাড়ে ক্রিকেট", "Cricket by the lake") },
  { n: "17", key: "jum-deck", cat: "lake", cap: bi("বাঁশের ডেক থেকে লেক", "Lake from the bamboo deck") },
  { n: "18", key: "cottage-field", cat: "stays", cap: bi("সবুজ মাঠে কটেজ", "Cottages in the green field") },
  { n: "19", key: "route-bow", cat: "journey", cap: bi("বোটের মাথায় খোলা আকাশ", "Open sky from the bow") },
  { n: "20", key: "camp-night", cat: "camping", cap: bi("রাতের রিসোর্ট", "The resort at night") },
  { n: "21", key: "tree-door", cat: "lake", cap: bi("দরজা খুললেই লেক", "Open the door, find the lake") },
  { n: "22", key: "act-lifejackets", cat: "activities", cap: bi("লাইফ জ্যাকেট ও লাইফ বয়া", "Life jackets and buoys") },
  { n: "23", key: "jum-hill", cat: "stays", cap: bi("পাহাড়ের কোণে জুমঘর", "Jumghor in the hills") },
  { n: "24", key: "route-country", cat: "lake", cap: bi("লেকে দেশি নৌকা", "A country boat on the lake") },
  { n: "25", key: "camp-blue", cat: "camping", cap: bi("নীল টেন্ট", "Blue tent") },
  { n: "26", key: "premium-bed", cat: "stays", cap: bi("প্রিমিয়াম কটেজের ভেতরে", "Inside the premium cottage") },
  { n: "27", key: "act-adda", cat: "activities", cap: bi("হ্যামকে আড্ডা", "Adda in the hammocks") },
  { n: "28", key: "cottage-door", cat: "lake", cap: bi("কটেজের দরজা থেকে লেক", "Lake from the cottage door") },
  { n: "29", key: "jum-lakeside", cat: "stays", cap: bi("লেকপাড়ে জুমঘর", "Jumghor by the water") },
  { n: "30", key: "route-yellow", cat: "journey", cap: bi("হলুদ লঞ্চ", "The yellow launch") },
  { n: "31", key: "camp-lake", cat: "camping", cap: bi("টেন্টের ফাঁকে লেক", "Lake between the tents") },
  { n: "32", key: "tree-room", cat: "stays", cap: bi("ট্রি হাউজের ভেতরে", "Inside the tree house") },
  { n: "33", key: "jum-night", cat: "camping", cap: bi("রাতে জুমঘরের আলো", "Jumghor glowing at night") },
  { n: "34", key: "tree-stairs", cat: "stays", cap: bi("ট্রি হাউজের সিঁড়ি", "Tree-house stairs") },
  { n: "35", key: "cottage-bed", cat: "stays", cap: bi("কটেজের ভেতরে", "Inside the cottage") },
];

export function gallerySrc(g: GalleryItem) {
  const path = g.opt || `img/gallery/${g.cat}/${g.n}-${g.key}.jpg`;
  return path.startsWith('/') ? path : `/${path}`;
}

export type Experience = (typeof EXPERIENCE)[number];
export type Meal = (typeof MEALS)[number];
export function galleryFull(g: GalleryItem) {
  return `/img/gallery/${g.cat}/${g.n}-${g.key}.jpg`;
}

export const FAQ_CATS: [string, Bi][] = [
  ["book", bi("বুকিং ও পেমেন্ট", "Booking & payment")],
  ["stay", bi("থাকা ও সুবিধা", "Stay & facilities")],
  ["food", bi("খাবার", "Food")],
  ["reach", bi("যাতায়াত", "Getting there")],
  ["fun", bi("অ্যাক্টিভিটি", "Activities")],
  ["rules", bi("নিয়ম ও নিরাপত্তা", "Rules & safety")],
];

export interface Faq {
  cat: string;
  id: string;
  q: Bi;
  a: Bi; // HTML
}

const copybtn = (num: string) => ` <button class="copy" type="button" data-copy="${num}"><svg class="i" aria-hidden="true"><use href="#i-copy"/></svg><span class="bn" lang="bn">কপি</span><span class="en" lang="en">Copy</span></button>`;

export const FAQ: Faq[] = [
  { cat: "book", id: "online-booking", q: bi("অনলাইনে বুকিং করা যাবে?", "Can I book online?"), a: bi("<p>এখনো না। প্রতিটি বুকিং আমরা ফোন বা হোয়াটসঅ্যাপে নিজেরা নিশ্চিত করি, যাতে আপনার দলের সাইজ, তারিখ আর যাতায়াতের পরিকল্পনা অনুযায়ী ঠিকঠাক জায়গা দেওয়া যায়।</p><p>আমাদের ফোন লাইন সকাল ১০টা থেকে রাত ১০টা পর্যন্ত খোলা। এর বাইরে হোয়াটসঅ্যাপে মেসেজ রেখে দিন — লাইন খুললেই উত্তর দেব।</p>", "<p>Not yet. We confirm every booking personally by phone or WhatsApp so we can match the right stay to your group size, dates and travel plan.</p><p>Our phone line is open 10 AM – 10 PM. Outside those hours, leave a WhatsApp message and we will reply as soon as the line opens.</p>") },
  { cat: "book", id: "how-to-book", q: bi("বুকিং করার প্রক্রিয়া কী?", "How does booking work?"), a: bi("<ul><li>কল বা হোয়াটসঅ্যাপে তারিখ, কতজন ও কোথায় থাকতে চান জানান।</li><li>আমরা অ্যাভেইলেবিলিটি ও মোট খরচ নিশ্চিত করব।</li><li>৫০% অ্যাডভান্স পাঠিয়ে স্ক্রিনশট দিন এবং <a href=\"#book\">বুকিং ফর্ম</a> পূরণ করুন।</li><li>আমরা হোয়াটসঅ্যাপে লিখিত বুকিং কনফার্মেশন পাঠাব।</li></ul>", "<ul><li>Call or WhatsApp us with your dates, number of guests and preferred stay.</li><li>We confirm availability and the total cost.</li><li>Send the 50% advance, share the screenshot and fill in the <a href=\"#book\">booking form</a>.</li><li>We send a written booking confirmation on WhatsApp.</li></ul>") },
  { cat: "book", id: "advance", q: bi("অ্যাডভান্স কত, আর ফেরত পাওয়া যায়?", "How much is the advance, and is it refundable?"), a: bi("<p>বুকিং নিশ্চিত করতে মোট বিলের ৫০% অ্যাডভান্স দিতে হয়। অ্যাডভান্সের টাকা <b>ফেরতযোগ্য নয়</b>। বাকি টাকা রিসোর্টে পৌঁছে পরিশোধ করবেন।</p>", "<p>A 50% advance of the total bill confirms your booking. The advance is <b>non-refundable</b>. The balance is paid on arrival at the resort.</p>") },
  { cat: "book", id: "payment", q: bi("পেমেন্ট কীভাবে করব?", "How do I pay?"), a: bi(`<ul><li>বিকাশ পার্সোনাল: <b>01577299381</b>${copybtn("01577299381")}</li><li>বিকাশ পার্সোনালের লিমিট শেষ হলে বিকাশ পেমেন্ট: <b>01622154587</b>${copybtn("01622154587")}</li><li>ব্যাংক ট্রান্সফার: অ্যাকাউন্ট নেম <b>KAPTAI ECO VALLEY</b>, অ্যাকাউন্ট নম্বর <b>1146901021223</b>${copybtn("1146901021223")}, পূবালী ব্যাংক লিমিটেড, বামনা শাখা (175040108)</li></ul><p>পাঠানোর পর স্ক্রিনশট আমাদের হোয়াটসঅ্যাপে দিন।</p>`, `<ul><li>bKash Personal: <b>01577299381</b>${copybtn("01577299381")}</li><li>If the Personal limit is full, bKash Payment: <b>01622154587</b>${copybtn("0162154587")}</li><li>Bank transfer: account name <b>KAPTAI ECO VALLEY</b>, account no. <b>1146901021223</b>${copybtn("1146901021223")}, Pubali Bank Ltd, Bamna Branch (175040108)</li></ul><p>After paying, send the screenshot to us on WhatsApp.</p>`) },
  { cat: "book", id: "offers", q: bi("কোনো ডিসকাউন্ট বা স্পেশাল অফার আছে?", "Do you have any discounts or special offers?"), a: bi("<p>আমাদের প্যাকেজের মূল্য নির্ধারিত। বর্তমানে আলাদা কোনো স্পেশাল অফার নেই।</p>", "<p>Our package prices are fixed as published. There are no special offers at the moment.</p>") },
  { cat: "book", id: "confirmation", q: bi("লিখিত বুকিং কনফার্মেশন পাব?", "Will I get a written confirmation?"), a: bi("<p>হ্যাঁ। অ্যাডভান্স ও বুকিং ফর্ম পাওয়ার পর হোয়াটসঅ্যাপে লিখিত “Booking Confirmation” মেসেজ পাঠাই — তাতে অতিথির নাম, থাকার জায়গা, চেক-ইন/চেক-আউট, পেমেন্ট সামারি ও মিল প্ল্যান থাকে।</p>", "<p>Yes. Once we receive the advance and the booking form, we send a written “Booking Confirmation” on WhatsApp with the guest name, stay, check-in/check-out, payment summary and meal plan.</p>") },
  { cat: "book", id: "checkin", q: bi("চেক-ইন ও চেক-আউট কখন?", "What are the check-in and check-out times?"), a: bi("<p>চেক-ইন সকাল ১১:০০টা, চেক-আউট পরদিন সকাল ১০:০০টা।</p>", "<p>Check-in is at 11:00 AM and check-out is at 10:00 AM the next day.</p>") },
  { cat: "book", id: "groups", q: bi("বড় গ্রুপ বা স্টুডেন্ট ট্যুর হলে?", "What about large groups or student tours?"), a: bi("<p>ডিপার্টমেন্ট ট্যুর, বন্ধুদের দল বা বাইকার গ্রুপ — সবাইকে স্বাগত। দল বড় হলে তারিখ ও সদস্যসংখ্যা আগেভাগে জানান, যাতে জুমঘর বা টেন্ট আগে থেকে রাখা যায়। সদস্য বাড়লে পরেও জানাতে পারবেন।</p><p>প্রতি জুমঘরে সর্বোচ্চ ৮ জন; ১১–১২ জনের জন্য ২টি জুমঘর নিতে হয়।</p>", "<p>Department tours, friend circles and biker groups are all welcome. For bigger groups, tell us your dates and head-count early so we can set aside jumghors or tents. If more people join later, let us know.</p><p>Each jumghor takes up to 8 guests; groups of 11–12 need two jumghors.</p>") },
  { cat: "stay", id: "which-stay", q: bi("কোন থাকার জায়গা আমার জন্য ভালো?", "Which stay is right for me?"), a: bi("<ul><li><b>কাপল / দুজন:</b> টুইন কটেজ, এক্সক্লুসিভ কটেজ বা ট্রি হাউজ।</li><li><b>৩–৫ জন, আলাদা ওয়াশরুম চাইলে:</b> প্রিমিয়াম কটেজ।</li><li><b>৫–৮ জনের বন্ধুদল:</b> জুমঘর।</li><li><b>কম বাজেট বা অ্যাডভেঞ্চার:</b> টেন্ট (২, ৩ বা ৮ জনের)।</li></ul>", "<ul><li><b>Couples / two guests:</b> Twin Cottage, Exclusive Cottage or Tree House.</li><li><b>3–5 guests who want a private washroom:</b> Premium Cottage.</li><li><b>Friend groups of 5–8:</b> Jumghor.</li><li><b>Budget or adventure:</b> a tent (2, 3 or 8 person).</li></ul>") },
  { cat: "stay", id: "washroom", q: bi("অ্যাটাস্ট ওয়াশরুম আছে?", "Is there an attached washroom?"), a: bi("<p>শুধু প্রিমিয়াম কটেজে অ্যাটাস্ট ওয়াশরুম আছে। ট্রি হাউজ, কটেজ, জুমঘর ও টেন্টের জন্য পর্যাপ্ত কমন ওয়াশরুম ও চেঞ্জিং রুম আছে।</p>", "<p>Only the Premium Cottage has an attached washroom. Tree houses, cottages, jumghors and tents use the plentiful shared washrooms and changing rooms.</p>") },
  { cat: "stay", id: "electricity", q: bi("বিদ্যুৎ, ফ্যান ও মোবাইল চার্জের ব্যবস্থা কেমন?", "What about electricity, fans and phone charging?"), a: bi("<p>পাহাড়ি এলাকা বলে এখানে গ্রিড বিদ্যুৎ নেই; পুরো রিসোর্ট ১০০% সোলার পাওয়ারে চলে। ট্রি হাউজে ২টি সোলার ফ্যান, কটেজ ও জুমঘরে সোলার ফ্যান, প্রিমিয়াম কটেজে ২টি স্ট্যান্ড ফ্যান আছে। রুমে মোবাইল চার্জের ব্যবস্থা আছে; টেন্টের জন্য রেস্টুরেন্টের কমন পয়েন্টে।</p><p>বিদ্যুৎ অপচয় না করার অনুরোধ রইল।</p>", "<p>There is no grid electricity here — the whole resort runs on 100% solar power. Tree houses have 2 solar fans, cottages and jumghors have a solar fan, and the Premium Cottage has 2 stand fans. Rooms have mobile charging; tent guests charge at the common point in the restaurant.</p><p>Please use power mindfully.</p>") },
  { cat: "stay", id: "wifi", q: bi("ওয়াইফাই আছে?", "Is there Wi-Fi?"), a: bi("<p>স্টারলিংকের মাধ্যমে ওয়াইফাই সুবিধা আছে। রেস্টুরেন্ট জোনে সিগন্যাল সবচেয়ে ভালো।</p>", "<p>Yes, via Starlink. The signal is strongest in the restaurant zone.</p>") },
  { cat: "stay", id: "jumghor-min", q: bi("জুমঘরে সর্বনিম্ন কতজন বুকিং দিতে হয়?", "What is the minimum booking for a jumghor?"), a: bi("<p>সর্বনিম্ন ৫ জন, সর্বোচ্চ ৮ জন। ৫ জনের কম হলেও ৫ জনের টাকা দিতে হয়। জনপ্রতি ১,৭০০ টাকা (প্রতি রাত)।</p>", "<p>Minimum 5 guests, maximum 8. If you are fewer than 5 you still pay for 5. It is ৳1,700 per person per night.</p>") },
  { cat: "stay", id: "tents", q: bi("টেন্ট কত ধরনের?", "What tent sizes are there?"), a: bi("<p>২ জনের, ৩ জনের এবং ৮ জনের (৫ থেকে ৮ জন) টেন্ট আছে। জনপ্রতি ১,৪০০ টাকা, খাবারসহ।</p>", "<p>We have 2-person, 3-person and 8-person (5 to 8 guests) tents. ৳1,400 per person, meals included.</p>") },
  { cat: "stay", id: "hammock", q: bi("হ্যামক কি যত খুশি নেওয়া যাবে?", "Can we take as many hammocks as we like?"), a: bi("<p>রিসোর্টের বিভিন্ন জায়গায় সবার ব্যবহারের জন্য পর্যাপ্ত হ্যামক টানানো আছে। আলাদা এক্সট্রা হ্যামক দেওয়া হয় না।</p>", "<p>Plenty of hammocks are already set up around the resort for everyone to use. Extra hammocks are not provided.</p>") },
  { cat: "stay", id: "winter", q: bi("শীতে কি গরম কাপড় লাগবে?", "Do we need warm clothes in winter?"), a: bi("<p>নভেম্বর থেকে ফেব্রুয়ারি লেকের ধারে রাত ও ভোর ঠান্ডা থাকে — হালকা জ্যাকেট বা চাদর সাথে রাখা ভালো। যাওয়ার আগে আবহাওয়ার খবর আমাদের জিজ্ঞেস করতে পারেন।</p>", "<p>From November to February the nights and early mornings by the lake are cool, so bring a light jacket or shawl. You can ask us about the weather before you travel.</p>") },
  { cat: "food", id: "meals", q: bi("খাবার কী কী পাব?", "What meals do we get?"), a: bi("<ul><li><b>দুপুর (১:৩০–৩:৩০):</b> ভাত, ভর্তা, সবজি, ডাল ও লেকের মাছ</li><li><b>সন্ধ্যার নাস্তা (৭–৯টা):</b> মুড়িমাখা ও চা</li><li><b>রাত (৯–১১টা):</b> তাওয়া চিকেন (২ পিস), ২টি পরোটা ও টমেটো সস</li><li><b>সকাল (৯–১০:৩০):</b> খিচুড়ি, ডিম ভাজা ও মরিচ ভর্তা</li></ul><p>সব প্যাকেজেই খাবার অন্তর্ভুক্ত।</p>", "<ul><li><b>Lunch (1:30–3:30 PM):</b> rice, bhorta, vegetables, dal and lake fish</li><li><b>Evening snack (7–9 PM):</b> muri-makha and tea</li><li><b>Dinner (9–11 PM):</b> tawa chicken (2 pieces), 2 parota and tomato sauce</li><li><b>Breakfast (9–10:30 AM):</b> khichuri, egg fry and chilli bhorta</li></ul><p>Meals are included in every package.</p>") },
  { cat: "food", id: "meals-same", q: bi("প্যাকেজ ভেদে কি খাবার আলাদা?", "Is the food different between packages?"), a: bi("<p>না, সব প্যাকেজেই একই মিল প্ল্যান।</p>", "<p>No — every package has the same meal plan.</p>") },
  { cat: "reach", id: "how-reach", q: bi("কীভাবে আসব?", "How do I get there?"), a: bi("<p>ঢাকা বা চট্টগ্রাম থেকে প্রথমে রাঙ্গামাটি। রাঙ্গামাটি রিজার্ভ বাজার থেকে লঞ্চে কাট্টলী বাজার, তারপর আমাদের বোটে রিসোর্ট। ঢাকা থেকে সরাসরি লংগদু (বাটিপাড়া) দিয়েও আসা যায়। বিস্তারিত <a href=\"#reach\">যাতায়াত সেকশনে</a>।</p>", "<p>From Dhaka or Chattogram, first reach Rangamati. Take a launch from Rangamati Reserve Bazar to Kattoli Bazar, then our boat to the resort. You can also come straight from Dhaka via Langadu (Batipara). Details are in the <a href=\"#reach\">Getting here section</a>.</p>") },
  { cat: "reach", id: "launch-times", q: bi("রাঙ্গামাটি থেকে লঞ্চ কখন ছাড়ে?", "When do launches leave Rangamati?"), a: bi("<p>সকাল ৭টা, ১০টা, দুপুর ১২টা ও ২টায়। আমরা ৭টা বা ১০টার লঞ্চ ধরার পরামর্শ দিই। লঞ্চ ভাড়া জনপ্রতি ১৫০–২৫০ টাকা; কাট্টলী বাজার পৌঁছাতে প্রায় ২.৩০–৩ ঘণ্টা লাগে।</p>", "<p>At 7 AM, 10 AM, 12 noon and 2 PM. We recommend the 7 AM or 10 AM launch. The fare is ৳150–250 per person and the ride to Kattoli Bazar takes roughly 2.5–3 hours.</p>") },
  { cat: "reach", id: "pickup", q: bi("পিক-ড্রপ কি প্যাকেজের মধ্যেই?", "Is pick-up and drop included?"), a: bi("<p>হ্যাঁ। কাট্টলী বাজার থেকে রিসোর্ট পর্যন্ত বোটে পিক-আপ ও ড্রপ প্যাকেজের মধ্যেই — আলাদা পেমেন্ট নেই। লঞ্চে উঠে <b>01577-299381</b> নম্বরে জানান, আমরা আগে থেকেই বোট রাখব।</p>", "<p>Yes. The boat pick-up and drop between Kattoli Bazar and the resort is part of the package — no separate payment. Once you board the launch, call or message <b>01577-299381</b> and we will have the boat ready.</p>") },
  { cat: "reach", id: "direct", q: bi("ঢাকা থেকে সরাসরি আসা যায়?", "Can I come directly from Dhaka?"), a: bi("<p>হ্যাঁ। ঢাকা থেকে শান্তি পরিবহনে লংগদু (বাটিপাড়া) এসে নদীপথে রিজার্ভ বোটে প্রায় ৪৫ মিনিটে রিসোর্টে পৌঁছানো যায়। বোট ভাড়া প্রায় ২,০০০–২,৫০০ টাকা।</p>", "<p>Yes. Take Shanti Paribahan from Dhaka to Langadu (Batipara), then a reserved boat along the river — about 45 minutes to the resort. The boat fare is roughly ৳2,000–2,500.</p>") },
  { cat: "reach", id: "other-route", q: bi("অন্য কোনো রুট ব্যবহার করা যাবে?", "Can I use a different route?"), a: bi("<p>রাঙ্গামাটি থেকে আসার সময় রিসোর্টের নির্দেশনার বাইরে কোনো বিকল্প রুট ব্যবহার করবেন না। আমাদের দেওয়া নির্দেশনা মেনে চলুন।</p>", "<p>When coming from Rangamati, please do not use any alternative route outside the resort's directions. Follow the guidance we give you.</p>") },
  { cat: "fun", id: "activities", q: bi("কী কী অ্যাক্টিভিটি আছে?", "What activities are there?"), a: bi("<ul><li>লেকের পানিতে সুইমিং (লাইফ জ্যাকেট ও লাইফ বয়া)</li><li>ক্রিকেট, ফুটবল ও ইনডোর-আউটডোর গেমস</li><li>বোটিং — ঘণ্টায় জনপ্রতি ৫০ টাকা, এক বোটে সর্বোচ্চ ৪ জন</li><li>হ্যামকে বিশ্রাম বা আড্ডার জন্য নেট ও মাচাং</li><li>ক্যাম্পফায়ার</li></ul>", "<ul><li>Lake swimming (life jackets and buoys)</li><li>Cricket, football and indoor/outdoor games</li><li>Boating — ৳50 per person per hour, up to 4 people per boat</li><li>Nets and machang for hammock rest or adda</li><li>Campfire</li></ul>") },
  { cat: "fun", id: "swim", q: bi("লেকে সুইমিং কি নিরাপদ?", "Is swimming in the lake safe?"), a: bi("<p>লেকের পানিতে সুইমিংয়ের জন্য লাইফ জ্যাকেট ও লাইফ বয়া দেওয়া হয়। অনুগ্রহ করে লাইফ জ্যাকেট পরেই নামুন।</p>", "<p>Life jackets and life buoys are provided for lake swimming. Please always wear a life jacket in the water.</p>") },
  { cat: "fun", id: "nearby", q: bi("আশেপাশে আর কী দেখা যায়?", "What else can we see nearby?"), a: bi("<p>বোট নিয়ে লেক ঘুরে ওয়াচ টাওয়ার ও লোকাল বাজার দেখে আসতে পারেন।</p>", "<p>You can take a boat around the lake and visit the watch tower and the local bazaar.</p>") },
  { cat: "rules", id: "rules", q: bi("রিসোর্টের নিয়মকানুন কী?", "What are the resort rules?"), a: bi("<ul><li>জাতীয় পরিচয়পত্রের কপি সাথে রাখুন।</li><li>মাদকদ্রব্য ও যেকোনো অবৈধ কাজ রিসোর্ট কর্তৃপক্ষ সমর্থন করে না।</li><li>রাঙ্গামাটি থেকে আসার সময় রিসোর্টের নির্দেশিত রুটই ব্যবহার করুন।</li><li>বিদ্যুৎ ও সোলার সম্পদ অপচয় করবেন না।</li></ul>", "<ul><li>Carry a copy of your National ID.</li><li>Drugs and any illegal activity are not tolerated by the resort.</li><li>Use only the route the resort directs when coming from Rangamati.</li><li>Please do not waste electricity — the resort runs on solar.</li></ul>") },
  { cat: "rules", id: "safety", q: bi("স্টুডেন্ট বা বন্ধুদের গ্রুপের জন্য কি নিরাপদ?", "Is it suitable for student and friends groups?"), a: bi("<p>দম্পতি, বন্ধুদের দল, স্টুডেন্ট ও বাইকার গ্রুপ আমাদের এখানে আসেন। লেকের অ্যাক্টিভিটির জন্য লাইফ জ্যাকেট আছে, আর আপনি লঞ্চে উঠে জানালে কাট্টলী বাজার থেকে বোট আমরা আগে থেকেই ঠিক করে রাখি।</p><p>যাত্রা বা নিরাপত্তা নিয়ে আলাদা কিছু জানার থাকলে ফোন বা হোয়াটসঅ্যাপে সরাসরি জিজ্ঞেস করুন।</p>", "<p>Couples, friend circles, student groups and biker groups stay with us. Life jackets are available for lake activities, and once you tell us you have boarded the launch we arrange the boat from Kattoli Bazar in advance.</p><p>If you have any specific questions about the journey or safety, ask us directly by phone or WhatsApp.</p>") },
];

export const BOOKING = {
  head: { eyebrow: bi("বুকিং", "Booking"), title: bi("ফোন বা হোয়াটসঅ্যাপে বুকিং — সহজ ও ব্যক্তিগত", "Book by phone or WhatsApp — simple and personal"), lead: bi("আমরা প্রতিটি বুকিং নিজে কনফার্ম করি। ফোন লাইন সকাল ১০টা থেকে রাত ১০টা খোলা — বাকি সময়ে এখানে সব তথ্য পড়ুন, আর হোয়াটসঅ্যাপে মেসেজ রাখুন।", "We confirm every booking personally. The phone line is open 10 AM – 10 PM; at other times, read everything here and leave us a WhatsApp message.") },
  steps: [
    { t: bi("কল বা হোয়াটসঅ্যাপ করুন", "Call or WhatsApp us"), d: bi("তারিখ, কতজন এবং কোন থাকার জায়গা চান — জানান।", "Tell us your dates, number of guests and the stay you prefer.") },
    { t: bi("আমরা তারিখ ও মোট খরচ নিশ্চিত করব", "We confirm availability and the total"), d: bi("আপনার দলের সাইজ অনুযায়ী ঠিকঠাক জায়গা ও মূল্য জানাব।", "We match the right stay and price to your group.") },
    { t: bi("৫০% অ্যাডভান্স পাঠান", "Send the 50% advance"), d: bi("বিকাশ বা ব্যাংক ট্রান্সফার — বিস্তারিত নিচের প্রশ্নোত্তরে। স্ক্রিনশট আমাদের হোয়াটসঅ্যাপে দিন।", "bKash or bank transfer — details in the FAQ below. Send us the screenshot on WhatsApp.") },
    { t: bi("বুকিং ফর্ম পূরণ করুন", "Fill in the booking form"), d: bi("নাম, মোবাইল ও সদস্যসংখ্যা — তারপর আমরা লিখিত কনফার্মেশন পাঠাব।", "Name, mobile and head-count — then we send a written confirmation.") },
  ],
  rules: [
    { icon: "check", t: bi("৫০% অ্যাডভান্সে বুকিং নিশ্চিত; অ্যাডভান্স ফেরতযোগ্য নয়; বাকি টাকা রিসোর্টে পৌঁছে।", "50% advance confirms the booking; it is non-refundable; the balance is paid on arrival.") },
    { icon: "clock", t: bi("চেক-ইন সকাল ১১:০০, চেক-আউট পরদিন সকাল ১০:০০।", "Check-in 11:00 AM, check-out 10:00 AM the next day.") },
    { icon: "id", t: bi("জাতীয় পরিচয়পত্রের কপি সাথে রাখুন।", "Please carry a copy of your National ID.") },
    { icon: "sun", t: bi("রিসোর্ট ১০০% সোলারে চলে — বিদ্যুৎ অপচয় করবেন না।", "The resort runs on 100% solar — please use power mindfully.") },
  ],
  contact: {
    title: bi("কল বা হোয়াটসঅ্যাপ", "Call or WhatsApp"),
    hours: [
      { dt: bi("ফোন লাইন", "Phone line"), dd: bi("সকাল ১০টা – রাত ১০টা", "10 AM – 10 PM") },
      { dt: bi("হোয়াটসঅ্যাপ", "WhatsApp"), dd: bi("যেকোনো সময় মেসেজ রাখুন", "Leave a message any time") },
      { dt: bi("চেক-ইন / আউট", "Check-in / out"), dd: bi("সকাল ১১টা / ১০টা", "11 AM / 10 AM") },
    ],
  },
};

export const REACH = {
  head: { eyebrow: bi("যাতায়াত", "Getting here"), title: bi("কীভাবে আসবেন?", "How to get here"), lead: bi("ঢাকা বা চট্টগ্রাম থেকে রাঙ্গামাটি হয়ে লঞ্চে কাট্টলী বাজার, সেখান থেকে আমাদের বোটে রিসোর্ট। ম্যাপে ক্লিক করে বড় করে দেখুন।", "From Dhaka or Chattogram go to Rangamati, take the launch to Kattoli Bazar, then our boat to the resort. Tap the map to enlarge it.") },
  route1: {
    title: bi("রুট ১ — রাঙ্গামাটি হয়ে", "Route 1 — via Rangamati"),
    tag: bi("সবচেয়ে পরিচিত", "Most common"),
    icon: "boat",
    steps: [
      { t: bi("রাঙ্গামাটি পৌঁছান", "Reach Rangamati"), d: bi("ঢাকা অথবা চট্টগ্রাম থেকে প্রথমে রাঙ্গামাটি আসতে হবে।", "From Dhaka or Chattogram, first travel to Rangamati.") },
      {
        t: bi("রিজার্ভ বাজার থেকে লঞ্চে কাট্টলী বাজার", "Launch from Reserve Bazar to Kattoli Bazar"),
        d: bi("জনপ্রতি ১৫০–২৫০ টাকা। শুভলং চেকপোস্ট থেকে আরও প্রায় ১.৫ ঘণ্টা; পুরো যাত্রা ২.৩০–৩ ঘণ্টা — দুই ধারে পাহাড় আর ঝরনা দেখতে দেখতে।", "৳150–250 per person. About 1.5 more hours after the Shuvalong checkpost; the whole ride takes 2.5–3 hours, with hills and waterfalls on both sides."),
        launches: [
          { t: bi("সকাল ৭টা", "7 AM"), rec: true },
          { t: bi("সকাল ১০টা", "10 AM"), rec: true },
          { t: bi("দুপুর ১২টা", "12 noon"), rec: false },
          { t: bi("দুপুর ২টা", "2 PM"), rec: false },
        ],
        extra: bi("আমরা সকাল ৭টা বা ১০টার লঞ্চ ধরার পরামর্শ দিই। লোকাল স্পিডবোট সার্ভিসও আছে: ৭৫০ টাকা (প্রায় ৪৫ মিনিট)।", "We suggest the 7 AM or 10 AM launch. A local speedboat service is also available: ৳750 (about 45 minutes)."),
      },
      { t: bi("লঞ্চে উঠে আমাদের জানান", "Tell us once you board"), d: bi("ফোন বা হোয়াটসঅ্যাপে জানালে কাট্টলী বাজারে আপনাদের জন্য আগে থেকেই বোট রাখব।", "Call or message us and we will have the boat ready for you at Kattoli Bazar.") },
      { t: bi("কাট্টলী বাজার থেকে রিসোর্ট", "Kattoli Bazar to the resort"), d: bi("আমাদের বোটে ২০–২৫ মিনিট। পিক-আপ ও ড্রপ প্যাকেজের মধ্যেই।", "About 20–25 minutes on our boat. Pick-up and drop are part of the package.") },
    ],
  },
  route2: {
    title: bi("রুট ২ — ঢাকা থেকে সরাসরি", "Route 2 — straight from Dhaka"),
    icon: "bus",
    steps: [
      { t: bi("ঢাকা থেকে লংগদু (বাটিপাড়া)", "Dhaka to Langadu (Batipara)"), d: bi("শান্তি পরিবহনে সরাসরি।", "Direct by Shanti Paribahan.") },
      { t: bi("নদীপথে রিজার্ভ বোটে রিসোর্ট", "Reserved boat to the resort"), d: bi("প্রায় ৪৫ মিনিটের পথ। বোট ভাড়া ২,০০০–২,৫০০ টাকা।", "About 45 minutes. Boat fare is roughly ৳2,000–2,500.") },
    ],
  },
  callout: bi("রাঙ্গামাটি থেকে আসার সময় রিসোর্টের নির্দেশনার বাইরে বিকল্প রুট ব্যবহার করবেন না। যাত্রার আগে বা যাত্রাপথে কিছু জানার থাকলে কল করুন: ", "When coming from Rangamati, please do not use any route other than the one we direct you to. If you need anything before or during the journey, call: "),
};

export const CTA = bi("কোনো প্রশ্ন আছে? আমরা সাহায্য করতে প্রস্তুত।", "Any questions? We are happy to help.");

export const FAQ_HEAD = { eyebrow: bi("প্রশ্নোত্তর", "FAQ"), title: bi("সচরাচর জিজ্ঞাসা", "Frequently asked questions"), lead: bi("ফোন লাইন বন্ধ থাকলেও এখানেই উত্তর খুঁজে নিন।", "Find your answer here, even when the phone line is closed.") };

export const TEAM_HEAD = { eyebrow: bi("আমাদের টিম", "Our team"), title: bi("ম্যানেজমেন্ট টিম ও স্টেকহোল্ডার", "Management team & stakeholders"), lead: bi("যাঁদের হাত ধরে কাপ্তাই ইকো ভ্যালি।", "The people behind Kaptai Eco Valley.") };

export const DOCS_HEAD = { eyebrow: bi("ডকুমেন্ট", "Documents"), title: bi("ট্রেড লাইসেন্স ও অন্যান্য ডকুমেন্ট", "Trade license & other documents"), lead: bi("আমাদের অফিসিয়াল ডকুমেন্ট — ক্লিক করে দেখুন।", "Our official documents — tap to view.") };

export const STAY_HEAD = { eyebrow: bi("থাকার জায়গা", "Where you will stay"), title: bi("প্রকৃতির মাঝে আপনার ঠিকানা বেছে নিন", "Choose your spot in nature"), lead: bi("ট্রি হাউজ, কটেজ, জুমঘর অথবা টেন্ট — যেকোনো কার্ডে ক্লিক করলে ছবি, সুবিধা ও মূল্যসহ আলাদা পেজ খুলবে।", "Tree houses, cottages, jumghors or tents — open any card for its own page with photos, facilities and prices.") };

export const PACKAGE_HEAD = { eyebrow: bi("প্যাকেজ", "Packages"), title: bi("আমাদের প্যাকেজ কার্ড", "Our package cards"), lead: bi("প্যাকেজ কার্ডগুলো যেমন আছে তেমনই দেখুন। যেকোনো কার্ডে ক্লিক করলে বড় করে খুলবে — জুম করে সব লেখা পরিষ্কার পড়তে পারবেন।", "See the cards exactly as we publish them. Tap a card to open it full-screen, then zoom in to read every detail.") };

export const EXP_HEAD = { eyebrow: bi("রিসোর্টে", "On the property"), title: bi("প্যাকেজেই আনলিমিটেড অ্যাক্টিভিটি ও ফান", "Unlimited activities and fun, included"), lead: bi("লেক, পাহাড় আর খোলা আকাশের নিচে সময় কাটানোর জন্য যা যা দরকার — সব এক জায়গায়।", "Everything you need to spend your time under open skies, between lake and hills.") };

export const FOOD_SUB = { h: bi("খাবার — প্রতিটি প্যাকেজে অন্তর্ভুক্ত", "Food — included in every package"), lead: bi("সব প্যাকেজে একই মিল প্ল্যান। আসার দিন দুপুরের খাবার দিয়ে শুরু।", "The same meal plan in every package, starting with lunch on the day you arrive.") };

export const GALLERY_HEAD = { eyebrow: bi("গ্যালারি", "Gallery"), title: bi("ছবিতে কাপ্তাই ইকো ভ্যালি", "Kaptai Eco Valley in pictures"), lead: bi("লেক, পাহাড়, থাকার জায়গা আর আড্ডার মুহূর্ত — যেকোনো ছবিতে ক্লিক করে বড় করে দেখুন।", "Lake, hills, stays and moments of adda — tap any photo to see it larger.") };

export const NAV = [
  { href: "#stays", bi: bi("থাকা", "Stays") },
  { href: "#packages", bi: bi("প্যাকেজ", "Packages") },
  { href: "#gallery", bi: bi("গ্যালারি", "Gallery") },
  { href: "#videos", bi: bi("ভিডিও", "Videos") },
  { href: "#reach", bi: bi("যাতায়াত", "Getting here") },
  { href: "#faq", bi: bi("প্রশ্নোত্তর", "FAQ") },
];

export const DRAWER = [
  { href: "#stays", bi: bi("থাকার জায়গা", "Stays") },
  { href: "#packages", bi: bi("প্যাকেজ", "Packages") },
  { href: "#experience", bi: bi("অ্যাক্টিভিটি ও খাবার", "Activities & food") },
  { href: "#gallery", bi: bi("গ্যালারি", "Gallery") },
  { href: "#reels", bi: bi("রিলস", "Reels") },
  { href: "#videos", bi: bi("ভিডিও", "Videos") },
  { href: "#reach", bi: bi("যাতায়াত", "Getting here") },
  { href: "#book", bi: bi("বুকিং", "Booking") },
  { href: "#faq", bi: bi("প্রশ্নোত্তর", "FAQ") },
  { href: "#team", bi: bi("আমাদের টিম", "Our team") },
  { href: "#docs", bi: bi("ডকুমেন্ট", "Documents") },
];

export const FOOTER_EXPLORE = [
  { href: "#stays", bi: bi("থাকার জায়গা", "Stays") },
  { href: "#packages", bi: bi("প্যাকেজ", "Packages") },
  { href: "#experience", bi: bi("অ্যাক্টিভিটি ও খাবার", "Activities & food") },
  { href: "#gallery", bi: bi("গ্যালারি", "Gallery") },
  { href: "#reels", bi: bi("রিলস", "Reels") },
  { href: "#videos", bi: bi("ভিডিও", "Videos") },
  { href: "#reach", bi: bi("যাতায়াত", "Getting here") },
  { href: "#book", bi: bi("বুকিং", "Booking") },
  { href: "#faq", bi: bi("প্রশ্নোত্তর", "FAQ") },
  { href: "#team", bi: bi("আমাদের টিম", "Our team") },
  { href: "#docs", bi: bi("ডকুমেন্ট", "Documents") },
];

// money helper used by components
export { money as moneyBi };