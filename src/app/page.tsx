import { profile } from '@/data/profile';
import { SwissHeader } from '@/components/layout/swiss-header';
import { SwissFooter } from '@/components/layout/swiss-footer';
import { HeroSection } from '@/components/sections/hero-section';
import { AboutSection } from '@/components/sections/about-section';
import { ProjectsSection } from '@/components/sections/projects-section';
import { TimelineSection } from '@/components/sections/timeline-section';
import { SkillsSection } from '@/components/sections/skills-section';
import { ContactSection } from '@/components/sections/contact-section';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://neilsierra.dev';

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  url: siteUrl,
  email: `mailto:${profile.email}`,
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: profile.university,
  },
  sameAs: profile.socials.slice(0, 2).map((s) => s.href),
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <SwissHeader />
      <main className="w-full flex-1 overflow-x-clip">
        <HeroSection />
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <AboutSection />
          <ProjectsSection />
          <TimelineSection />
          <SkillsSection />
          <ContactSection />
        </div>
      </main>
      <SwissFooter />
    </>
  );
}
