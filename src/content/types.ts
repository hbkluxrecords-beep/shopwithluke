/**
 * Types for src/content/site.config.ts.
 * You shouldn't need to edit this file to update the site's content.
 */

export type CategoryId = "tech" | "tutorials" | "pets" | "lifestyle" | "food" | "concepts";

export interface Category {
  id: CategoryId;
  label: string;
}

/**
 * A video file and its publishing switches.
 *
 * Nothing is shown publicly unless `approved` is true. Until then the site
 * renders a clearly labelled placeholder in its place.
 */
export interface VideoAsset {
  /** Web-ready MP4 in /public/media/videos, e.g. "/media/videos/gamesir-g7-pro.mp4". */
  src?: string;
  /** Optional short, silent loop for the hero showreel, e.g. "/media/videos/previews/gamesir.mp4". */
  previewSrc?: string;
  /** Poster frame in /public/media/thumbnails, e.g. "/media/thumbnails/gamesir-g7-pro.jpg". */
  poster?: string;
  /** Optional WebVTT captions file, e.g. "/media/videos/gamesir-g7-pro.vtt". */
  captions?: string;
  /** Set to true only once you've approved this video for the public site. */
  approved: boolean;
  /**
   * Set to false when the music rights for the audio aren't confirmed.
   * The player then stays muted. Also publish an audio-stripped file
   * (`npm run media -- --strip-audio`), because a muted player can still be downloaded.
   */
  audioCleared?: boolean;
}

export interface Project {
  /** URL-safe id, used for links like /#work-gamesir-g7-pro-vs-supernova. */
  id: string;
  title: string;
  category: CategoryId;
  /** Extra categories this project should appear under when filtering. */
  alsoIn?: CategoryId[];
  /** Featured projects get the large layout at the top of Selected work. */
  featured?: boolean;
  /** Hide a project without deleting it. */
  hidden?: boolean;
  /** What you did, in plain words. */
  roles: string;
  /** The creative approach, a short paragraph. */
  approach: string;
  /** Optional short status, e.g. "Unreleased concept". */
  status?: string;
  /** Fallback colour for the ambient light around the video (hex). */
  tone: string;
  video: VideoAsset;
  /** Shows a link to the case study section. */
  caseStudy?: boolean;
}

export interface Figure {
  value: number;
  format?: "integer" | "currency";
  /** Text after the number, e.g. "+". */
  suffix?: string;
  label: string;
}

export interface HistoricalResult {
  id: string;
  primary: Figure;
  supporting?: Figure[];
  /** Where the number comes from. Shown under the figure. */
  context: string;
  /** Optional reporting period, e.g. "Oct 1 to Oct 31, 2025". Shown when filled in. */
  period?: string;
  /** Id of the matching analytics screenshot. */
  evidenceId?: string;
}

export interface AnalyticsScreenshot {
  id: string;
  title: string;
  caption: string;
  /** Redacted image in /public/media/analytics, e.g. "/media/analytics/video-766k.webp". */
  src?: string;
  /** Pixel size of the image file, used to reserve space and avoid layout shift. */
  width?: number;
  height?: number;
  /** You've removed personal and account-sensitive details from the image. */
  redacted: boolean;
  /** You've approved the image for the public site. */
  approved: boolean;
}

export type InquiryTypeId = "affiliate" | "paid-ugc" | "gifted" | "creative" | "other";

export interface Service {
  name: string;
  description: string;
  /** Which collaboration type the contact form preselects for this service. */
  inquiryType: InquiryTypeId;
}

export interface ServiceGroup {
  title: string;
  description: string;
  services: Service[];
}

export interface CaseStudyStep {
  title: string;
  body: string;
}

export interface CaseStudy {
  projectId: string;
  title: string;
  lede: string;
  resultsLabel: string;
  results: Figure[];
  attribution: string;
  steps: CaseStudyStep[];
  loopNote: string;
  evidenceId?: string;
}

export interface ImageAsset {
  src?: string;
  alt: string;
  width?: number;
  height?: number;
  approved: boolean;
}

export interface SiteConfig {
  creator: {
    name: string;
    brand: string;
    handle: string;
    tiktokUrl: string;
    location: string;
    followers: Figure & {
      /** Optional date the follower count was last checked, e.g. "December 2026". */
      asOf?: string;
    };
  };
  contact: {
    /** Business email. Leave empty until you have one; the site shows a placeholder. */
    email: string;
  };
  seo: {
    title: string;
    description: string;
  };
  hero: {
    intro: string;
    /** Project ids, in order, to play in the hero showreel. */
    showreel: string[];
  };
  results: {
    title: string;
    standfirst: string;
    nowHeading: string;
    pastHeading: string;
    items: HistoricalResult[];
    galleryNote: string;
  };
  analytics: AnalyticsScreenshot[];
  work: {
    title: string;
    standfirst: string;
  };
  categories: Category[];
  projects: Project[];
  caseStudy: CaseStudy;
  services: {
    title: string;
    standfirst: string;
    groups: ServiceGroup[];
  };
  about: {
    title: string;
    portrait: ImageAsset;
    paragraphs: string[];
    facts: { term: string; detail: string }[];
  };
  contactSection: {
    title: string;
    lede: string;
  };
  inquiry: {
    types: { id: InquiryTypeId; label: string }[];
    budgets: string[];
  };
}
