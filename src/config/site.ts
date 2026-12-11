export interface WorkStat {
  label: string;
  value: number;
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

export const siteConfig = {
  handle: "lucids",
  displayName: "Lucids",
  jpStamp: "桜",
  title: "lucids. — computer engineering & sakura",
  description:
    "19yo second-year Computer Engineering student at UIT (VNU-HCM). Into C/C++, FPGA & IC design, cars, video editing, and teaching English.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://lucids-portfolio.vercel.app",

  // Hero & About
  oneLiner:
    "computer engineering student at uit, into c/c++, fpga & hardware design.",
  about:
    "19 and in my second year at uit (vnu-hcm) around ho chi minh city, looking ahead to a hardware or embedded internship in 2027. outside of coursework i teach english part-time (ielts 7.5), edit car & gadget reels, and tinker with whatever tech lands on my desk.",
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

  // Music Player
  music: {
    title: "seisyun complex",
    artist: "kessoku band",
    src: "/media/music.mp3",
    // TODO: Swap with custom album artwork if you'd like
    cover: "/media/seisyun-cover.svg",
  },

  // Social & Contact Links
  links: {
    email: "duonganhquan76@gmail.com",
    github: "https://github.com/Lucids727",
    discordUserId: "1137968307350278174",
    discordLabel: "lucids",
    tiktok: "https://www.tiktok.com/@lucids727",
    tiktokHandle: "@lucids727",
  },

  // Pinned TikTok Videos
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
        "a tiktok channel dedicated to tight car edits, velocity-synced cuts, fusion transitions, and color grades built inside davinci resolve 20.",
      tint: "rgba(224, 108, 142, 0.08)",
      accent: "#E06C8E",
      stats: [
        { label: "editor", value: 20, prefix: "dr " },
        { label: "pinned edits", value: 3 },
        { label: "timeline", value: 60, suffix: "fps" },
      ],
      tags: ["davinci resolve 20", "car edits", "fusion", "color grading", "velocity"],
      liveUrl: "https://www.tiktok.com/@lucids727",
      liveLabel: "@lucids727",
      mockupType: "tiktok",
      story: {
        overview:
          "editing short-form car videos on tiktok is my creative reset outside of engineering labs — obsessing over beat timing, speed curves, and grade contrast in davinci resolve 20.",
        sections: [
          {
            label: "01 / concept",
            heading: "cars, rhythm, and pacing",
            paragraphs: [
              "every edit starts with the track. whether it is a 787b rotary scream, a porsche gt3 rs pull, or a bass drop, locking cuts and velocity curves to micro-beats makes a 9:16 edit hit cleanly.",
              "i cut and grade inside davinci resolve 20 — dialing in halation, crisp highlights, and clean motion blur so every frame feels intentional.",
            ],
          },
          {
            label: "02 / workflow",
            heading: "cut, fusion, color, fairlight",
            paragraphs: [
              "keeping everything inside one resolve 20 pipeline lets me move straight from spline speed-ramps to fusion camera shakes and audio stems without round-tripping.",
            ],
            bullets: [
              "keyframed velocity & optical-flow speed ramps in resolve 20",
              "custom fusion transitions, glow & subtle film halation",
              "color-managed grades tuned for mobile oled playback",
            ],
          },
          {
            label: "03 / what's next",
            heading: "sharper timelines",
            paragraphs: [
              "experimenting with deeper 3d camera tracking in fusion and mixing irl car shoots with clean 60fps sim/game edits.",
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
              "writing c and c++ every week teaches memory layout, pointers, bit manipulation, and deterministic performance — habits that carry straight into embedded firmware and hardware verification.",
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
      role: "part-time tutor · ielts 7.5",
      title: "english & ielts",
      tagline: "clear communication across technical & everyday english",
      description:
        "teaching english part-time while studying engineering at uit — turning my ielts 7.5 score into structured speaking, writing, and listening drills for students.",
      tint: "rgba(26, 21, 23, 0.04)",
      accent: "#9E3B59",
      stats: [
        { label: "ielts overall", value: 7.5, decimals: 1 },
        { label: "core skills", value: 4 },
        { label: "active role", value: 1, suffix: "x pt" },
      ],
      tags: ["ielts 7.5", "part-time teaching", "speaking", "academic writing"],
      mockupType: "teaching",
      story: {
        overview:
          "teaching english part-time keeps me sharp outside engineering labs. breaking down grammar, pronunciation, and essay structure for learners has also made me a much clearer technical communicator.",
        sections: [
          {
            label: "01 / credentials",
            heading: "ielts 7.5 & practical fluency",
            paragraphs: [
              "achieving an ielts 7.5 band gave me a structured framework for academic writing, rapid reading comprehension, and natural spoken fluency — skills i use daily when reading datasheets and engineering docs.",
            ],
          },
          {
            label: "02 / teaching style",
            heading: "structured feedback, low friction",
            paragraphs: [
              "instead of memorizing templates, sessions focus on repeatable sentence patterns, real-time pronunciation tweaks, and honest feedback.",
            ],
            bullets: [
              "1-on-1 & small group speaking practice with live corrections",
              "clear breakdown of task 1 & task 2 essay structure",
              "listening & note-taking strategies for timed exams",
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
