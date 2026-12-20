import type { ShowreelClip } from "@/components/media/showreel";
import { Providers } from "@/components/providers";
import { AboutSection } from "@/components/sections/about";
import { CaseStudySection } from "@/components/sections/case-study";
import { ContactSection } from "@/components/sections/contact";
import { SiteFooter } from "@/components/sections/footer";
import { Hero } from "@/components/sections/hero";
import { ResultsSection } from "@/components/sections/results";
import { ServicesSection } from "@/components/sections/services";
import { WorkSection } from "@/components/sections/work";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/content/site.config";
import {
  isAudioLocked,
  posterSrc,
  screenshotPlaceholderReason,
  screenshotSrc,
  showreelSrc,
} from "@/lib/media";
import { getSiteUrl } from "@/lib/site-url";

export default function Home() {
  const projects = site.projects.filter((project) => !project.hidden);
  const byId = new Map(site.projects.map((project) => [project.id, project]));

  const clips: ShowreelClip[] = site.hero.showreel.flatMap((id) => {
    const project = byId.get(id);
    const src = project ? showreelSrc(project.video) : null;
    if (!project || project.hidden || !src) return [];
    return [
      {
        id: project.id,
        title: project.title,
        src,
        poster: posterSrc(project.video),
        tone: project.tone,
        audioLocked: isAudioLocked(project.video),
      },
    ];
  });

  const shots = site.analytics.map((shot) => ({
    id: shot.id,
    title: shot.title,
    caption: shot.caption,
    src: screenshotSrc(shot),
    width: shot.width,
    height: shot.height,
    placeholderReason: screenshotPlaceholderReason(shot),
  }));

  const caseStudyProject = byId.get(site.caseStudy.projectId);
  const siteUrl = getSiteUrl().toString();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: siteUrl,
    name: site.seo.title,
    description: site.seo.description,
    mainEntity: {
      "@type": "Person",
      name: site.creator.name,
      alternateName: site.creator.brand,
      description: site.hero.intro,
      homeLocation: { "@type": "Place", name: site.creator.location },
      sameAs: [site.creator.tiktokUrl],
      ...(site.contact.email ? { email: `mailto:${site.contact.email}` } : {}),
    },
  };

  return (
    <Providers shots={shots} evidenceNote={site.results.galleryNote}>
      <a
        href="#main"
        className="fixed left-3 top-3 z-[90] -translate-y-24 bg-bounce px-4 py-3 text-ui font-medium text-duvetyne transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader brand={site.creator.brand} />
      <main id="main" className="overflow-x-clip">
        <Hero
          intro={site.hero.intro}
          name={site.creator.name}
          handle={site.creator.handle}
          tiktokUrl={site.creator.tiktokUrl}
          clips={clips}
          placeholderTone={site.projects[0]?.tone ?? "#6e8bff"}
        />
        <ResultsSection results={site.results} followers={site.creator.followers} />
        <WorkSection
          title={site.work.title}
          standfirst={site.work.standfirst}
          categories={site.categories}
          projects={projects}
        />
        <CaseStudySection
          caseStudy={site.caseStudy}
          project={caseStudyProject && !caseStudyProject.hidden ? caseStudyProject : undefined}
        />
        <ServicesSection services={site.services} />
        <AboutSection about={site.about} />
        <ContactSection
          section={site.contactSection}
          creator={site.creator}
          email={site.contact.email}
          inquiry={site.inquiry}
        />
      </main>
      <SiteFooter creator={site.creator} email={site.contact.email} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </Providers>
  );
}
