import type { SiteConfig } from "./types";

/**
 * SHOP WITH LUKE: SITE CONFIGURATION
 * ----------------------------------
 * Every word, number and media file on the site comes from this file.
 * Edit it, save, and the site updates. No component changes needed.
 *
 * Publishing safety
 * - Videos, posters, screenshots and the portrait only appear when their
 *   `approved` flag is true. Until then the site shows a labelled placeholder.
 * - Analytics screenshots also need `redacted: true`.
 * - Keep originals and unredacted screenshots in /media (not /public).
 *   That folder is git-ignored and never served.
 *
 * Numbers: only use figures you can back up with a screenshot. Don't add
 * averages, conversion rates or brand relationships you can't document.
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
    // TODO(Luciano): add your business email. Until then, the contact section
    // shows a placeholder and the "Send by email" fallback is hidden.
    email: "",
  },

  seo: {
    title: "Shop With Luke | Luciano, product video creator (@hbk_lux)",
    description:
      "Luciano (@hbk_lux) is an Ohio-based TikTok creator making product videos, paid UGC and TikTok Shop promotions for tech, gaming, pet, lifestyle and food brands.",
  },

  hero: {
    intro:
      "I'm Luciano, an independent creator in Ohio. As Shop With Luke on TikTok, I make short product videos for tech, gaming, pet, lifestyle and food brands.",
    // Order of clips in the hero showreel. Uses each project's previewSrc
    // (or src). Only approved videos play.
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
    title: "Results on the record",
    standfirst:
      "These figures come from TikTok analytics and TikTok Shop reports. Most describe specific past videos or one reporting period, so read them as a track record, not as averages or a forecast.",
    nowHeading: "The account now",
    pastHeading: "Past videos and sales",
    items: [
      {
        id: "views-1-36m",
        primary: { value: 1363675, label: "views on a single video" },
        context: "The video is no longer public. Its analytics screenshot is kept as the record.",
        evidenceId: "video-1-36m",
      },
      {
        id: "views-766k",
        primary: { value: 766900, label: "views on another video" },
        supporting: [
          { value: 1100, label: "new followers from that video" },
          { value: 2130, label: "saves" },
        ],
        context: "All three figures come from that video's TikTok analytics.",
        evidenceId: "video-766k",
      },
      {
        id: "shop-gmv",
        primary: {
          value: 1609.38,
          format: "currency",
          label: "in TikTok Shop GMV during one documented reporting period",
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
      caption: "Historical analytics for a video that is no longer public.",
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
    title: "Selected work",
    standfirst:
      "Vertical videos made for TikTok, each with a note on the approach behind it. Press play to watch with sound.",
  },

  categories: [
    { id: "tech", label: "Tech & gaming" },
    { id: "tutorials", label: "Tutorials" },
    { id: "pets", label: "Pets" },
    { id: "lifestyle", label: "Lifestyle" },
    { id: "food", label: "Food" },
    { id: "concepts", label: "Concepts" },
  ],

  // Featured projects show first, in this order. The rest follow in order.
  projects: [
    {
      id: "gamesir-g7-pro-vs-supernova",
      title: "GameSir G7 Pro vs SuperNova",
      category: "tech",
      featured: true,
      roles: "Technical comparison, product cinematography and voiceover",
      approach:
        "A head-to-head for someone deciding between two controllers. Close-up product shots carry the differences in build and features, and a scripted voiceover walks through where each one comes out ahead.",
      tone: "#6e8bff",
      video: {
        src: "", // "/media/videos/gamesir-g7-pro-vs-supernova.mp4"
        poster: "", // "/media/thumbnails/gamesir-g7-pro-vs-supernova.jpg"
        approved: false,
      },
    },
    {
      id: "kids-smartphone-mp3-tutorial",
      title: "Kids smartphone MP3 tutorial",
      category: "tutorials",
      alsoIn: ["tech"],
      featured: true,
      roles: "Educational product demonstration and troubleshooting",
      approach:
        "A walkthrough for parents setting up a kids' smartphone MP3 player, including fixes for the problems people run into. It's paced so someone can follow along with the device in hand.",
      tone: "#8fd0ff",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "automatic-pet-feeder",
      title: "Automatic pet feeder",
      category: "pets",
      alsoIn: ["tech"],
      featured: true,
      roles: "Problem-solving advertisement and application demonstration",
      approach:
        "Opens on a problem every pet owner knows, keeping meals on schedule when the day gets busy, then shows the feeder solving it with a clear look at how it's set up and used.",
      tone: "#f2c46d",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "long-distance-touch-bracelets",
      title: "Long-distance touch bracelets",
      category: "lifestyle",
      alsoIn: ["tech"],
      roles: "Relationship-focused lifestyle demonstration",
      approach:
        "A lifestyle demo framed around the people these bracelets are made for, partners and family living apart, rather than the spec sheet.",
      tone: "#f291b4",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "standing-mirror",
      title: "Standing mirror",
      category: "lifestyle",
      roles: "Home decor unboxing and installation",
      approach:
        "Unboxing through installation as one continuous story: what arrives in the box, how it goes together and how it looks in the room once it's up.",
      tone: "#e6d5be",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "bella-vita",
      title: "Bella Vita",
      category: "lifestyle",
      roles: "Personality-driven fragrance promotion",
      approach:
        "A scent can't come through the screen, so personality has to. On-camera energy and humour carry the video and give viewers a reason to remember the name.",
      tone: "#b9a0ff",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "based-bodyworks",
      title: "Based Bodyworks",
      category: "lifestyle",
      roles: "Lifestyle storytelling and grooming routine",
      approach:
        "The products appear inside a grooming routine, the way they're actually used, so the story does the selling instead of a product line-up.",
      tone: "#efa15f",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "neuro-mints",
      title: "Neuro Mints",
      category: "concepts",
      alsoIn: ["food"],
      status: "Unreleased concept",
      roles: "Original promotional rap and creative advertising concept",
      approach:
        "An original rap written and produced as an ad concept for the mints, drawing on my music production background. Its audio stays off the site until the music rights are confirmed.",
      tone: "#86e3c3",
      video: {
        src: "",
        poster: "",
        approved: false,
        // Music rights not confirmed: the player stays muted. Publish a
        // silent file too (npm run media -- --strip-audio).
        audioCleared: false,
      },
    },
    {
      id: "sour-slaps",
      title: "Sour Slaps",
      category: "food",
      caseStudy: true,
      roles: "Audience-driven content with documented sales",
      approach:
        "Videos shaped by what viewers asked for in the comments, mixing reply videos with product demonstrations. The case study covers the strategy and the documented sales.",
      tone: "#c9e46b",
      video: { src: "", poster: "", approved: false },
    },
    {
      id: "tonor-tc310",
      title: "TONOR TC310",
      category: "tech",
      // Hidden until footage is supplied. Add the video, then set hidden: false.
      hidden: true,
      roles: "Gaming microphone demonstration",
      approach:
        "A hands-on demonstration of a gaming microphone, with sound tests so viewers can hear it for themselves.",
      tone: "#ff7a66",
      video: { src: "", poster: "", approved: false },
    },
  ],

  caseStudy: {
    projectId: "sour-slaps",
    title: "Sour Slaps: selling through the comments",
    lede: "A candy campaign where the audience set the direction. Questions and requests in the comments turned into reply videos, and each one showed the product while giving viewers a reason to keep watching.",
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
    title: "What I make for brands",
    standfirst:
      "Every quote is scoped to the product, the deliverables and where the video will run, so there's no fixed rate card.",
    groups: [
      {
        title: "Selling on TikTok Shop",
        description: "For products listed in TikTok Shop.",
        services: [
          {
            name: "TikTok Shop affiliate promotions",
            description: "Commission-based videos with your product linked in TikTok Shop.",
            inquiryType: "affiliate",
          },
          {
            name: "Gifted product collaborations",
            description: "Send a product to be considered for an honest video.",
            inquiryType: "gifted",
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
          },
          {
            name: "Short-form product cinematography",
            description: "Close-up product footage shot for vertical video.",
            inquiryType: "paid-ugc",
          },
          {
            name: "Creative voiceovers",
            description: "Scripted narration that explains features clearly.",
            inquiryType: "creative",
          },
          {
            name: "Original advertising concepts",
            description: "Ideas built from scratch, including original music.",
            inquiryType: "creative",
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
          },
          {
            name: "Unboxing videos",
            description: "First impressions, from the box to first use.",
            inquiryType: "paid-ugc",
          },
          {
            name: "Product comparisons",
            description: "Side-by-side looks that help viewers choose.",
            inquiryType: "paid-ugc",
          },
          {
            name: "Technical tutorials",
            description: "Setup and troubleshooting viewers can follow.",
            inquiryType: "paid-ugc",
          },
        ],
      },
    ],
  },

  about: {
    title: "The person behind Shop With Luke",
    portrait: {
      src: "", // e.g. "/media/about/portrait.jpg" (4:5 works best)
      alt: "Luciano, creator of Shop With Luke",
      approved: false,
    },
    paragraphs: [
      "I'm Luciano, an independent creator based in Ohio. As Shop With Luke, I make short videos about products across consumer tech, gaming accessories, pet tech, lifestyle and food.",
      "I came to video by way of music production, and it still shapes how I work. Pacing, sound and timing get as much attention as the picture.",
      "I like to experiment. A technical comparison, a tutorial a parent can follow step by step, an unboxing, a fragrance video carried by personality, an original rap for a mint: each product gets the format that explains it best. Whatever the format, the job is the same. By the end, viewers should know what the product does and whether it's for them.",
    ],
    facts: [
      { term: "Based in", detail: "Ohio, United States" },
      { term: "On TikTok", detail: "@hbk_lux, 20,000+ followers" },
      {
        term: "Background",
        detail: "Music production, technology, gaming and social media",
      },
      {
        term: "Makes",
        detail: "Tech, gaming accessories, pet tech, lifestyle and food videos",
      },
    ],
  },

  contactSection: {
    title: "Work with me",
    lede: "Tell me about the product and what you have in mind. Gifted samples, affiliate promotions and paid projects are all welcome.",
  },

  inquiry: {
    types: [
      { id: "affiliate", label: "TikTok Shop affiliate promotion" },
      { id: "paid-ugc", label: "Paid UGC production" },
      { id: "gifted", label: "Gifted product collaboration" },
      { id: "creative", label: "Voiceover or original ad concept" },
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
