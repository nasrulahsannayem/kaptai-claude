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

export default async function HomePage() {
  const locale = await getLocale();
  const content = await getPageContent();

  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero locale={locale} />
        <StaysSection
          types={content.TYPES}
          units={content.UNITS}
          filters={content.FILTERS as [string, Bi][]}
          head={content.STAY_HEAD}
          locale={locale}
        />
        <PackagesSection locale={locale} />
        <ExperienceSection locale={locale} />
        <MealsSection locale={locale} />
        <GallerySection locale={locale} />
        <VideosSection locale={locale} />
        <GettingHereSection locale={locale} />
        <BookingSection locale={locale} />
        <FAQSection
          faqs={content.FAQ}
          categories={content.FAQ_CATS as [string, Bi][]}
          head={content.FAQ_HEAD}
          locale={locale}
        />
        <TeamSection teamMembers={content.TEAM_MEMBERS} head={(content as Record<string, unknown>).TEAM_HEAD} locale={locale} />
        <DocumentsSection locale={locale} />
      </main>
      <Footer />
    </>
  );
}