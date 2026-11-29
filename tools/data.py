# -*- coding: utf-8 -*-
"""Content for the Kaptai Eco Valley website. Every text exists in Bangla (bn) and English (en).
Edit here, then run:  python3 build.py"""

BN = str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯')
def bnum(s): return str(s).translate(BN)
def fmt(n): return f'{n:,}'
def T(bn, en): return f'<span class="bn" lang="bn">{bn}</span><span class="en" lang="en">{en}</span>'
def money(n): return T('৳' + bnum(fmt(n)), '৳' + fmt(n))
def ico(name, cls='i'): return f'<svg class="{cls}" aria-hidden="true"><use href="#i-{name}"/></svg>'
def copybtn(num): return f'<button class="copy" type="button" data-copy="{num}">{ico("copy")}{T("কপি","Copy")}</button>'

SITE = dict(
    domain='https://www.kaptaiecovalley.com',
    name_bn='কাপ্তাই ইকো ভ্যালি', name_en='Kaptai Eco Valley',
    phone_display='01577-299381', phone_intl='+8801577299381', whatsapp='8801577299381',
    email='hr.kaptaiecovalley@gmail.com',
    address_bn='কাপ্তাই ইকো ভ্যালি, লংগদু, রাঙ্গামাটি', address_en='Kaptai Eco Valley, Langadu, Rangamati',
)

# ------------------------------------------------------------------ stay types
COMMON_INCLUDES = [
    ('utensils', ('৩ বেলার খাবার ও এক বেলার নাস্তা (ফুড চার্ট দেখুন)', '3 meals + 1 evening snack (see the food chart)')),
    ('boat', ('কাট্টলী বাজার থেকে বোটে পিক-আপ ও ড্রপ', 'Boat pick-up & drop from Kattoli Bazar')),
    ('waves', ('লেকে সুইমিং (লাইফ জ্যাকেট ও লাইফ বয়াসহ), গেমস, হ্যামক ও ক্যাম্পফায়ার', 'Lake swimming (life jackets & buoys provided), games, hammocks and campfire')),
]
COMMON_KNOW = [
    ('sun', ('পাহাড়ি এলাকা বলে এখানে গ্রিড বিদ্যুৎ নেই — রিসোর্ট ১০০% সোলারে চলে। বিদ্যুৎ অপচয় না করার অনুরোধ।', 'There is no grid electricity here — the resort runs 100% on solar. Please use power mindfully.')),
    ('clock', ('চেক-ইন সকাল ১১:০০, চেক-আউট পরদিন সকাল ১০:০০।', 'Check-in 11:00 AM, check-out 10:00 AM the next day.')),
    ('check', ('বুকিং নিশ্চিত করতে ৫০% অ্যাডভান্স লাগে; অ্যাডভান্স ফেরতযোগ্য নয়।', 'A 50% advance confirms your booking; the advance is non-refundable.')),
    ('id', ('জাতীয় পরিচয়পত্রের কপি সাথে রাখুন।', 'Please carry a copy of your National ID.')),
    ('boat', ('বোটিং আলাদা: ঘণ্টায় জনপ্রতি ৫০ টাকা (এক বোটে সর্বোচ্চ ৪ জন)।', 'Boating is extra: ৳50 per person per hour (max 4 per boat).')),
]
WIFI = ('স্টারলিংক ওয়াইফাই (রেস্টুরেন্ট জোনে সিগন্যাল বেশি স্ট্রং)', 'Starlink Wi-Fi (strongest in the restaurant zone)')
CHARGE_ROOM = ('রুমের মধ্যে মোবাইল চার্জের ব্যবস্থা', 'Mobile charging inside the room')
COMMON_WASH = ('পর্যাপ্ত কমন ওয়াশরুম ও চেঞ্জিং রুম', 'Plenty of shared washrooms & changing rooms')

