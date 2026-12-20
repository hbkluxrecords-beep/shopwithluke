import { FourSides, type ModeView } from "@/components/about/four-sides";
import { CaseStudy } from "@/components/case-study/case-study";
import { Contact } from "@/components/contact/contact";
import { SiteFooter } from "@/components/footer/site-footer";
import { HeroStage, type HeroClip } from "@/components/hero/hero-stage";
import { SiteNav } from "@/components/nav/site-nav";
import { Providers } from "@/components/providers";
import { Receipts } from "@/components/receipts/receipts";
import {
  Services,
  type ServiceExample,
  type ServiceGroupView,
} from "@/components/services/services";
import { Statement } from "@/components/statement";
import type { TheaterFilm } from "@/components/theater/theater";
import { MediaDebug } from "@/components/video/media-debug";
import { NowShowing, type GalleryFilm } from "@/components/work/now-showing";
import { site } from "@/content/site.config";
import type { CategoryId, Project } from "@/content/types";
import {
  imageSrc,
  isAudioLocked,
  playableSrc,
  posterSrc,
  screenshotPlaceholderReason,
  screenshotSrc,
  showreelSrc,
} from "@/lib/media";
import { getSiteUrl } from "@/lib/site-url";

const categoryLabel = (id: CategoryId) =>
  site.categories.find((category) => category.id === id)?.label ?? id;

export default function Home() {
  const visible = site.projects.filter((project) => !project.hidden);
  const byId = new Map(visible.map((project) => [project.id, project]));

  const films: TheaterFilm[] = visible.map((project) => ({
    id: project.id,
    title: project.title,
    tagline: project.tagline,
    roles: project.roles,
    approach: project.approach,
    categoryLabel: categoryLabel(project.category),
    status: project.status,
    src: playableSrc(project.video),
    sources: project.video.approved ? project.video.sources : undefined,
    poster: posterSrc(project.video),
    captions: project.video.approved ? project.video.captions : undefined,
    tone: project.tone,
    audioLocked: isAudioLocked(project.video),
  }));

  const heroClips: HeroClip[] = site.hero.showreel
    .map((id) => byId.get(id))
    .filter((project): project is Project => Boolean(project))
    .map((project) => ({
      id: project.id,
      title: project.title,
      tagline: project.tagline,
      categoryId: project.category,
      categoryLabel: categoryLabel(project.category),
      src: showreelSrc(project.video),
      poster: posterSrc(project.video),
      tone: project.tone,
      audioLocked: isAudioLocked(project.video),
    }));

  const galleryFilms: GalleryFilm[] = visible
    .filter((project) => project.featured)
    .map((project) => ({
      id: project.id,
      title: project.title,
      tagline: project.tagline,
      roles: project.roles,
      approach: project.approach,
      categoryIds: [project.category, ...(project.alsoIn ?? [])],
      categoryLabel: categoryLabel(project.category),
      previewSrc: showreelSrc(project.video),
      poster: posterSrc(project.video),
      tone: project.tone,
    }));
  const galleryCategories = site.categories.filter((category) =>
    galleryFilms.some((film) => film.categoryIds.includes(category.id)),
  );

  const example = (id?: string): ServiceExample | undefined => {
    const project = id ? byId.get(id) : undefined;
    if (!project) return undefined;
    return {
      id: project.id,
      title: project.title,
      previewSrc: showreelSrc(project.video),
      poster: posterSrc(project.video),
      tone: project.tone,
    };
  };

  const serviceGroups: ServiceGroupView[] = site.services.groups.map((group) => ({
    title: group.title,
    description: group.description,
    services: group.services.map((service) => ({
      name: service.name,
      description: service.description,
      inquiryType: service.inquiryType,
      example: example(service.exampleProjectId),
    })),
  }));

  const modes: ModeView[] = site.about.modes.map((mode) => ({
    id: mode.id,
    label: mode.label,
    line: mode.line,
    detail: mode.detail,
    example: example(mode.exampleProjectId),
  }));

  const shots = site.analytics.map((shot) => ({
    id: shot.id,
    title: shot.title,
    caption: shot.caption,
    src: screenshotSrc(shot),
    width: shot.width,
    height: shot.height,
    placeholderReason: screenshotPlaceholderReason(shot),
  }));

  const portraitSrc = imageSrc(site.about.portrait);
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
      description: site.hero.statement,
      homeLocation: { "@type": "Place", name: site.creator.location },
      sameAs: [site.creator.tiktokUrl],
      ...(site.contact.email ? { email: `mailto:${site.contact.email}` } : {}),
    },
  };

  return (
    <Providers shots={shots} evidenceNote={site.results.galleryNote} films={films}>
      <a
        href="#main"
        className="fixed left-3 top-3 z-[90] -translate-y-24 bg-signal px-4 py-3 text-ui font-semibold text-set transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <SiteNav
        brand={site.creator.brand}
        handle={site.creator.handle}
        tiktokUrl={site.creator.tiktokUrl}
      />
      <main id="main" className="overflow-x-clip">
        <HeroStage
          headline={site.hero.headline}
          headlineLines={site.hero.headlineLines}
          handle={site.creator.handle}
          tiktokUrl={site.creator.tiktokUrl}
          clips={heroClips}
        />
        <Statement statement={site.hero.statement} creator={site.creator} />
        <Receipts results={site.results} followers={site.creator.followers} />
        <NowShowing
          title={site.work.title}
          standfirst={site.work.standfirst}
          films={galleryFilms}
          categories={galleryCategories}
        />
        <CaseStudy caseStudy={site.caseStudy} />
        <Services
          title={site.services.title}
          standfirst={site.services.standfirst}
          groups={serviceGroups}
        />
        <FourSides
          title={site.about.title}
          standfirst={site.about.standfirst}
          modes={modes}
          facts={site.about.facts}
          portrait={portraitSrc ? { src: portraitSrc, alt: site.about.portrait.alt } : null}
        />
        <Contact
          section={site.contactSection}
          creator={site.creator}
          email={site.contact.email}
          inquiry={site.inquiry}
        />
      </main>
      <SiteFooter creator={site.creator} email={site.contact.email} />
      <MediaDebug />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </Providers>
  );
}
