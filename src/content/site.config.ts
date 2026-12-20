import type { SiteConfig } from "./types";

/**
 * SHOP WITH LUKE: SITE CONFIGURATION
 * ----------------------------------
 * Every word, number and media file on the site comes from this file.
 *
 * Publishing safety
 * - Videos, posters, screenshots and the portrait only appear when their
 *   `approved` flag is true. Until then the site shows designed fallback art.
 * - Analytics screenshots also need `redacted: true`.
 * - Keep originals and unredacted screenshots in /media (not /public).
 *
 * Numbers: only figures you can back up with a screenshot. No averages,
 * conversion rates, testimonials or brand relationships you can't document.
 *
 * MERGING ASTRA'S MEDIA: copy each project's `video: { ... }` object, each
 * `analytics` entry's src/width/height/redacted/approved, and `contact.email`
 * from the deployed config into this file. Ids below are unchanged.
 */
export const site: SiteConfig = {
  creator: {
    name: "Luciano",
    brand: "Shop With Luke",
    handle: "@hbk_lux",
    tiktokUrl: "https://www.tiktok.com/@hbk_lux",
    location: "Ohio, United States",
    followers: {
      value: 20000,
      suffix: "+",
      label: "followers on TikTok",
      asOf: "", // e.g. "December 2026"
    },
  },

  contact: {
    // TODO(Luciano): business email. Until then, email links are hidden.
    email: "",
  },

  seo: {
    title: "Shop With Luke | Luciano, product video creator (@hbk_lux)",
    description:
      "Luciano (@hbk_lux) is an Ohio-based creator, musician and gamer making TikTok product videos, paid UGC and TikTok Shop promotions for tech, gaming, pet, home and lifestyle brands.",
  },

  hero: {
    headline: "I turn products into content worth watching.",
    headlineLines: ["I turn products", "into content", "worth watching."],
    statement:
      "I'm Luciano, the Luke in Shop With Luke. Creator, musician, gamer, and the guy who reads the manual so your customers don't have to.",
    // Order of clips in the hero reel. Uses each project's previewSrc (or src).
    showreel: [
      "gamesir-g7-pro-vs-supernova",
      "kids-smartphone-mp3-tutorial",
      "automatic-pet-feeder",
      "bella-vita",
      "standing-mirror",
      "long-distance-touch-bracelets",
    ],
  },

  results: {
    title: "The receipts",
    standfirst:
      "Real numbers from TikTok analytics and TikTok Shop. Every one comes with its screenshot.",
    currentLabel: "Current",
    historicalLabel: "Historical",
    items: [
      {
        id: "views-1-36m",
        kicker: "Views",
        primary: { value: 1363675, label: "views on one video" },
        context: "That video has since been removed. Its analytics screenshot is the record.",
        evidenceId: "video-1-36m",
      },
      {
        id: "views-766k",
        kicker: "Reach",
        primary: { value: 766900, label: "views on another video" },
        supporting: [
          { value: 1100, label: "new followers from it" },
          { value: 2130, label: "saves" },
        ],
        context: "All three numbers come from that one video's analytics.",
        evidenceId: "video-766k",
      },
      {
        id: "shop-gmv",
        kicker: "Sales",
        primary: {
          value: 1609.38,
          format: "currency",
          label: "TikTok Shop GMV in one reporting period",
        },
        supporting: [{ value: 212, label: "items sold in the same period" }],
        context:
          "GMV (gross merchandise value) is the total value of products sold, as reported by TikTok Shop.",
        period: "", // TODO(Luciano): e.g. "Oct 1 to Oct 31, 2025"
        evidenceId: "shop-period",
      },
    ],
    galleryNote: "Screenshots are redacted to remove personal and account details.",
  },

  analytics: [
    {
      id: "video-1-36m",
      title: "Video analytics, 1,363,675 views",
      caption: "Historical analytics for a video that has since been removed.",
      src: "", // e.g. "/media/analytics/video-1-36m.webp"
      redacted: false,
      approved: false,
    },
    {
      id: "video-766k",
      title: "Video analytics, 766,900 views",
      caption: "Views, followers gained and saves for the same video.",
      src: "",
      redacted: false,
      approved: false,
    },
    {
      id: "shop-period",
      title: "TikTok Shop, $1,609.38 GMV",
      caption: "GMV and items sold for one documented reporting period.",
      src: "",
      redacted: false,
      approved: false,
    },
    {
      id: "sour-slaps-product",
      title: "Sour Slaps, product-level results",
      caption: "$1,357.97 GMV and 199 items sold for the product.",
      src: "",
      redacted: false,
      approved: false,
    },
  ],

  work: {
    title: "Now showing",
    standfirst: "Six videos, six different jobs. Tap any of them to watch full screen, with sound.",
  },

  categories: [
    { id: "tech", label: "Tech" },
    { id: "pets", label: "Pets" },
    { id: "home", label: "Home" },
    { id: "style", label: "Style" },
    { id: "food", label: "Food" },
    { id: "concepts", label: "Concepts" },
  ],

  // Featured projects show in Now Showing, in this order.
  projects: [
    {
      id: "gamesir-g7-pro-vs-supernova",
      title: "GameSir G7 Pro vs SuperNova",
      tagline: "Two controllers, one honest verdict.",
      category: "tech",
      featured: true,
      roles: "Technical comparison, product cinematography and voiceover",
      approach:
        "A head-to-head for someone deciding between two controllers. Close-up product shots carry the differences in build and features, and a scripted voiceover walks through where each one comes out ahead.",
      tone: "#3d6bff",
      video: {
        src: "", // "/media/videos/gamesir-g7-pro-vs-supernova.mp4"
        poster: "", // "/media/thumbnails/gamesir-g7-pro-vs-supernova.jpg"
        approved: false,
      },
    },
    {
      id: "kids-smartphone-mp3-tutorial",
      title: "Kids smartphone MP3 tutorial",
      tagline: "Setup, solved, step by step.",
      category: "tech",
      featured: true,
      roles: "Educational product demonstration and troubleshooting",
      approach:
        "A walkthrough for parents setting up a kids' smartphone MP3 player, including fixes for the problems people run into. It's paced so someone can follow along with the device in hand.",
      tone: "#4fb3ff",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "automatic-pet-feeder",
      title: "Automatic pet feeder",
      tagline: "Dinner's on time, even when you're not home.",
      category: "pets",
      alsoIn: ["tech"],
      featured: true,
      roles: "Problem-solving advertisement and application demonstration",
      approach:
        "Opens on a problem every pet owner knows, keeping meals on schedule when the day gets busy, then shows the feeder solving it with a clear look at how it's set up and used.",
      tone: "#f2a93b",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "long-distance-touch-bracelets",
      title: "Long-distance touch bracelets",
      tagline: "A touch that travels.",
      category: "style",
      alsoIn: ["tech"],
      featured: true,
      roles: "Relationship-focused lifestyle demonstration",
      approach:
        "A lifestyle demo framed around the people these bracelets are made for, partners and family living apart, rather than the spec sheet.",
      tone: "#ff6f9e",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "standing-mirror",
      title: "Standing mirror",
      tagline: "From the box to the room.",
      category: "home",
      featured: true,
      roles: "Home decor unboxing and installation",
      approach:
        "Unboxing through installation as one continuous story: what arrives in the box, how it goes together and how it looks in the room once it's up.",
      tone: "#d9c6a5",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "bella-vita",
      title: "Bella Vita",
      tagline: "Personality, bottled.",
      category: "style",
      featured: true,
      roles: "Personality-driven fragrance promotion",
      approach:
        "A scent can't come through the screen, so personality has to. On-camera energy and humour carry the video and give viewers a reason to remember the name.",
      tone: "#a77bff",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "based-bodyworks",
      title: "Based Bodyworks",
      tagline: "The routine sells the product.",
      category: "style",
      hidden: true, // Show once its video is added
      roles: "Lifestyle storytelling and grooming routine",
      approach:
        "The products appear inside a grooming routine, the way they're actually used, so the story does the selling instead of a product line-up.",
      tone: "#efa15f",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "neuro-mints",
      title: "Neuro Mints",
      tagline: "An ad with its own track.",
      category: "concepts",
      alsoIn: ["food"],
      hidden: true, // Show once its video is added
      status: "Unreleased concept",
      roles: "Original promotional rap and creative advertising concept",
      approach:
        "An original rap written and produced as an ad concept for the mints, drawing on my music production background. Its audio stays off the site until the music rights are confirmed.",
      tone: "#3fe0b0",
      video: {
        src: "",
        poster: "",
        approved: false,
        // Music rights not confirmed: the player stays muted.
        audioCleared: false,
      },
    },
    {
      id: "sour-slaps",
      title: "Sour Slaps",
      tagline: "The comments wrote the campaign.",
      category: "food",
      hidden: true, // Featured in the case study; show here once its video is added
      caseStudy: true,
      roles: "Audience-driven content with documented sales",
      approach:
        "Videos shaped by what viewers asked for in the comments, mixing reply videos with product demonstrations.",
      tone: "#c9e46b",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "tonor-tc310",
      title: "TONOR TC310",
      tagline: "Hear it before you buy it.",
      category: "tech",
      hidden: true, // Hidden until footage is supplied
      roles: "Gaming microphone demonstration",
      approach:
        "A hands-on demonstration of a gaming microphone, with sound tests so viewers can hear it for themselves.",
      tone: "#ff7a66",
      video: { src: "", poster: "", approved: false },
    },
  ],

  caseStudy: {
    projectId: "sour-slaps",
    kicker: "Case study: Sour Slaps",
    title: "The comment section did the selling.",
    lede: "A candy campaign steered by the audience. Viewers asked, I answered on video, and every reply put the product front and centre.",
    resultsLabel: "Documented product-level results",
    results: [
      { value: 1357.97, format: "currency", label: "in GMV" },
      { value: 199, label: "items sold" },
    ],
    attribution:
      "These totals cover the product across the campaign's videos during the documented period. They aren't attributed to any single video.",
    steps: [
      {
        title: "Start from the comments",
        body: "Viewer questions and requests became the brief for the next video, so each one answered something people had actually asked.",
      },
      {
        title: "Reply on video",
        body: "TikTok reply videos put the original comment on screen. The person who asked comes back, and so does anyone who wondered the same thing.",
      },
      {
        title: "Show the product",
        body: "Every reply worked in a clear look at the product itself, so viewers could judge it for themselves.",
      },
      {
        title: "Keep it entertaining",
        body: "The videos were made to be watched first. Entertained viewers comment, and new comments start the next round.",
      },
    ],
    loopNote: "New comments start the next round",
    evidenceId: "sour-slaps-product",
  },

  services: {
    title: "Pick your format",
    standfirst:
      "No rate card. Every quote is built around your product, what you need made and where it'll run.",
    groups: [
      {
        title: "Selling on TikTok Shop",
        description: "For products listed in TikTok Shop.",
        services: [
          {
            name: "TikTok Shop affiliate promotions",
            description: "Commission-based videos with your product linked in TikTok Shop.",
            inquiryType: "affiliate",
            exampleProjectId: "automatic-pet-feeder",
          },
          {
            name: "Gifted product collaborations",
            description: "Send a product to be considered for an honest video.",
            inquiryType: "gifted",
            exampleProjectId: "standing-mirror",
          },
        ],
      },
      {
        title: "Made for your brand",
        description: "Paid production for your own channels and ads.",
        services: [
          {
            name: "Paid UGC production",
            description: "Creator-style videos made for your brand to post.",
            inquiryType: "paid-ugc",
            exampleProjectId: "bella-vita",
          },
          {
            name: "Short-form product cinematography",
            description: "Close-up product footage shot for vertical video.",
            inquiryType: "paid-ugc",
            exampleProjectId: "gamesir-g7-pro-vs-supernova",
          },
          {
            name: "Creative voiceovers",
            description: "Scripted narration that explains features clearly.",
            inquiryType: "creative",
            exampleProjectId: "gamesir-g7-pro-vs-supernova",
          },
          {
            name: "Original advertising concepts",
            description: "Ideas built from scratch, including original music.",
            inquiryType: "creative",
            exampleProjectId: "long-distance-touch-bracelets",
          },
        ],
      },
      {
        title: "Formats",
        description: "Ways to show a product, for any of the above.",
        services: [
          {
            name: "Product demonstrations",
            description: "The product in use, showing what it does.",
            inquiryType: "paid-ugc",
            exampleProjectId: "automatic-pet-feeder",
          },
          {
            name: "Unboxing videos",
            description: "First impressions, from the box to first use.",
            inquiryType: "paid-ugc",
            exampleProjectId: "standing-mirror",
          },
          {
            name: "Product comparisons",
            description: "Side-by-side looks that help viewers choose.",
            inquiryType: "paid-ugc",
            exampleProjectId: "gamesir-g7-pro-vs-supernova",
          },
          {
            name: "Technical tutorials",
            description: "Setup and troubleshooting viewers can follow.",
            inquiryType: "paid-ugc",
            exampleProjectId: "kids-smartphone-mp3-tutorial",
          },
        ],
      },
    ],
  },

  about: {
    title: "Four sides of Luke",
    standfirst: "Brands don't get a spokesperson. They get all of this.",
    modes: [
      {
        id: "creator",
        label: "Creator",
        line: "The first second decides everything.",
        detail:
          "Every video opens on a hook, because that's the moment people decide to keep watching or scroll.",
        exampleProjectId: "bella-vita",
      },
      {
        id: "musician",
        label: "Musician",
        line: "Cuts that land on the beat.",
        detail:
          "Music production taught me pacing and sound. I can time the cut, score the moment or write the whole jingle.",
        exampleProjectId: "gamesir-g7-pro-vs-supernova",
      },
      {
        id: "gamer",
        label: "Gamer",
        line: "I know gear because I use it.",
        detail:
          "Controllers, mics, setups. I test tech the way your customers will, then explain what actually matters.",
        exampleProjectId: "gamesir-g7-pro-vs-supernova",
      },
      {
        id: "demonstrator",
        label: "Product demonstrator",
        line: "I read the manual so your customers don't have to.",
        detail:
          "Setup, troubleshooting, the feature nobody finds on their own: shown clearly, start to finish.",
        exampleProjectId: "kids-smartphone-mp3-tutorial",
      },
    ],
    portrait: {
      src: "", // e.g. "/media/about/portrait.jpg" (4:5 works best)
      alt: "Luciano, creator of Shop With Luke",
      approved: false,
    },
    facts: [
      { term: "Based in", detail: "Ohio, United States" },
      { term: "On TikTok", detail: "@hbk_lux, 20,000+ followers" },
      { term: "Makes", detail: "Tech, gaming, pet, home, lifestyle and food videos" },
      { term: "Background", detail: "Music production, technology, gaming and social media" },
    ],
  },

  contactSection: {
    title: "Got a product? Let's make it worth watching.",
    lede: "Gifted samples, TikTok Shop affiliate deals and paid UGC are all welcome. Tell me what you've got.",
  },

  inquiry: {
    types: [
      { id: "affiliate", label: "TikTok Shop affiliate" },
      { id: "paid-ugc", label: "Paid UGC" },
      { id: "gifted", label: "Gifted product" },
      { id: "creative", label: "Voiceover or ad concept" },
      { id: "other", label: "Something else" },
    ],
    budgets: [
      "Product only (gifted)",
      "Under $250",
      "$250 to $500",
      "$500 to $1,000",
      "$1,000 to $2,500",
      "$2,500 or more",
      "Not sure yet",
    ],
  },
};