TYPES = {
 'tree': dict(
    cat='tree', badge=('ট্রি হাউজ', 'Tree House'), icon='home',
    tagline=('লেক ও পাহাড়ের নির্জনতায় ট্রি হাউজ স্টে', 'A tree-house stay in the stillness of lake and hills'),
    desc=(['লেকের কিনারায় খুঁটির ওপর, গাছের পাশে গড়া কাঠের ঘর। সামনের কাঠের ডেকে বসলেই চোখের সামনে খোলা লেক আর পাহাড়ের সারি।',
           'ঘরের ভেতরে সোলার ফ্যান, মোবাইল চার্জের ব্যবস্থা আর স্টারলিংক ওয়াইফাই আছে। ওয়াশরুম ও চেঞ্জিং রুম কমন।'],
          ["A timber house on stilts at the lake's edge, built beside a tree. Sit on the front deck and the open lake and the line of hills are right in front of you.",
           'Inside you will find solar fans, mobile charging and Starlink Wi-Fi. Washrooms and changing rooms are shared.']),
    cap=('সর্বোচ্চ ৪ জন', 'Up to 4 guests'), attached=False,
    wash=COMMON_WASH, power=('২টি সোলার ফ্যান', '2 solar fans'), wifi=WIFI, charge=CHARGE_ROOM,
    price=dict(amt=2500, unit=('জনপ্রতি', 'per person'), prefix=False),
    rows=[(('১ জন', '1 guest'), 4500, None, False),
          (('২ জন (কাপল প্যাকেজ)', '2 guests (couple package)'), 6000, ('জনপ্রতি ৳৩,০০০', '৳3,000 per person'), True),
          (('৪ জন', '4 guests'), 10000, ('জনপ্রতি ৳২,৫০০', '৳2,500 per person'), False)],
    extra_know=[], extra_inc=[]),
 'cottage': dict(
    cat='cottage', badge=('এক্সক্লুসিভ কটেজ', 'Exclusive Cottage'), icon='home',
    tagline=('পাহাড়, লেক আর নির্জনতায় অনন্য কটেজ স্টে', 'A one-of-a-kind cottage between hills, lake and quiet'),
    desc=(['বাঁশের দেয়াল আর লাল চালের কটেজ, উঁচু মাচায় ছোট্ট বারান্দা — পাহাড়, লেক আর নির্জনতার ঠিক মাঝখানে।',
           'ভেতরে সোলার ফ্যান, মোবাইল চার্জ ও ওয়াইফাই আছে। ওয়াশরুম ও চেঞ্জিং রুম কমন।'],
          ['A bamboo-walled cottage with a red roof and a small balcony on stilts — right between the hills, the lake and the quiet.',
           'Inside: a solar fan, mobile charging and Wi-Fi. Washrooms and changing rooms are shared.']),
    cap=('সর্বোচ্চ ৩ জন', 'Up to 3 guests'), attached=False,
    wash=COMMON_WASH, power=('১টি সোলার ফ্যান', '1 solar fan'), wifi=WIFI, charge=CHARGE_ROOM,
    price=dict(amt=2400, unit=('জনপ্রতি', 'per person'), prefix=False),
    rows=[(('১ জন', '1 guest'), 3500, None, False),
          (('২ জন (কাপল প্যাকেজ)', '2 guests (couple package)'), 4800, ('জনপ্রতি ৳২,৪০০', '৳2,400 per person'), True),
          (('৩ জন', '3 guests'), 6000, ('জনপ্রতি ৳২,০০০', '৳2,000 per person'), False)],
    extra_know=[], extra_inc=[]),
 'twin': dict(
    cat='cottage', badge=('টুইন কটেজ', 'Twin Cottage'), icon='home',
    tagline=('দুজনের জন্য আরামদায়ক, নিরিবিলি কটেজ', 'A cosy, quiet cottage for two'),
    desc=(['কাপল বা দুই বন্ধুর জন্য ছোট্ট কটেজ — লাল চাল, বাঁশের দেয়াল আর লেকের দিকে খোলা দরজা।',
           'ভেতরে সোলার ফ্যান, মোবাইল চার্জ ও ওয়াইফাই আছে। ওয়াশরুম ও চেঞ্জিং রুম কমন।'],
          ['A small cottage for a couple or two friends — red roof, bamboo walls and a door that opens onto the lake.',
           'Inside: a solar fan, mobile charging and Wi-Fi. Washrooms and changing rooms are shared.']),
    cap=('২ জন', '2 guests'), attached=False,
    wash=COMMON_WASH, power=('১টি সোলার ফ্যান', '1 solar fan'), wifi=WIFI, charge=CHARGE_ROOM,
    price=dict(amt=4800, unit=('কাপল প্যাকেজ', 'per couple'), prefix=False),
    rows=[(('২ জন (কাপল প্যাকেজ)', '2 guests (couple package)'), 4800, ('জনপ্রতি ৳২,৪০০', '৳2,400 per person'), True),
          (('১ জন', '1 guest'), 3500, None, False)],
    extra_know=[], extra_inc=[]),
 'premium': dict(
    cat='cottage', badge=('প্রিমিয়াম কটেজ', 'Premium Cottage'), icon='home',
    tagline=('এক্সক্লুসিভ প্রিমিয়াম কটেজ — অ্যাটাস্ট ওয়াশরুমসহ', 'Exclusive premium cottage — with attached washroom'),
    desc=(['কাঁচের বড় তির্যক জানালা আর লেকমুখী কাঠের সান-ডেকসহ কাঠের কটেজ — ঘরে বসেই লেকের নীল জল।',
           'অ্যাটাস্ট ওয়াশরুম আছে — যাঁদের আলাদা ওয়াশরুম জরুরি, তাঁদের জন্য সবচেয়ে সুবিধাজনক। ঘরে দুইটি স্ট্যান্ড ফ্যান, মোবাইল চার্জ ও ওয়াইফাই।'],
          ['A wooden cottage with a large slanted glass window and a lake-facing sun deck — you can watch the blue water from your bed.',
           'It has an attached washroom, so it suits anyone who needs a private bathroom. Two stand fans, mobile charging and Wi-Fi inside.']),
    cap=('সর্বোচ্চ ৫ জন', 'Up to 5 guests'), attached=True,
    wash=('অ্যাটাস্ট ওয়াশরুম আছে', 'Attached washroom'), power=('২টি স্ট্যান্ড ফ্যান', '2 stand fans'), wifi=WIFI, charge=CHARGE_ROOM,
    price=dict(amt=3500, unit=('জনপ্রতি', 'per person'), prefix=False),
    rows=[(('২ জন (কাপল প্যাকেজ)', '2 guests (couple package)'), 7000, ('জনপ্রতি ৳৩,৫০০', '৳3,500 per person'), True),
          (('৩ জন', '3 guests'), 10500, ('জনপ্রতি ৳৩,৫০০', '৳3,500 per person'), False),
          (('৪ জন', '4 guests'), 14000, ('জনপ্রতি ৳৩,৫০০', '৳3,500 per person'), False),
          (('৫ জন', '5 guests'), 17500, ('জনপ্রতি ৳৩,৫০০', '৳3,500 per person'), False)],
    extra_know=[], extra_inc=[]),
 'jumghor': dict(
    cat='jumghor', badge=('জুমঘর', 'Jumghor'), icon='home',
    tagline=('কাপ্তাই লেকের কোলে, পাহাড়ের কোণে সুখের নীড়', 'A happy nest in the lap of Kaptai Lake, in a corner of the hills'),
    desc=(['বাঁশের তৈরি ঐতিহ্যবাহী জুমঘর — উঁচু মাচায় ১৫×১০ ফুটের মূল রুম, সামনে ও পেছনে দুই দিকেই বারান্দা।',
           '৫ থেকে ৮ জনের দলের জন্য আদর্শ। ভেতরে সোলার ফ্যান, মোবাইল চার্জ ও ওয়াইফাই; ওয়াশরুম ও চেঞ্জিং রুম কমন।'],
          ['A traditional bamboo jumghor on stilts — a 15 × 10 ft main room with a veranda at both the front and the back.',
           'Ideal for groups of 5 to 8. Inside: a solar fan, mobile charging and Wi-Fi; washrooms and changing rooms are shared.']),
    cap=('৫ থেকে ৮ জন', '5 to 8 guests'), attached=False,
    wash=COMMON_WASH, power=('সোলার ফ্যান', 'Solar fan'), wifi=WIFI, charge=CHARGE_ROOM,
    price=dict(amt=1700, unit=('জনপ্রতি', 'per person'), prefix=False),
    rows=[(('৫ জন (সর্বনিম্ন)', '5 guests (minimum)'), 8500, ('জনপ্রতি ৳১,৭০০', '৳1,700 per person'), True),
          (('৬ জন', '6 guests'), 10200, ('জনপ্রতি ৳১,৭০০', '৳1,700 per person'), False),
          (('৮ জন (সর্বোচ্চ)', '8 guests (maximum)'), 13600, ('জনপ্রতি ৳১,৭০০', '৳1,700 per person'), False)],
    extra_know=[('users', ('জুমঘরে সর্বনিম্ন বুকিং ৫ জনের, সর্বোচ্চ ৮ জনের। ৫ জনের কম হলেও ৫ জনের মূল্য দিতে হয়।', 'Minimum booking is 5 guests, maximum 8. If you are fewer than 5 you still pay for 5.')),
                ('home', ('১১–১২ জনের দলের জন্য ২টি জুমঘর নিতে হয় (যেমন ১২ জন হলে প্রতিটিতে ৬ জন)।', 'Groups of 11–12 take two jumghors (for example 6 guests in each).'))],
    extra_inc=[]),
 'tent': dict(
    cat='tent', badge=('ক্যাম্পিং', 'Camping'), icon='tent',
    tagline=('এনজয় এ ইউনিক ক্যাম্পিং এক্সপেরিয়েন্স', 'Enjoy a unique camping experience'),
    desc=(['লেকের পাড়ের সবুজ ঘাসে রঙিন টেন্ট, গাছের ছায়ায় হ্যামক আর রাতে ক্যাম্পফায়ারের আলো।',
           'পর্যাপ্ত কমন ওয়াশরুম ও চেঞ্জিং রুম আছে। মোবাইল চার্জ ও ওয়াইফাই রেস্টুরেন্ট এলাকায়।'],
          ['Colourful tents on the green grass beside the lake, hammocks in the shade of the trees and a campfire after dark.',
           'There are plenty of shared washrooms and changing rooms. Mobile charging and Wi-Fi are at the restaurant area.']),
    attached=False, wash=COMMON_WASH, power=None, wifi=WIFI,
    charge=('রেস্টুরেন্টের কমন পয়েন্টে মোবাইল চার্জ', 'Mobile charging at the common point in the restaurant'),
    price=dict(amt=1400, unit=('জনপ্রতি', 'per person'), prefix=False),
    extra_know=[('leaf', ('হ্যামক রিসোর্টের বিভিন্ন জায়গায় সবার জন্য টানানো আছে; আলাদা এক্সট্রা হ্যামক দেওয়া হয় না।', 'Hammocks are set up around the resort for everyone; extra hammocks are not provided.'))],
    extra_inc=[]),
}

