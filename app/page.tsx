import { type Bi } from '@/lib/bilingual';
import { getLocale } from '@/lib/bilingual.server';
import { getPageContent } from '@/lib/db-content';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { Hero } from '@/components/sections/Hero';
import { StaysSection } from '@/components/sections/Stays';
import { PackagesSection } from '@/components/sections/Packages';
import { ExperienceSection } from '@/components/sections/Experience';
import { MealsSection } from '@/components/sections/Meals';
import { GallerySection } from '@/components/sections/Gallery';
import { VideosSection } from '@/components/sections/Videos';
import { GettingHereSection } from '@/components/sections/GettingHere';
import { BookingSection } from '@/components/sections/Booking';
import { FAQSection } from '@/components/sections/FAQ';
import { TeamSection } from '@/components/sections/Team';
import { DocumentsSection } from '@/components/sections/Documents';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const locale = await getLocale();
  const content = await getPageContent();

  return (
    <>
      <Navbar site={content.SITE} />
      <main id="main-content">
        <Hero
          locale={locale}
          hero={content.HERO}
          slides={content.HERO_SLIDES}
          site={content.SITE}
        />
        <StaysSection
          types={content.TYPES}
          units={content.UNITS}
          filters={content.FILTERS as [string, Bi][]}
          head={content.STAY_HEAD}
          locale={locale}
        />
        <PackagesSection
          locale={locale}
          posters={content.POSTERS}
          head={content.PACKAGE_HEAD}
        />
        <ExperienceSection
          locale={locale}
          experiences={content.EXPERIENCE}
          ecoStrip={content.ECO_STRIP}
          head={content.EXP_HEAD}
        />
        <MealsSection
          locale={locale}
          meals={content.MEALS}
          head={content.FOOD_SUB}
        />
        <GallerySection
          locale={locale}
          items={content.GALLERY}
          categories={content.GAL_CATS as [string, Bi][]}
          head={content.GALLERY_HEAD}
        />
        <VideosSection locale={locale} site={content.SITE} />
        <GettingHereSection
          locale={locale}
          reach={content.REACH}
          site={content.SITE}
        />
        <BookingSection
          locale={locale}
          booking={content.BOOKING}
          site={content.SITE}
          stays={content.TYPES}
        />
        <FAQSection
          faqs={content.FAQ}
          categories={content.FAQ_CATS as [string, Bi][]}
          head={content.FAQ_HEAD}
          locale={locale}
        />
        <TeamSection
          teamMembers={content.TEAM_MEMBERS}
          head={content.TEAM_HEAD}
          site={content.SITE}
          locale={locale}
        />
        <DocumentsSection locale={locale} />
      </main>
      <Footer site={content.SITE} cta={content.CTA} />
    </>
  );
}