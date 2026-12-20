/**
 * Types for src/content/site.config.ts.
 * You shouldn't need to edit this file to update the site's content.
 */

export type CategoryId = "tech" | "pets" | "home" | "style" | "food" | "concepts";

export interface Category {
  id: CategoryId;
  label: string;
}

/**
 * A video file and its publishing switches.
 * Nothing is shown publicly unless `approved` is true. Until then the site
 * shows designed fallback art (the project's colour and title) instead.
 */
export interface VideoAsset {
  /** Web-ready MP4 (H.264 + AAC), e.g. "/media/videos/gamesir-g7-pro.mp4". */
  src?: string;
  /** Optional short, silent loop for the hero and gallery previews. */
  previewSrc?: string;
  /** Poster frame (JPG/WebP), e.g. "/media/thumbnails/gamesir-g7-pro.jpg". */
  poster?: string;
  /** Optional extra encodings, tried in order before `src` (e.g. HEVC with type 'video/mp4; codecs="hvc1"'). */
  sources?: { src: string; type: string }[];
  /** Optional WebVTT captions file. */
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
  /** URL-safe id. */
  id: string;
  title: string;
  /** One punchy line shown over the video. */
  tagline: string;
  category: CategoryId;
  /** Extra categories this project should appear under when filtering. */
  alsoIn?: CategoryId[];
  /** Featured projects appear in Now Showing. */
  featured?: boolean;
  /** Hide a project without deleting it. */
  hidden?: boolean;
  /** What you did, in plain words. */
  roles: string;
  /** The creative approach, a short paragraph. */
  approach: string;
  /** Optional short status, e.g. "Unreleased concept". */
  status?: string;
  /** Fallback light colour when the video can't be sampled (hex). */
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
  /** Short heading for the achievement, e.g. "Views". */
  kicker: string;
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
  /** A project whose video proves this service. */
  exampleProjectId?: string;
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
  kicker: string;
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

export type ModeIcon = "creator" | "musician" | "gamer" | "demonstrator";

export interface PersonalityMode {
  id: ModeIcon;
  label: string;
  /** The big line. */
  line: string;
  /** One or two sentences on why it matters to a brand. */
  detail: string;
  /** A project whose video shows this side. */
  exampleProjectId?: string;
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
    /** Business email. Leave empty until you have one; the site then hides email links. */
    email: string;
  };
  seo: {
    title: string;
    description: string;
  };
  hero: {
    headline: string;
    /** The headline split into the lines it's set on, so it never wraps awkwardly. */
    headlineLines: string[];
    /** Big statement right under the hero. */
    statement: string;
    /** Project ids, in order, to play in the hero reel. */
    showreel: string[];
  };
  results: {
    title: string;
    standfirst: string;
    currentLabel: string;
    historicalLabel: string;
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
    standfirst: string;
    modes: PersonalityMode[];
    portrait: ImageAsset;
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