def U(slug, typ, name, **kw):
    d = dict(slug=slug, type=typ, name=name); d.update(kw); return d

UNITS = [
 U('tree-house-1', 'tree', ('ট্রি হাউজ ১', 'Tree House 1'),
   photos=['tree-couple', 'tree-deck', 'tree-door', 'tree-room', 'tree-bed', 'tree-stairs']),
 U('tree-house-2', 'tree', ('ট্রি হাউজ ২', 'Tree House 2'),
   photos=['tree-deck', 'tree-couple', 'tree-bed', 'tree-door', 'tree-room', 'tree-stairs']),
 U('premium-cottage', 'premium', ('প্রিমিয়াম কটেজ', 'Premium Cottage'),
   photos=['premium-cabin', 'premium-bed', 'premium-lake', 'premium-deck', 'premium-window']),
 U('exclusive-cottage-gulbahar', 'cottage', ('এক্সক্লুসিভ কটেজ — গুলবাহার', 'Exclusive Cottage — Gulbahar'),
   photos=['cottage-balcony', 'cottage-field', 'cottage-door', 'cottage-bed', 'cottage-fan', 'cottage-roof']),
 U('twin-cottage-room-1', 'twin', ('টুইন কটেজ — রুম ১', 'Twin Cottage — Room 1'),
   photos=['cottage-field', 'cottage-door', 'cottage-bed', 'cottage-roof', 'cottage-balcony', 'cottage-fan']),
 U('twin-cottage-room-2', 'twin', ('টুইন কটেজ — রুম ২', 'Twin Cottage — Room 2'),
   photos=['cottage-roof', 'cottage-bed', 'cottage-field', 'cottage-door', 'cottage-fan', 'cottage-balcony']),
 U('jumghor-1', 'jumghor', ('জুমঘর ১', 'Jumghor 1'),
   photos=['jum-main', 'jum-aerial', 'jum-deck', 'jum-night', 'jum-hill', 'jum-lakeside']),
 U('jumghor-2', 'jumghor', ('জুমঘর ২', 'Jumghor 2'),
   photos=['jum-hill', 'jum-main', 'jum-deck', 'jum-lakeside', 'jum-aerial', 'jum-night']),
 U('jumghor-3', 'jumghor', ('জুমঘর ৩', 'Jumghor 3'),
   photos=['jum-lakeside', 'jum-night', 'jum-main', 'jum-aerial', 'jum-hill', 'jum-deck']),
 U('tent-2-person', 'tent', ('২ জনের টেন্ট', '2 Person Tent'), cap=('সর্বোচ্চ ২ জন', 'Up to 2 guests'),
   rows=[(('২ জন', '2 guests'), 2800, ('জনপ্রতি ৳১,৪০০', '৳1,400 per person'), True)],
   photos=['camp-blue', 'camp-lake', 'camp-hammock', 'camp-colors', 'camp-milkyway', 'camp-night']),
 U('tent-3-person', 'tent', ('৩ জনের টেন্ট', '3 Person Tent'), cap=('সর্বোচ্চ ৩ জন', 'Up to 3 guests'),
   rows=[(('২ জন', '2 guests'), 2800, ('জনপ্রতি ৳১,৪০০', '৳1,400 per person'), False),
         (('৩ জন', '3 guests'), 4200, ('জনপ্রতি ৳১,৪০০', '৳1,400 per person'), True)],
   photos=['camp-colors', 'camp-blue', 'camp-lake', 'camp-hammock', 'camp-milkyway', 'camp-night']),
 U('tent-8-person', 'tent', ('৮ জনের টেন্ট', '8 Person Tent'), cap=('৫ থেকে ৮ জন', '5 to 8 guests'),
   rows=[(('৫ জন', '5 guests'), 7000, ('জনপ্রতি ৳১,৪০০', '৳1,400 per person'), True),
         (('৬ জন', '6 guests'), 8400, ('জনপ্রতি ৳১,৪০০', '৳1,400 per person'), False),
         (('৮ জন', '8 guests'), 11200, ('জনপ্রতি ৳১,৪০০', '৳1,400 per person'), False)],
   photos=['camp-milkyway', 'camp-colors', 'camp-hammock', 'camp-lake', 'camp-blue', 'camp-night']),
]

