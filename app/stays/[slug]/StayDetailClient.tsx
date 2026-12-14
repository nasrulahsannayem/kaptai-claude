'use client';

import { useState } from 'react';
import { bi, type Locale } from '@/lib/bilingual';
import { type StayType, type StayUnit, TYPES, UNITS, SITE } from '@/lib/content';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { Lightbox } from '@/components/ui/Lightbox';
import { Reveal } from '@/components/ui/Reveal';
import Link from 'next/link';

interface StayDetailClientProps {
  stayType: StayType;
  typeUnits: StayUnit[];
  allImages: { src: string; alt: string; caption: { bn: string; en: string } }[];
  locale: Locale;
}

export function StayDetailClient({ stayType, typeUnits, allImages, locale }: StayDetailClientProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  return (
    <>
      <Navbar />
      <main id="main-content">
        {/* Stay Hero */}
        <section className="stay-hero" aria-label={t({ bn: 'স্টে হিরো', en: 'Stay hero' })}>
          <img
            src={typeUnits[0]?.photos[0] ? `/img/stays/${typeUnits[0].slug}/01-${typeUnits[0].photos[0]}.jpg` : `/img/hero/01-camp-milkyway.jpg`}
            alt=""
            aria-hidden="true"
          />
          <div className="hero-inner">
            <nav className="crumbs" aria-label={t({ bn: 'ব্রেডক্রাম্ব', en: 'Breadcrumb' })}>
              <Link href="/"><span className="bn" lang="bn">হোম</span><span className="en" lang="en">Home</span></Link>
              <span aria-hidden="true">/</span>
              <Link href="/#stays"><span className="bn" lang="bn">থাকার জায়গা</span><span className="en" lang="en">Stays</span></Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">
                <span className="bn" lang="bn">{stayType.badge.bn}</span>
                <span className="en" lang="en">{stayType.badge.en}</span>
              </span>
            </nav>

            <Reveal>
              <h1 className="font-display">
                <span className="bn" lang="bn">{stayType.badge.bn}</span>
                <span className="en" lang="en">{stayType.badge.en}</span>
              </h1>
            </Reveal>

            <Reveal delay={100}>
              <p className="tagline">
                <span className="bn" lang="bn">{stayType.tagline.bn}</span>
                <span className="en" lang="en">{stayType.tagline.en}</span>
              </p>
            </Reveal>

            <Reveal delay={200}>
              <div className="pill-row">
                <span className="pill">
                  <svg className="i" aria-hidden="true"><use href="#i-users"/></svg>
                  <span className="bn" lang="bn">{stayType.cap.bn}</span>
                  <span className="en" lang="en">{stayType.cap.en}</span>
                </span>
                {stayType.attached && (
                  <span className="pill">
                    <svg className="i" aria-hidden="true"><use href="#i-bath"/></svg>
                    <span className="bn" lang="bn">অ্যাটাস্ট ওয়াশরুম</span>
                    <span className="en" lang="en">Attached washroom</span>
                  </span>
                )}
                {stayType.power && (
                  <span className="pill">
                    <svg className="i" aria-hidden="true"><use href="#i-sun"/></svg>
                    <span className="bn" lang="bn">{stayType.power.bn}</span>
                    <span className="en" lang="en">{stayType.power.en}</span>
                  </span>
                )}
                <span className="pill">
                  <svg className="i" aria-hidden="true"><use href="#i-wifi"/></svg>
                  <span className="bn" lang="bn">স্টারলিংক ওয়াইফাই</span>
                  <span className="en" lang="en">Starlink Wi-Fi</span>
                </span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Stay Layout */}
        <div className="stay-layout">
          {/* Main Content */}
          <div className="stay-main">
            {/* Photo Gallery */}
            <Reveal>
              <div className="g-grid" role="list" aria-label={t({ bn: 'ছবি গ্যালারি', en: 'Photo gallery' })}>
                {typeUnits[0]?.photos.map((photo, i) => (
                  <button
                    key={photo}
                    className={`g ${i === 0 ? 'first' : ''}`}
                    onClick={() => { setLightboxIndex(i); setIsLightboxOpen(true); }}
                    aria-label={t({ bn: `ছবি ${i + 1} দেখুন`, en: `View photo ${i + 1}` })}
                  >
                    <img
                      src={`/img/stays/${typeUnits[0].slug}/${String(i + 1).padStart(2, '0')}-${photo}.jpg`}
                      alt={t({ bn: `${stayType.badge.bn} - ছবি ${i + 1}`, en: `${stayType.badge.en} - Photo ${i + 1}` })}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      width="800"
                      height={i === 0 ? 500 : 400}
                    />
                  </button>
                ))}
                {typeUnits[0] && typeUnits[0].photos.length > 4 && (
                  <button
                    className="g more"
                    onClick={() => { setLightboxIndex(4); setIsLightboxOpen(true); }}
                    aria-label={t({ bn: `আরও ${typeUnits[0].photos.length - 4} ছবি দেখুন`, en: `View ${typeUnits[0].photos.length - 4} more photos` })}
                  >
                    <span className="bn" lang="bn">+{typeUnits[0].photos.length - 4} ছবি</span>
                    <span className="en" lang="en">+{typeUnits[0].photos.length - 4} photos</span>
                  </button>
                )}
              </div>
            </Reveal>

            {/* Description */}
            <Reveal delay={100}>
              <div className="block">
                <h2 className="font-display">
                  <span className="bn" lang="bn">বিবরণ</span>
                  <span className="en" lang="en">Description</span>
                </h2>
                <div className="prose prose-lg max-w-none mt-4">
                  {stayType.desc.map((paragraph, i) => (
                    <p key={i}>
                      <span className="bn" lang="bn">{paragraph.bn}</span>
                      <span className="en" lang="en">{paragraph.en}</span>
                    </p>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Facilities */}
            <Reveal delay={200}>
              <div className="block">
                <h2 className="font-display">
                  <span className="bn" lang="bn">সুবিধাসমূহ</span>
                  <span className="en" lang="en">Facilities</span>
                </h2>
                <div className="facts mt-4">
                  <div className="factbox">
                    <div className="ic"><svg className="i"><use href="#i-users"/></svg></div>
                    <div>
                      <small><span className="bn" lang="bn">সামর্থ্য</span><span className="en" lang="en">Capacity</span></small>
                      <b><span className="bn" lang="bn">{stayType.cap.bn}</span><span className="en" lang="en">{stayType.cap.en}</span></b>
                    </div>
                  </div>
                  <div className="factbox">
                    <div className="ic"><svg className="i"><use href="#i-bath"/></svg></div>
                    <div>
                      <small><span className="bn" lang="bn">ওয়াশরুম</span><span className="en" lang="en">Washroom</span></small>
                      <b><span className="bn" lang="bn">{stayType.wash.bn}</span><span className="en" lang="en">{stayType.wash.en}</span></b>
                    </div>
                  </div>
                  {stayType.power && (
                    <div className="factbox">
                      <div className="ic"><svg className="i"><use href="#i-sun"/></svg></div>
                      <div>
                        <small><span className="bn" lang="bn">বিদ্যুৎ ও পাখা</span><span className="en" lang="en">Power & Fans</span></small>
                        <b><span className="bn" lang="bn">{stayType.power.bn}</span><span className="en" lang="en">{stayType.power.en}</span></b>
                      </div>
                    </div>
                  )}
                  <div className="factbox">
                    <div className="ic"><svg className="i"><use href="#i-wifi"/></svg></div>
                    <div>
                      <small><span className="bn" lang="bn">ইন্টারনেট</span><span className="en" lang="en">Internet</span></small>
                      <b><span className="bn" lang="bn">{stayType.wifi.bn}</span><span className="en" lang="en">{stayType.wifi.en}</span></b>
                    </div>
                  </div>
                  <div className="factbox">
                    <div className="ic"><svg className="i"><use href="#i-phone"/></svg></div>
                    <div>
                      <small><span className="bn" lang="bn">মোবাইল চার্জ</span><span className="en" lang="en">Phone Charging</span></small>
                      <b><span className="bn" lang="bn">{stayType.charge.bn}</span><span className="en" lang="en">{stayType.charge.en}</span></b>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Pricing Table */}
            <Reveal delay={300}>
              <div className="block">
                <h2 className="font-display">
                  <span className="bn" lang="bn">প্যাকেজ ও মূল্য</span>
                  <span className="en" lang="en">Packages & Pricing</span>
                </h2>
                <table className="ptable mt-4" role="table">
                  <thead>
                    <tr>
                      <th>
                        <span className="bn" lang="bn">প্যাকেজ</span>
                        <span className="en" lang="en">Package</span>
                      </th>
                      <th>
                        <span className="bn" lang="bn">মোট</span>
                        <span className="en" lang="en">Total</span>
                      </th>
                      <th>
                        <span className="bn" lang="bn">জনপ্রতি</span>
                        <span className="en" lang="en">Per Person</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {stayType.rows.map((row, i) => (
                      <tr key={i} className={row.rec ? 'hl' : ''}>
                        <td>
                          <span className="bn" lang="bn">{row.label.bn}</span>
                          <span className="en" lang="en">{row.label.en}</span>
                          {row.rec && (
                            <span className="tagp" style={{ marginLeft: '0.5rem', fontSize: '0.75rem' }}>
                              <span className="bn" lang="bn">প্রস্তাবিত</span>
                              <span className="en" lang="en">Recommended</span>
                            </span>
                          )}
                        </td>
                        <td>৳{row.total.toLocaleString()}</td>
                        <td>{row.per ? (
                          <>
                            <span className="bn" lang="bn">{row.per.bn}</span>
                            <span className="en" lang="en">{row.per.en}</span>
                          </>
                        ) : (
                          <span className="bn" lang="bn">—</span>
                        )}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>

            {/* What to Know */}
            {(stayType.extra_know.length > 0 || stayType.extra_inc.length > 0) && (
              <Reveal delay={400}>
                <div className="block">
                  <h2 className="font-display">
                    <span className="bn" lang="bn">জেনে রাখা দরকার</span>
                    <span className="en" lang="en">Good to Know</span>
                  </h2>
                  <ul className="ticks mt-4">
                    {stayType.extra_know.map((item, i) => (
                      <li key={i}>
                        <svg className="i" aria-hidden="true"><use href={`#i-${item.icon}`} /></svg>
                        <span>
                          <span className="bn" lang="bn">{item.text.bn}</span>
                          <span className="en" lang="en">{item.text.en}</span>
                        </span>
                      </li>
                    ))}
                    {stayType.extra_inc.map((item, i) => (
                      <li key={i + stayType.extra_know.length}>
                        <svg className="i" aria-hidden="true"><use href={`#i-${item.icon}`} /></svg>
                        <span>
                          <span className="bn" lang="bn">{item.text.bn}</span>
                          <span className="en" lang="en">{item.text.en}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}

            {/* What's Included */}
            <Reveal delay={500}>
              <div className="block">
                <h2 className="font-display">
                  <span className="bn" lang="bn">প্যাকেজে অন্তর্ভুক্ত</span>
                  <span className="en" lang="en">What's Included</span>
                </h2>
                <ul className="ticks mt-4">
                  {stayType.extra_inc.length > 0 ? stayType.extra_inc : [
                    { icon: 'utensils', text: { bn: '৩ বেলার খাবার ও এক বেলার নাস্তা', en: '3 meals + 1 evening snack' } },
                    { icon: 'boat', text: { bn: 'কাট্টলী বাজার থেকে বোটে পিক-আপ ও ড্রপ', en: 'Boat pick-up & drop from Kattoli Bazar' } },
                    { icon: 'waves', text: { bn: 'লেকে সুইমিং, গেমস, হ্যামক ও ক্যাম্পফায়ার', en: 'Lake swimming, games, hammocks & campfire' } },
                  ].map((item, i) => (
                    <li key={i}>
                      <svg className="i" aria-hidden="true"><use href={`#i-${item.icon}`} /></svg>
                      <span>
                        <span className="bn" lang="bn">{item.text.bn}</span>
                        <span className="en" lang="en">{item.text.en}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          {/* Sidebar - Booking Card */}
          <aside className="stay-aside" aria-label={t({ bn: 'বুকিং কার্ড', en: 'Booking card' })}>
            <Reveal delay={100}>
              <div className="book-card">
                <p className="from">
                  <span className="bn" lang="bn">শুরুর দাম</span>
                  <span className="en" lang="en">Starting from</span>
                </p>
                <div className="amt">
                  ৳{stayType.price.amt.toLocaleString()}
                  <small>
                    <span className="bn" lang="bn">/{stayType.price.unit.bn}</span>
                    <span className="en" lang="en">/{stayType.price.unit.en}</span>
                  </small>
                </div>

                <div className="btns">
                  <a
                    href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t(SITE.wa_default_bn))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-wa btn-block"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20.52 3.48A11.915 11.915 0 0012 0C5.373 0 .001 5.373.001 12c0 2.487.806 4.772 2.187 6.644l-1.643 6.644 6.644-1.643A11.916 11.916 0 0020.52 3.48zM12 20.25c3.297 0 6.112-1.13 8.314-3.026l-6.533-6.533a4.078 4.078 0 00-3.213 1.062l-2.011.692-.706 2.045a4.076 4.076 0 001.09 3.268l6.62 6.557A10.008 10.008 0 0012 20.25z"/>
                    </svg>
                    <span className="bn" lang="bn">হোয়াটসঅ্যাপে বুক করুন</span>
                    <span className="en" lang="en">Book on WhatsApp</span>
                  </a>
                  <a
                    href={`tel:${SITE.phone_intl}`}
                    className="btn btn-primary btn-block"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                    </svg>
                    <span className="bn" lang="bn">এখনই কল করুন</span>
                    <span className="en" lang="en">Call now</span>
                  </a>
                </div>

                <ul role="list" aria-label={t({ bn: 'গুরুত্বপূর্ণ তথ্য', en: 'Important information' })}>
                  <li>
                    <svg className="i" aria-hidden="true"><use href="#i-check"/></svg>
                    <span>
                      <span className="bn" lang="bn">৫০% অ্যাডভান্সে বুকিং নিশ্চিত</span>
                      <span className="en" lang="en">50% advance confirms booking</span>
                    </span>
                  </li>
                  <li>
                    <svg className="i" aria-hidden="true"><use href="#i-clock"/></svg>
                    <span>
                      <span className="bn" lang="bn">চেক-ইন ১১টা, চেক-আউট ১০টা</span>
                      <span className="en" lang="en">Check-in 11 AM, check-out 10 AM</span>
                    </span>
                  </li>
                  <li>
                    <svg className="i" aria-hidden="true"><use href="#i-id"/></svg>
                    <span>
                      <span className="bn" lang="bn">জাতীয় পরিচয়পত্র সাথে রাখুন</span>
                      <span className="en" lang="en">Carry National ID copy</span>
                    </span>
                  </li>
                  <li>
                    <svg className="i" aria-hidden="true"><use href="#i-sun"/></svg>
                    <span>
                      <span className="bn" lang="bn">১০০% সোলার - বিদ্যুৎ অপচয় করবেন না</span>
                      <span className="en" lang="en">100% solar - use power mindfully</span>
                    </span>
                  </li>
                </ul>

                <div className="status status--light">
                  <span className="bn" lang="bn">লাইভ উপলব্ধতা জানতে কল বা হোয়াটসঅ্যাপ করুন</span>
                  <span className="en" lang="en">Call or WhatsApp for live availability</span>
                </div>
              </div>
            </Reveal>
          </aside>
        </div>

        {/* Related Stays */}
        <Reveal delay={600}>
          <section className="related" aria-labelledby="related-heading">
            <div className="container">
              <h2 id="related-heading" className="title font-display center">
                <span className="bn" lang="bn">আরও থাকার অপশন</span>
                <span className="en" lang="en">Other Stay Options</span>
              </h2>
              <div className="stay-grid mt-8">
                {Object.entries(TYPES)
                  .filter(([key]) => key !== stayType.cat)
                  .slice(0, 3)
                  .map(([_, type]) => (
                    <article key={type.cat} className="stay-card reveal">
                      <Link href={`/stays/${type.cat}`} className="block">
                        <div className="ph">
                          <img
                            src={`/img/stays/${type.poster}/01-${type.poster}.jpg`}
                            alt=""
                            loading="lazy"
                            width="400"
                            height="300"
                          />
                          <div className="badge">
                            <span className="bn" lang="bn">{type.badge.bn}</span>
                            <span className="en" lang="en">{type.badge.en}</span>
                          </div>
                          <div className="price-tag">
                            <span className="bn" lang="bn">৳{type.price.amt.toLocaleString()} {type.price.unit.bn}</span>
                            <span className="en" lang="en">৳{type.price.amt.toLocaleString()} {type.price.unit.en}</span>
                          </div>
                        </div>
                        <div className="body">
                          <h3 className="font-display">
                            <span className="bn" lang="bn">{type.badge.bn}</span>
                            <span className="en" lang="en">{type.badge.en}</span>
                          </h3>
                          <p className="tagline">
                            <span className="bn" lang="bn">{type.tagline.bn}</span>
                            <span className="en" lang="en">{type.tagline.en}</span>
                          </p>
                          <p className="go">
                            <span className="bn" lang="bn">বিস্তারিত</span>
                            <span className="en" lang="en">Details</span>
                            <svg className="i" aria-hidden="true"><use href="#i-chevron-right"/></svg>
                          </p>
                        </div>
                      </Link>
                    </article>
                  ))}
              </div>
            </div>
          </section>
        </Reveal>
      </main>
      <Footer />

      {/* Lightbox */}
      <Lightbox
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        images={allImages}
        initialIndex={lightboxIndex}
        locale={locale}
      />
    </>
  );
}