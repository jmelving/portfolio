/**
 * ╔══════════════════════════════════════════════╗
 * ║         CURIOSITIES - CONTENT DATA           ║
 * ║  Edit this file to update all page content.  ║
 * ╚══════════════════════════════════════════════╝
 *
 * HOW TO USE:
 *  - Set  enabled: true   to show a section
 *  - Set  enabled: false  to hide a section
 *  - Edit stats, text, gallery items freely
 *  - Gallery items: add { src, title, sub, desc } objects to the items array
 *  - For spotify: paste your embed src into spotifyEmbedSrc
 */

const CURIOSITIES_DATA = {

  /* ─── SITE META ─────────────────────────────── */
  site: {
    author:    "Jona Melvin Grobe",
    role:      "Technical Artist",
    location:  "Austria",
    year:      "2025",
    backHref:  "../",
    backLabel: "Home",
  },

  /* ─── CLOSING LINE (after all chapters) ─────── */
  outro: `All of these fascinations feed back into my work, helping me stay connected to being an artist, while building the tools to empower me at the same time.`,

  /* ─── HERO ──────────────────────────────────── */
  hero: {
    eyebrow:    "Beyond the Brief",
    titleLine1: "Curio-",
    titleLine2: "sities.",
    desc: `The work that doesn't fit a showreel. Music I make alone at night,
objects I pull out of a printer at 2am, games I build for the joy of
building, and frames I collect when
I forget to leave the camera at home.`,
    tags: ["Music", "3D Printing", "Game Development", "ComfyUI & AI", "Photography"],
    ghostChar: "∞",
  },

  /* ─── SECTIONS ───────────────────────────────
   * Each section has:
   *   id        – used for anchor links + side-rail
   *   enabled   – true/false toggle
   *   num       – chapter number label
   *   navLabel  – short label shown in side rail
   *   title     – two-part title (plain + italic)
   *   subtitle  – small monospaced subtitle below title
   *   ghostChar – large decorative background character
   *   intro     – paragraph shown at top of section
   *   pullQuote – optional { text, cite }
   *   stats     – optional array of { num, label }
   *   spotifyEmbedSrc – optional Spotify iframe src (music section)
   *   featureCard – optional { imgSrc, imgAlt, eyebrow, titlePlain, titleItalic, desc }
   *   gallery   – optional { cols: 3|4, items: [...] }
   *   gameCards – optional array of { imgSrc, imgAlt, tag, title, desc }
   * ─────────────────────────────────────────── */
  sections: [

    /* ══ 01 · MUSIC ═══════════════════════════ */
    {
      id:       "music",
      enabled:  true,
      navLabel: "Music",
      num:      "01",
      titlePlain:  "Music &",
      titleItalic: "Visuals.",
      subtitle: "Music Videos · Editing · Sound Design",
      ghostChar: "♩",

      intro: `I like bringing music and visuals together: cutting to the beat, making the
image work with the sound. That's what I enjoy most.`,

      /* spotifyEmbedSrc: "",  ← nothing to show yet */

      /* stats: [],  ← nothing to claim yet */
    },

    /* ══ YOUTUBE · EXPLAINING & SHARING ════════ */
    {
      id:       "youtube",
      enabled:  true,
      navLabel: "YouTube",
      num:      "02",
      titlePlain:  "Explaining &",
      titleItalic: "Sharing.",
      subtitle: "Houdini Tutorials · Setup Guides · Shorts",
      ghostChar: "▷",

      intro: `I really like explaining things. Often when I searched for a solution, I didn’t
find one, so once I’ve figured something out, I share it on YouTube for the next person
looking.`,

      textParagraphs: [
        `<a href="https://www.youtube.com/@jmeIving" target="_blank" rel="noopener">youtube.com/@jmelving</a>`,
      ],
    },

    /* ══ 02 · CRAFTING ════════════════════════ */
    {
      id:       "printing",
      enabled:  true,
      navLabel: "Crafting",
      num:      "02",
      titlePlain:  "Crafting &",
      titleItalic: "Making.",
      subtitle: "3D Printing · Clay · Wood",
      ghostChar: "◈",

      intro: `I love seeing digital ideas turn into real objects. The downside: more PLA
than I'll use in a lifetime.`,
    },

    /* ══ 03 · INTERACTIVE LOGIC SYSTEMS ══════ */
    {
      id:       "games",
      enabled:  true,
      navLabel: "Games",
      num:      "03",
      titlePlain:  "Interactive Logic",
      titleItalic: "Systems.",
      subtitle: "VR · Game Dev · Simulations",
      ghostChar: "▶",

      intro: `I like building a set of rules and then watching people play with it
in ways I didn't expect, in VR, in games or in playful ways of learning.`,

      /* pullQuote: {
        text: `"Real-time rendering is the one place where the audience gets to decide the camera."`,
        cite: "— on why game development is a different kind of interesting",
      }, */

      /* gameCards: [
        {
          imgSrc: "./img/games/vr_game.webp",
          imgAlt: "VR Game",
          tag:    "VR · Unreal Engine",
          title:  "VR Game",
          desc:   `A virtual reality experience built in Unreal Engine. Focused on spatial storytelling
and presence -the feeling that the world pushes back when you touch it.`,
        },
        {
          imgSrc: "./img/games/walle_game.webp",
          imgAlt: "Wall-E Game",
          tag:    "Fan Project · Game Dev",
          title:  "Wall&#8209;E",
          desc:   `A fan-made Wall-E game exploring how cinematic animation and game mechanics can
coexist. An excuse to model Wall-E and make him roll around a wasteland.`,
        },
      ], */
    },

    /* ══ 04 · COMFYUI & AI ════════════════════ */
    {
      id:       "ai",
      enabled:  false,   // hidden for now (2026-12), to be reworked
      navLabel: "AI",
      num:      "04",
      titlePlain:  "ComfyUI &",
      titleItalic: "AI.",
      subtitle: "ComfyUI · MCP · Node Pipelines · Experimentation",
      ghostChar: "⬡",

      intro: `I’m always looking for ways to work more efficiently without cutting corners.
ComfyUI is one of many tools I use to explore where AI fits into my workflow and
where it doesn’t. What interests me most is making things possible that weren’t
before, like creating a usable depth map from a single image or stumbling across
something I wouldn’t have thought of myself.`,
    },

    /* ══ 05 · PHOTOGRAPHY ═════════════════════ */
    {
      id:       "photography",
      enabled:  false,
      navLabel: "Photo",
      num:      "05",
      titlePlain:  "Photo-",
      titleItalic: "graphy.",
      subtitle: "35mm · Digital · Street · Light",
      ghostChar: "○",

      intro: `Photography taught me more about lighting than any rendering textbook. The constraint of
working with what's already there. No HDRI to swap, no light rig to reposition,
makes you read a scene differently. I shoot when something is worth keeping.`,

      gallery: {
        cols: 4,
        subHeading: "",
        subTitle:   "",
        items: [
          { src: "./img/photo/photo_01.webp", title: "Untitled 01", sub: "2024 · Street",       desc: "" },
          { src: "./img/photo/photo_02.webp", title: "Untitled 02", sub: "2024 · Light",        desc: "" },
          { src: "./img/photo/photo_03.webp", title: "Untitled 03", sub: "2023 · Architecture", desc: "" },
          { src: "./img/photo/photo_04.webp", title: "Untitled 04", sub: "2023 · Portrait",     desc: "" },
          { src: "./img/photo/photo_05.webp", title: "Untitled 05", sub: "2024 · Nature",       desc: "" },
          { src: "./img/photo/photo_06.webp", title: "Untitled 06", sub: "2024 · Night",        desc: "" },
          { src: "./img/photo/photo_07.webp", title: "Untitled 07", sub: "2023 · Travel",       desc: "" },
          { src: "./img/photo/photo_08.webp", title: "Untitled 08", sub: "2024 · Colour",       desc: "" },
        ],
      },
    },

  ], /* end sections */

}; /* end CURIOSITIES_DATA */