FILTERS = [('all', ('সব', 'All')), ('tree', ('ট্রি হাউজ', 'Tree House')), ('cottage', ('কটেজ', 'Cottage')), ('jumghor', ('জুমঘর', 'Jumghor')), ('tent', ('টেন্ট', 'Tent'))]

# ------------------------------------------------------------------ posters ("packages")
POSTERS = [  # slug, bn, en, hint_bn, hint_en
 ('tree-house', 'ট্রি হাউজ', 'Tree House', 'ট্রি হাউজ প্যাকেজ কার্ড — ৳২,৫০০ জনপ্রতি', 'Tree House package card — ৳2,500 per person'),
 ('premium-cottage', 'প্রিমিয়াম কটেজ', 'Premium Cottage', 'প্রিমিয়াম কটেজ প্যাকেজ কার্ড — ৳৩,৫০০ জনপ্রতি', 'Premium Cottage package card — ৳3,500 per person'),
 ('exclusive-cottage', 'এক্সক্লুসিভ কটেজ', 'Exclusive Cottage', 'এক্সক্লুসিভ কটেজ প্যাকেজ কার্ড', 'Exclusive Cottage package card'),
 ('jumghor', 'জুমঘর', 'Jumghor', 'জুমঘর প্যাকেজ কার্ড — ৳১,৭০০ জনপ্রতি', 'Jumghor package card — ৳1,700 per person'),
 ('camping', 'ক্যাম্পিং', 'Camping', 'ক্যাম্পিং প্যাকেজ কার্ড — ৳১,৪০০ জনপ্রতি', 'Camping package card — ৳1,400 per person'),
 ('activities', 'অ্যাক্টিভিটি ও ফান', 'Activities & fun', 'আনলিমিটেড অ্যাক্টিভিটি এন্ড ফান', 'Unlimited activities and fun'),
 ('food-chart', 'ফুড চার্ট', 'Food chart', 'প্যাকেজে ইনক্লুডেড ফুড চার্ট', 'Food chart included in every package'),
]

# ------------------------------------------------------------------ experience & meals
EXPERIENCE = [  # photo, icon, bn title, en title, bn text, en text
 ('act-swim', 'waves', 'লেকের পানিতে সুইমিং', 'Swim in the lake', 'লাইফ জ্যাকেট ও লাইফ বয়া দেওয়া হয় — পরে নেমে পড়ুন নীল জলে।', 'Life jackets and life buoys are provided — then dive into the blue water.'),
 ('act-lake-boats', 'boat', 'বোটিং (আলাদা চার্জ)', 'Boating (extra)', 'ঘণ্টায় জনপ্রতি ৫০ টাকা; এক বোটে সর্বোচ্চ ৪ জন।', '৳50 per person per hour; up to 4 people per boat.'),
 ('act-cricket', 'ball', 'ক্রিকেট, ফুটবল ও গেমস', 'Cricket, football & games', 'বিভিন্ন ইনডোর ও আউটডোর গেম ইকুপমেন্ট আছে।', 'A range of indoor and outdoor game equipment is available.'),
 ('camp-hammock', 'leaf', 'হ্যামকে বিশ্রাম ও আড্ডা', 'Hammock rest & adda', 'গাছের ছায়ায় নেট ও মাচাং — বিশ্রাম বা আড্ডার জন্য।', 'Nets and machang in the shade of the trees — for resting or chatting.'),
 ('camp-milkyway', 'flame', 'ক্যাম্পফায়ার', 'Campfire', 'রাতে আগুনের পাশে গান-আড্ডা, মাথার ওপর আকাশভরা তারা।', 'Evenings by the fire, with a sky full of stars above.'),
 ('act-swing', 'waves', 'লেকপাড়ে দোলনা', 'Swings by the lake', 'সূর্যাস্তের আলোয় লেকের ধারে দোলনায় দুলুন।', 'Swing by the water as the sun goes down.'),
]
MEALS = [  # icon, bn title, en title, time bn, time en, menu bn, menu en
 ('utensils', 'দুপুরের খাবার', 'Lunch', 'দুপুর ১:৩০ – ৩:৩০', '1:30 – 3:30 PM', 'ভাত, ভর্তা, সবজি, ডাল ও লেকের মাছ', 'Rice, bhorta, vegetables, dal and lake fish'),
 ('leaf', 'সন্ধ্যার নাস্তা', 'Evening snack', 'সন্ধ্যা ৭:০০ – ৯:০০', '7:00 – 9:00 PM', 'মুড়িমাখা ও চা', 'Muri-makha and tea'),
 ('flame', 'রাতের খাবার', 'Dinner', 'রাত ৯:০০ – ১১:০০', '9:00 – 11:00 PM', 'তাওয়া চিকেন (২ পিস), ২টি পরোটা ও টমেটো সস', 'Tawa chicken (2 pieces), 2 parota and tomato sauce'),
 ('sun', 'সকালের নাস্তা', 'Breakfast', 'সকাল ৯:০০ – ১০:৩০', '9:00 – 10:30 AM', 'খিচুড়ি, ডিম ভাজা ও মরিচ ভর্তা', 'Khichuri, egg fry and chilli bhorta'),
]

# ------------------------------------------------------------------ gallery
GAL_CATS = [('lake', ('লেক ও দৃশ্য', 'Lake & views')), ('stays', ('থাকার জায়গা', 'Stays')), ('activities', ('অ্যাক্টিভিটি', 'Activities')),
            ('camping', ('ক্যাম্পিং', 'Camping')), ('journey', ('যাত্রাপথ', 'The journey'))]
