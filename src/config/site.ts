export interface WorkStat {
  label: string;
  value?: number;
  textValue?: string;
  liveMetric?: "tiktokFollowers" | "tiktokLikes";
  suffix?: string;
  prefix?: string;
  decimals?: number;
}

export interface WorkStorySection {
  label: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface WorkItem {
  slug: string;
  index: string;
  role: string;
  title: string;
  tagline: string;
  description: string;
  tint: string;
  accent: string;
  stats: WorkStat[];
  tags: string[];
  liveUrl?: string;
  liveLabel?: string;
  repoUrl?: string;
  mockupType: "tiktok" | "coursework" | "teaching";
  story: {
    overview: string;
    sections: WorkStorySection[];
  };
}

export interface StackItem {
  name: string;
  category: string;
  short: string;
  accent: string;
}

export function getAgeFromBirthday(isoDate: string, timeZone = "Asia/Ho_Chi_Minh"): number {
  const [birthYear, birthMonth, birthDay] = isoDate.split("-").map(Number);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === "year")?.value || 2026);
  const month = Number(parts.find((p) => p.type === "month")?.value || 1);
  const day = Number(parts.find((p) => p.type === "day")?.value || 1);

  let age = year - birthYear;
  if (month < birthMonth || (month === birthMonth && day < birthDay)) {
    age -= 1;
  }
  return age;
}

export const siteConfig = {
  handle: "lucids",
  displayName: "Lucids",
  birthday: "2007-06-12",
  classYear: "'29",
  jpStamp: "桜",
  title: "lucids. · computer engineering & sakura",
  description:
    "Computer Engineering student (Class of 2029) at VNUHCM - University of Information Technology. Into C/C++, FPGA & IC design, cars, audio gear, car edits, and teaching English.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://lucids-portfolio.vercel.app",

  // Hero & About
  oneLiner:
    "computer engineering student at uit, into c/c++, fpga & hardware design.",
  about:
    "class of 2029, majoring in computer engineering at vnuhcm - university of information technology around ho chi minh city, looking ahead to a hardware or embedded internship in 2027. outside of coursework i teach communicative english (ielts 7.5), make car edits in davinci resolve 20, geek out over cars and audio gear as an audio head, and tinker with whatever tech lands on my desk.",
  avatar: "/media/avatar.png",
  location: {
    city: "ho chi minh city",
    country: "vietnam",
    countryCode: "VN",
    timezone: "Asia/Ho_Chi_Minh",
    lat: 10.8231,
    lng: 106.6297,
  },

  // Live Presence & Feeds
  discord: {
    userId: process.env.NEXT_PUBLIC_DISCORD_USER_ID || "1137968307350278174",
    // TODO: Replace with your exact Discord handle if different from handle
    username: "lucids",
    profileUrl: "https://discord.com/users/1137968307350278174",
  },
  github: {
    username: process.env.NEXT_PUBLIC_GITHUB_USERNAME || "Lucids727",
    profileUrl: "https://github.com/Lucids727",
  },

  // Widget toggles for #now section (flip showGithubContributions to true anytime)
  widgets: {
    showTopSongs: true,
    showGithubContributions: false,
  },

  // Music Player & YouTube Music Recently Listened Fallback
  music: {
    title: "guitar, loneliness and blue planet",
    artist: "kessoku band",
    src: "/media/music.mp3",
    // TODO: Swap with custom album artwork if you'd like
    cover: "/media/track-cover.svg",
  },
  recentTracksFallback: [
    {
      title: "guitar, loneliness and blue planet",
      artist: "kessoku band",
      cover: "/media/track-cover.svg",
      playedAt: "recently",
    },
    {
      title: "that band",
      artist: "kessoku band",
      cover: "/media/track-cover.svg",
      playedAt: "earlier",
    },
    {
      title: "if i could be a constellation",
      artist: "kessoku band",
      cover: "/media/track-cover.svg",
      playedAt: "earlier",
    },
  ],

  // Social & Contact Links
  links: {
    email: "duonganhquan76@gmail.com",
    github: "https://github.com/Lucids727",
    discordUserId: "1137968307350278174",
    discordLabel: "lucids",
    tiktok: "https://www.tiktok.com/@lucids727",
    tiktokHandle: "@lucids727",
  },

  // Pinned TikTok Videos & Fallback Stats
  tiktokStatsFallback: {
    followers: 230,
    likes: 1987,
  },
  tiktokPinnedVideos: [
    {
      id: "7717663446745058567",
      label: "01",
      title: "realistic car driving edit",
      url: "https://www.tiktok.com/@lucids727/video/7717663446745058567",
    },
    {
      id: "7640869602322369800",
      label: "02",
      title: "porsche gt3 rs · attiva",
      url: "https://www.tiktok.com/@lucids727/video/7640869602322369800",
    },
    {
      id: "7640078313012137224",
      label: "03",
      title: "mazda 787b · highway legends",
      url: "https://www.tiktok.com/@lucids727/video/7640078313012137224",
    },
  ],

  // Work & Coursework Cards
  work: [
    {
      slug: "tiktok",
      index: "01 / 03",
      role: "video editor · davinci resolve 20",
      title: "lucids727",
      tagline: "short-form car & motion edits in davinci resolve 20",
      description:
        "a tiktok channel dedicated to tight car edits, speedramped cuts, fusion transitions, layered sfx, and color grades built inside davinci resolve 20.",
      tint: "rgba(224, 108, 142, 0.08)",
      accent: "#E06C8E",
      stats: [
        { label: "software", textValue: "davinci resolve 20" },
        { label: "followers", value: 230, liveMetric: "tiktokFollowers" },
        { label: "likes", value: 1987, liveMetric: "tiktokLikes" },
      ],
      tags: ["davinci resolve 20", "car edits", "fusion", "color grading", "speedramp", "sfx"],
      liveUrl: "https://www.tiktok.com/@lucids727",
      liveLabel: "@lucids727",
      mockupType: "tiktok",
      story: {
        overview:
          "editing short-form car videos on tiktok is my creative reset outside of engineering labs. i love obsessing over beat timing, speedramps, layered sfx, and grade contrast in davinci resolve 20.",
        sections: [
          {
            label: "01 / inspiration",
            heading: "tracks, shots & editors",
            paragraphs: [
              "every edit starts with inspiration. i listen to different tracks until one clicks, try out different camera angles and shots, and study known editors in the car-edit space to see how they time transitions and rhythm.",
            ],
          },
          {
            label: "02 / prep & edit",
            heading: "cutting, tracking & finishing",
            paragraphs: [
              "once the concept is locked, i prep the whole timeline inside davinci resolve 20 by cutting the video to the beat, tracking the car, moving every clip into place, dialing in speedramping, building fusion effects, layering sfx, and finishing with color grading.",
            ],
            bullets: [
              "car tracking & tight beat-synced clip placement",
              "spline speed-ramping & custom fusion effects",
              "layered sfx mixdown & final color grading in resolve 20",
            ],
          },
          {
            label: "03 / what's next",
            heading: "mo-graph, 3d text & smooth motion",
            paragraphs: [
              "for the future, i'm experimenting with motion graphics, 3d text tracked into scenes, and even smoother keyframed animations.",
            ],
          },
        ],
      },
    },
    {
      slug: "uit-coursework",
      index: "02 / 03",
      role: "computer engineering · uit",
      title: "silicon & systems",
      tagline: "c/c++, digital logic & fpga coursework",
      description:
        "second-year computer engineering labs at uit (vnu-hcm) building a strong foundation in c/c++, computer architecture, and rtl/fpga hardware design for a 2027 internship.",
      tint: "rgba(244, 182, 198, 0.14)",
      accent: "#B83E64",
      stats: [
        { label: "year at uit", value: 2, suffix: "nd" },
        { label: "internship target", value: 2027 },
        { label: "core languages", value: 2 },
      ],
      tags: ["c", "c++", "verilog", "fpga", "computer architecture", "ic design"],
      // TODO: Link a specific GitHub repository once published
      liveUrl: "https://github.com/Lucids727",
      liveLabel: "github.com/Lucids727",
      mockupType: "coursework",
      story: {
        overview:
          "at uit (university of information technology, vnu-hcm), my coursework bridges low-level c/c++ programming with how instructions actually move across registers, buses, and logic gates.",
        sections: [
          {
            label: "01 / foundation",
            heading: "thinking close to the metal",
            paragraphs: [
              "writing c and c++ every week teaches memory layout, pointers, bit manipulation, and deterministic performance. those habits carry straight into embedded firmware and hardware verification.",
            ],
          },
          {
            label: "02 / hardware track",
            heading: "digital logic, fpga & ic design",
            paragraphs: [
              "my goal is an engineering internship in 2027 working on fpga prototyping, rtl design, or ic verification.",
            ],
            bullets: [
              "combinational & sequential digital logic design labs",
              "c/c++ data structures, memory management & low-level tooling",
              "exploring verilog/systemverilog simulation & timing analysis",
            ],
          },
          {
            label: "03 / 2027 goal",
            heading: "open for 2027 hardware / embedded internships",
            paragraphs: [
              "building public repositories on github to document labs, small rtl modules, and firmware experiments as i progress through year two and three.",
            ],
          },
        ],
      },
    },
    {
      slug: "english-teaching",
      index: "03 / 03",
      role: "english teacher · ielts 7.5",
      title: "english & ielts",
      tagline: "currently teaching communicative english",
      description:
        "currently teaching communicative english alongside studying engineering at uit, backed by an ielts 7.5 score and open for teaching or tutoring inquiries via email.",
      tint: "rgba(26, 21, 23, 0.04)",
      accent: "#9E3B59",
      stats: [
        { label: "ielts overall", value: 7.5, decimals: 1 },
        { label: "currently teaching", textValue: "communicative english" },
      ],
      tags: ["ielts 7.5", "communicative english", "speaking", "work inquiries"],
      liveUrl: "mailto:duonganhquan76@gmail.com?subject=Communicative%20English%20Inquiry",
      liveLabel: "email for work",
      mockupType: "teaching",
      story: {
        overview:
          "i'm currently teaching communicative english while studying computer engineering at uit, helping students speak naturally, build confidence, and communicate clearly.",
        sections: [
          {
            label: "01 / background",
            heading: "ielts 7.5 & practical communication",
            paragraphs: [
              "achieving an ielts 7.5 band gave me a solid grounding in spoken fluency, pronunciation, and clear structure. those are the same skills i rely on daily when reading datasheets and engineering docs.",
            ],
          },
          {
            label: "02 / classes & approach",
            heading: "communicative english in practice",
            paragraphs: [
              "instead of memorizing rigid scripts, sessions focus on real conversation, natural phrasing, pronunciation tweaks, and low-friction feedback you can actually use.",
            ],
            bullets: [
              "1-on-1 & small group communicative english practice",
              "real-time pronunciation, phrasing & fluency feedback",
              "available for teaching & tutoring inquiries via duonganhquan76@gmail.com",
            ],
          },
        ],
      },
    },
  ] satisfies WorkItem[],

  // Stack Marquee & Categorized Rows
  stack: [
    { name: "c", category: "systems & coursework", short: "C", accent: "#B83E64" },
    { name: "c++", category: "systems & algorithms", short: "C++", accent: "#A33457" },
    { name: "verilog", category: "rtl & hardware description", short: "V", accent: "#9E3B59" },
    { name: "fpga", category: "digital logic & prototyping", short: "FG", accent: "#B83E64" },
    { name: "ic design", category: "hardware architecture track", short: "IC", accent: "#9E3B59" },
    { name: "linux", category: "toolchain & shell", short: "LX", accent: "#3E3237" },
    { name: "git", category: "version control", short: "GT", accent: "#A33457" },
    { name: "davinci resolve 20", category: "edits, color & fusion", short: "DR", accent: "#B83E64" },
    { name: "typescript", category: "web & tooling", short: "TS", accent: "#9E3B59" },
    { name: "next.js", category: "this portfolio", short: "NX", accent: "#1A1517" },
  ] satisfies StackItem[],
};

export type SiteConfig = typeof siteConfig;