GALLERY = [  # key, cat   (order = order in "All")
 ('camp-milkyway', 'camping'), ('tree-couple', 'stays'), ('act-lake-boats', 'lake'), ('jum-main', 'stays'), ('act-swim', 'activities'),
 ('premium-cabin', 'stays'), ('route-launch', 'journey'), ('camp-colors', 'camping'), ('tree-deck', 'lake'), ('act-swing', 'activities'),
 ('jum-aerial', 'stays'), ('cottage-balcony', 'stays'), ('route-speed', 'journey'), ('premium-lake', 'lake'), ('camp-hammock', 'camping'),
 ('act-cricket', 'activities'), ('jum-deck', 'lake'), ('cottage-field', 'stays'), ('route-bow', 'journey'), ('camp-night', 'camping'),
 ('tree-door', 'lake'), ('act-lifejackets', 'activities'), ('jum-hill', 'stays'), ('route-country', 'lake'), ('camp-blue', 'camping'),
 ('premium-bed', 'stays'), ('act-adda', 'activities'), ('cottage-door', 'lake'), ('jum-lakeside', 'stays'), ('route-yellow', 'journey'),
 ('camp-lake', 'camping'), ('tree-room', 'stays'), ('jum-night', 'camping'), ('tree-stairs', 'stays'), ('cottage-bed', 'stays'),
]
CAPTIONS = {
 'camp-milkyway': ('তারাভরা আকাশের নিচে রঙিন টেন্ট', 'Colourful tents under the Milky Way'),
 'tree-couple': ('লেকের ওপর ট্রি হাউজ', 'Tree house over the lake'),
 'act-lake-boats': ('লেকে কমলা বোট', 'Orange boats on the lake'),
 'jum-main': ('বাঁশের জুমঘর', 'Bamboo jumghor'),
 'act-swim': ('লেকে সুইমিং', 'Swimming in the lake'),
 'premium-cabin': ('প্রিমিয়াম কটেজ', 'Premium cottage'),
 'route-launch': ('কাট্টলীর পথে লঞ্চ', 'Launch on the way to Kattoli'),
 'camp-colors': ('লেকপাড়ে ক্যাম্পিং', 'Camping by the lake'),
 'tree-deck': ('লেকমুখী কাঠের ডেক', 'Lake-facing wooden deck'),
 'act-swing': ('লেকের ধারে দোলনা', 'Swing by the lake'),
 'jum-aerial': ('ওপর থেকে জুমঘর', 'Jumghor from above'),
 'cottage-balcony': ('কটেজের বারান্দা', 'Cottage balcony'),
 'route-speed': ('লেকে স্পিডবোট', 'Speedboats on the lake'),
 'premium-lake': ('জানালায় লেকের নীল জল', 'The lake through the window'),
 'camp-hammock': ('গাছের নিচে হ্যামক', 'Hammocks under the tree'),
 'act-cricket': ('লেকপাড়ে ক্রিকেট', 'Cricket by the lake'),
 'jum-deck': ('বাঁশের ডেক থেকে লেক', 'Lake from the bamboo deck'),
 'cottage-field': ('সবুজ মাঠে কটেজ', 'Cottages in the green field'),
 'route-bow': ('বোটের মাথায় খোলা আকাশ', 'Open sky from the bow'),
 'camp-night': ('রাতের রিসোর্ট', 'The resort at night'),
 'tree-door': ('দরজা খুললেই লেক', 'Open the door, find the lake'),
 'act-lifejackets': ('লাইফ জ্যাকেট ও লাইফ বয়া', 'Life jackets and buoys'),
 'jum-hill': ('পাহাড়ের কোণে জুমঘর', 'Jumghor in the hills'),
 'route-country': ('লেকে দেশি নৌকা', 'A country boat on the lake'),
 'camp-blue': ('নীল টেন্ট', 'Blue tent'),
 'premium-bed': ('প্রিমিয়াম কটেজের ভেতরে', 'Inside the premium cottage'),
 'act-adda': ('হ্যামকে আড্ডা', 'Adda in the hammocks'),
 'cottage-door': ('কটেজের দরজা থেকে লেক', 'Lake from the cottage door'),
 'jum-lakeside': ('লেকপাড়ে জুমঘর', 'Jumghor by the water'),
 'route-yellow': ('হলুদ লঞ্চ', 'The yellow launch'),
 'camp-lake': ('টেন্টের ফাঁকে লেক', 'Lake between the tents'),
 'tree-room': ('ট্রি হাউজের ভেতরে', 'Inside the tree house'),
 'jum-night': ('রাতে জুমঘরের আলো', 'Jumghor glowing at night'),
 'tree-stairs': ('ট্রি হাউজের সিঁড়ি', 'Tree-house stairs'),
 'cottage-bed': ('কটেজের ভেতরে', 'Inside the cottage'),
}

# ------------------------------------------------------------------ FAQ
FAQ_CATS = [('book', ('বুকিং ও পেমেন্ট', 'Booking & payment')), ('stay', ('থাকা ও সুবিধা', 'Stay & facilities')), ('food', ('খাবার', 'Food')),
            ('reach', ('যাতায়াত', 'Getting there')), ('fun', ('অ্যাক্টিভিটি', 'Activities')), ('rules', ('নিয়ম ও নিরাপত্তা', 'Rules & safety'))]

def L(bn, en): return (bn, en)
FAQ = [
 dict(cat='book', id='online-booking', q=L('অনলাইনে বুকিং করা যাবে?', 'Can I book online?'),
  a=L('<p>এখনো না। প্রতিটি বুকিং আমরা ফোন বা হোয়াটসঅ্যাপে নিজেরা নিশ্চিত করি, যাতে আপনার দলের সাইজ, তারিখ আর যাতায়াতের পরিকল্পনা অনুযায়ী ঠিকঠাক জায়গা দেওয়া যায়।</p><p>আমাদের ফোন লাইন সকাল ১০টা থেকে রাত ১০টা পর্যন্ত খোলা। এর বাইরে হোয়াটসঅ্যাপে মেসেজ রেখে দিন — লাইন খুললেই উত্তর দেব।</p>',
      '<p>Not yet. We confirm every booking personally by phone or WhatsApp so we can match the right stay to your group size, dates and travel plan.</p><p>Our phone line is open 10 AM – 10 PM. Outside those hours, leave a WhatsApp message and we will reply as soon as the line opens.</p>')),
 dict(cat='book', id='how-to-book', q=L('বুকিং করার প্রক্রিয়া কী?', 'How does booking work?'),
  a=L('<ul><li>কল বা হোয়াটসঅ্যাপে তারিখ, কতজন ও কোথায় থাকতে চান জানান।</li><li>আমরা অ্যাভেইলেবিলিটি ও মোট খরচ নিশ্চিত করব।</li><li>৫০% অ্যাডভান্স পাঠিয়ে স্ক্রিনশট দিন এবং <a href="#book">বুকিং ফর্ম</a> পূরণ করুন।</li><li>আমরা হোয়াটসঅ্যাপে লিখিত বুকিং কনফার্মেশন পাঠাব।</li></ul>',
      '<ul><li>Call or WhatsApp us with your dates, number of guests and preferred stay.</li><li>We confirm availability and the total cost.</li><li>Send the 50% advance, share the screenshot and fill in the <a href="#book">booking form</a>.</li><li>We send a written booking confirmation on WhatsApp.</li></ul>')),
 dict(cat='book', id='advance', q=L('অ্যাডভান্স কত, আর ফেরত পাওয়া যায়?', 'How much is the advance, and is it refundable?'),
  a=L('<p>বুকিং নিশ্চিত করতে মোট বিলের ৫০% অ্যাডভান্স দিতে হয়। অ্যাডভান্সের টাকা <b>ফেরতযোগ্য নয়</b>। বাকি টাকা রিসোর্টে পৌঁছে পরিশোধ করবেন।</p>',
      '<p>A 50% advance of the total bill confirms your booking. The advance is <b>non-refundable</b>. The balance is paid on arrival at the resort.</p>')),
 dict(cat='book', id='payment', q=L('পেমেন্ট কীভাবে করব?', 'How do I pay?'),
  a=L(f'<ul><li>বিকাশ পার্সোনাল: <b>01577299381</b> {copybtn("01577299381")}</li><li>বিকাশ পার্সোনালের লিমিট শেষ হলে বিকাশ পেমেন্ট: <b>01622154587</b> {copybtn("01622154587")}</li><li>ব্যাংক ট্রান্সফার: অ্যাকাউন্ট নেম <b>KAPTAI ECO VALLEY</b>, অ্যাকাউন্ট নম্বর <b>1146901021223</b> {copybtn("1146901021223")}, পূবালী ব্যাংক লিমিটেড, বামনা শাখা (175040108)</li></ul><p>পাঠানোর পর স্ক্রিনশট আমাদের হোয়াটসঅ্যাপে দিন।</p>',
      f'<ul><li>bKash Personal: <b>01577299381</b> {copybtn("01577299381")}</li><li>If the Personal limit is full, bKash Payment: <b>01622154587</b> {copybtn("01622154587")}</li><li>Bank transfer: account name <b>KAPTAI ECO VALLEY</b>, account no. <b>1146901021223</b> {copybtn("1146901021223")}, Pubali Bank Ltd, Bamna Branch (175040108)</li></ul><p>After paying, send the screenshot to us on WhatsApp.</p>')),
 dict(cat='book', id='offers', q=L('কোনো ডিসকাউন্ট বা স্পেশাল অফার আছে?', 'Do you have any discounts or special offers?'),
  a=L('<p>আমাদের প্যাকেজের মূল্য নির্ধারিত। বর্তমানে আলাদা কোনো স্পেশাল অফার নেই।</p>', '<p>Our package prices are fixed as published. There are no special offers at the moment.</p>')),
 dict(cat='book', id='confirmation', q=L('লিখিত বুকিং কনফার্মেশন পাব?', 'Will I get a written confirmation?'),
  a=L('<p>হ্যাঁ। অ্যাডভান্স ও বুকিং ফর্ম পাওয়ার পর হোয়াটসঅ্যাপে লিখিত “Booking Confirmation” মেসেজ পাঠাই — তাতে অতিথির নাম, থাকার জায়গা, চেক-ইন/চেক-আউট, পেমেন্ট সামারি ও মিল প্ল্যান থাকে।</p>',
      '<p>Yes. Once we receive the advance and the booking form, we send a written “Booking Confirmation” on WhatsApp with the guest name, stay, check-in/check-out, payment summary and meal plan.</p>')),
 dict(cat='book', id='checkin', q=L('চেক-ইন ও চেক-আউট কখন?', 'What are the check-in and check-out times?'),
  a=L('<p>চেক-ইন সকাল ১১:০০টা, চেক-আউট পরদিন সকাল ১০:০০টা।</p>', '<p>Check-in is at 11:00 AM and check-out is at 10:00 AM the next day.</p>')),
 dict(cat='book', id='groups', q=L('বড় গ্রুপ বা স্টুডেন্ট ট্যুর হলে?', 'What about large groups or student tours?'),
  a=L('<p>ডিপার্টমেন্ট ট্যুর, বন্ধুদের দল বা বাইকার গ্রুপ — সবাইকে স্বাগত। দল বড় হলে তারিখ ও সদস্যসংখ্যা আগেভাগে জানান, যাতে জুমঘর বা টেন্ট আগে থেকে রাখা যায়। সদস্য বাড়লে পরেও জানাতে পারবেন।</p><p>প্রতি জুমঘরে সর্বোচ্চ ৮ জন; ১১–১২ জনের জন্য ২টি জুমঘর নিতে হয়।</p>',
      '<p>Department tours, friend circles and biker groups are all welcome. For bigger groups, tell us your dates and head-count early so we can set aside jumghors or tents. If more people join later, let us know.</p><p>Each jumghor takes up to 8 guests; groups of 11–12 need two jumghors.</p>')),
 dict(cat='stay', id='which-stay', q=L('কোন থাকার জায়গা আমার জন্য ভালো?', 'Which stay is right for me?'),
  a=L('<ul><li><b>কাপল / দুজন:</b> টুইন কটেজ, এক্সক্লুসিভ কটেজ বা ট্রি হাউজ।</li><li><b>৩–৫ জন, আলাদা ওয়াশরুম চাইলে:</b> প্রিমিয়াম কটেজ।</li><li><b>৫–৮ জনের বন্ধুদল:</b> জুমঘর।</li><li><b>কম বাজেট বা অ্যাডভেঞ্চার:</b> টেন্ট (২, ৩ বা ৮ জনের)।</li></ul>',
      '<ul><li><b>Couples / two guests:</b> Twin Cottage, Exclusive Cottage or Tree House.</li><li><b>3–5 guests who want a private washroom:</b> Premium Cottage.</li><li><b>Friend groups of 5–8:</b> Jumghor.</li><li><b>Budget or adventure:</b> a tent (2, 3 or 8 person).</li></ul>')),
 dict(cat='stay', id='washroom', q=L('অ্যাটাস্ট ওয়াশরুম আছে?', 'Is there an attached washroom?'),
  a=L('<p>শুধু প্রিমিয়াম কটেজে অ্যাটাস্ট ওয়াশরুম আছে। ট্রি হাউজ, কটেজ, জুমঘর ও টেন্টের জন্য পর্যাপ্ত কমন ওয়াশরুম ও চেঞ্জিং রুম আছে।</p>',
      '<p>Only the Premium Cottage has an attached washroom. Tree houses, cottages, jumghors and tents use the plentiful shared washrooms and changing rooms.</p>')),
 dict(cat='stay', id='electricity', q=L('বিদ্যুৎ, ফ্যান ও মোবাইল চার্জের ব্যবস্থা কেমন?', 'What about electricity, fans and phone charging?'),
  a=L('<p>পাহাড়ি এলাকা বলে এখানে গ্রিড বিদ্যুৎ নেই; পুরো রিসোর্ট ১০০% সোলার পাওয়ারে চলে। ট্রি হাউজে ২টি সোলার ফ্যান, কটেজ ও জুমঘরে সোলার ফ্যান, প্রিমিয়াম কটেজে ২টি স্ট্যান্ড ফ্যান আছে। রুমে মোবাইল চার্জের ব্যবস্থা আছে; টেন্টের জন্য রেস্টুরেন্টের কমন পয়েন্টে।</p><p>বিদ্যুৎ অপচয় না করার অনুরোধ রইল।</p>',
      '<p>There is no grid electricity here — the whole resort runs on 100% solar power. Tree houses have 2 solar fans, cottages and jumghors have a solar fan, and the Premium Cottage has 2 stand fans. Rooms have mobile charging; tent guests charge at the common point in the restaurant.</p><p>Please use power mindfully.</p>')),
 dict(cat='stay', id='wifi', q=L('ওয়াইফাই আছে?', 'Is there Wi-Fi?'),
  a=L('<p>স্টারলিংকের মাধ্যমে ওয়াইফাই সুবিধা আছে। রেস্টুরেন্ট জোনে সিগন্যাল সবচেয়ে ভালো।</p>', '<p>Yes, via Starlink. The signal is strongest in the restaurant zone.</p>')),
 dict(cat='stay', id='jumghor-min', q=L('জুমঘরে সর্বনিম্ন কতজন বুকিং দিতে হয়?', 'What is the minimum booking for a jumghor?'),
  a=L('<p>সর্বনিম্ন ৫ জন, সর্বোচ্চ ৮ জন। ৫ জনের কম হলেও ৫ জনের টাকা দিতে হয়। জনপ্রতি ১,৭০০ টাকা (প্রতি রাত)।</p>',
      '<p>Minimum 5 guests, maximum 8. If you are fewer than 5 you still pay for 5. It is ৳1,700 per person per night.</p>')),
 dict(cat='stay', id='tents', q=L('টেন্ট কত ধরনের?', 'What tent sizes are there?'),
  a=L('<p>২ জনের, ৩ জনের এবং ৮ জনের (৫ থেকে ৮ জন) টেন্ট আছে। জনপ্রতি ১,৪০০ টাকা, খাবারসহ।</p>', '<p>We have 2-person, 3-person and 8-person (5 to 8 guests) tents. ৳1,400 per person, meals included.</p>')),
 dict(cat='stay', id='hammock', q=L('হ্যামক কি যত খুশি নেওয়া যাবে?', 'Can we take as many hammocks as we like?'),
  a=L('<p>রিসোর্টের বিভিন্ন জায়গায় সবার ব্যবহারের জন্য পর্যাপ্ত হ্যামক টানানো আছে। আলাদা এক্সট্রা হ্যামক দেওয়া হয় না।</p>', '<p>Plenty of hammocks are already set up around the resort for everyone to use. Extra hammocks are not provided.</p>')),
 dict(cat='stay', id='winter', q=L('শীতে কি গরম কাপড় লাগবে?', 'Do we need warm clothes in winter?'),
  a=L('<p>নভেম্বর থেকে ফেব্রুয়ারি লেকের ধারে রাত ও ভোর ঠান্ডা থাকে — হালকা জ্যাকেট বা চাদর সাথে রাখা ভালো। যাওয়ার আগে আবহাওয়ার খবর আমাদের জিজ্ঞেস করতে পারেন।</p>',
      '<p>From November to February the nights and early mornings by the lake are cool, so bring a light jacket or shawl. You can ask us about the weather before you travel.</p>')),
 dict(cat='food', id='meals', q=L('খাবার কী কী পাব?', 'What meals do we get?'),
  a=L('<ul><li><b>দুপুর (১:৩০–৩:৩০):</b> ভাত, ভর্তা, সবজি, ডাল ও লেকের মাছ</li><li><b>সন্ধ্যার নাস্তা (৭–৯টা):</b> মুড়িমাখা ও চা</li><li><b>রাত (৯–১১টা):</b> তাওয়া চিকেন (২ পিস), ২টি পরোটা ও টমেটো সস</li><li><b>সকাল (৯–১০:৩০):</b> খিচুড়ি, ডিম ভাজা ও মরিচ ভর্তা</li></ul><p>সব প্যাকেজেই খাবার অন্তর্ভুক্ত।</p>',
      '<ul><li><b>Lunch (1:30–3:30 PM):</b> rice, bhorta, vegetables, dal and lake fish</li><li><b>Evening snack (7–9 PM):</b> muri-makha and tea</li><li><b>Dinner (9–11 PM):</b> tawa chicken (2 pieces), 2 parota and tomato sauce</li><li><b>Breakfast (9–10:30 AM):</b> khichuri, egg fry and chilli bhorta</li></ul><p>Meals are included in every package.</p>')),
 dict(cat='food', id='meals-same', q=L('প্যাকেজ ভেদে কি খাবার আলাদা?', 'Is the food different between packages?'),
  a=L('<p>না, সব প্যাকেজেই একই মিল প্ল্যান।</p>', '<p>No — every package has the same meal plan.</p>')),
 dict(cat='reach', id='how-reach', q=L('কীভাবে আসব?', 'How do I get there?'),
  a=L('<p>ঢাকা বা চট্টগ্রাম থেকে প্রথমে রাঙ্গামাটি। রাঙ্গামাটি রিজার্ভ বাজার থেকে লঞ্চে কাট্টলী বাজার, তারপর আমাদের বোটে রিসোর্ট। ঢাকা থেকে সরাসরি লংগদু (বাটিপাড়া) দিয়েও আসা যায়। বিস্তারিত <a href="#reach">যাতায়াত সেকশনে</a>।</p>',
      '<p>From Dhaka or Chattogram, first reach Rangamati. Take a launch from Rangamati Reserve Bazar to Kattoli Bazar, then our boat to the resort. You can also come straight from Dhaka via Langadu (Batipara). Details are in the <a href="#reach">Getting here section</a>.</p>')),
 dict(cat='reach', id='launch-times', q=L('রাঙ্গামাটি থেকে লঞ্চ কখন ছাড়ে?', 'When do launches leave Rangamati?'),
  a=L('<p>সকাল ৭টা, ১০টা, দুপুর ১২টা ও ২টায়। আমরা ৭টা বা ১০টার লঞ্চ ধরার পরামর্শ দিই। লঞ্চ ভাড়া জনপ্রতি ১৫০–২৫০ টাকা; কাট্টলী বাজার পৌঁছাতে প্রায় ২.৩০–৩ ঘণ্টা লাগে।</p>',
      '<p>At 7 AM, 10 AM, 12 noon and 2 PM. We recommend the 7 AM or 10 AM launch. The fare is ৳150–250 per person and the ride to Kattoli Bazar takes roughly 2.5–3 hours.</p>')),
 dict(cat='reach', id='pickup', q=L('পিক-ড্রপ কি প্যাকেজের মধ্যেই?', 'Is pick-up and drop included?'),
  a=L('<p>হ্যাঁ। কাট্টলী বাজার থেকে রিসোর্ট পর্যন্ত বোটে পিক-আপ ও ড্রপ প্যাকেজের মধ্যেই — আলাদা পেমেন্ট নেই। লঞ্চে উঠে <b>01577-299381</b> নম্বরে জানান, আমরা আগে থেকেই বোট রাখব।</p>',
      '<p>Yes. The boat pick-up and drop between Kattoli Bazar and the resort is part of the package — no separate payment. Once you board the launch, call or message <b>01577-299381</b> and we will have the boat ready.</p>')),
 dict(cat='reach', id='direct', q=L('ঢাকা থেকে সরাসরি আসা যায়?', 'Can I come directly from Dhaka?'),
  a=L('<p>হ্যাঁ। ঢাকা থেকে শান্তি পরিবহনে লংগদু (বাটিপাড়া) এসে নদীপথে রিজার্ভ বোটে প্রায় ৪৫ মিনিটে রিসোর্টে পৌঁছানো যায়। বোট ভাড়া প্রায় ২,০০০–২,৫০০ টাকা।</p>',
      '<p>Yes. Take Shanti Paribahan from Dhaka to Langadu (Batipara), then a reserved boat along the river — about 45 minutes to the resort. The boat fare is roughly ৳2,000–2,500.</p>')),
 dict(cat='reach', id='other-route', q=L('অন্য কোনো রুট ব্যবহার করা যাবে?', 'Can I use a different route?'),
  a=L('<p>রাঙ্গামাটি থেকে আসার সময় রিসোর্টের নির্দেশনার বাইরে কোনো বিকল্প রুট ব্যবহার করবেন না। আমাদের দেওয়া নির্দেশনা মেনে চলুন।</p>',
      '<p>When coming from Rangamati, please do not use any alternative route outside the resort’s directions. Follow the guidance we give you.</p>')),
 dict(cat='fun', id='activities', q=L('কী কী অ্যাক্টিভিটি আছে?', 'What activities are there?'),
  a=L('<ul><li>লেকের পানিতে সুইমিং (লাইফ জ্যাকেট ও লাইফ বয়া)</li><li>ক্রিকেট, ফুটবল ও ইনডোর-আউটডোর গেমস</li><li>বোটিং — ঘণ্টায় জনপ্রতি ৫০ টাকা, এক বোটে সর্বোচ্চ ৪ জন</li><li>হ্যামকে বিশ্রাম বা আড্ডার জন্য নেট ও মাচাং</li><li>ক্যাম্পফায়ার</li></ul>',
      '<ul><li>Lake swimming (life jackets and buoys)</li><li>Cricket, football and indoor/outdoor games</li><li>Boating — ৳50 per person per hour, up to 4 people per boat</li><li>Nets and machang for hammock rest or adda</li><li>Campfire</li></ul>')),
 dict(cat='fun', id='swim', q=L('লেকে সুইমিং কি নিরাপদ?', 'Is swimming in the lake safe?'),
  a=L('<p>লেকের পানিতে সুইমিংয়ের জন্য লাইফ জ্যাকেট ও লাইফ বয়া দেওয়া হয়। অনুগ্রহ করে লাইফ জ্যাকেট পরেই নামুন।</p>', '<p>Life jackets and life buoys are provided for lake swimming. Please always wear a life jacket in the water.</p>')),
 dict(cat='fun', id='nearby', q=L('আশেপাশে আর কী দেখা যায়?', 'What else can we see nearby?'),
  a=L('<p>বোট নিয়ে লেক ঘুরে ওয়াচ টাওয়ার ও লোকাল বাজার দেখে আসতে পারেন।</p>', '<p>You can take a boat around the lake and visit the watch tower and the local bazaar.</p>')),
 dict(cat='rules', id='rules', q=L('রিসোর্টের নিয়মকানুন কী?', 'What are the resort rules?'),
  a=L('<ul><li>জাতীয় পরিচয়পত্রের কপি সাথে রাখুন।</li><li>মাদকদ্রব্য ও যেকোনো অবৈধ কাজ রিসোর্ট কর্তৃপক্ষ সমর্থন করে না।</li><li>রাঙ্গামাটি থেকে আসার সময় রিসোর্টের নির্দেশিত রুটই ব্যবহার করুন।</li><li>বিদ্যুৎ ও সোলার সম্পদ অপচয় করবেন না।</li></ul>',
      '<ul><li>Carry a copy of your National ID.</li><li>Drugs and any illegal activity are not tolerated by the resort.</li><li>Use only the route the resort directs when coming from Rangamati.</li><li>Please do not waste electricity — the resort runs on solar.</li></ul>')),
 dict(cat='rules', id='safety', q=L('স্টুডেন্ট বা বন্ধুদের গ্রুপের জন্য কি নিরাপদ?', 'Is it suitable for student and friends groups?'),
  a=L('<p>দম্পতি, বন্ধুদের দল, স্টুডেন্ট ও বাইকার গ্রুপ আমাদের এখানে আসেন। লেকের অ্যাক্টিভিটির জন্য লাইফ জ্যাকেট আছে, আর আপনারা লঞ্চে উঠে জানালে কাট্টলী বাজার থেকে বোট আমরা আগে থেকেই ঠিক করে রাখি।</p><p>যাত্রা বা নিরাপত্তা নিয়ে আলাদা কিছু জানার থাকলে ফোন বা হোয়াটসঅ্যাপে সরাসরি জিজ্ঞেস করুন।</p>',
      '<p>Couples, friend circles, student groups and biker groups stay with us. Life jackets are available for lake activities, and once you tell us you have boarded the launch we arrange the boat from Kattoli Bazar in advance.</p><p>If you have any specific questions about the journey or safety, ask us directly by phone or WhatsApp.</p>')),
]
