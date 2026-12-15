export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  caption: string;
  width: number;
  height: number;
}

export const PETRA_HERO_IMAGE =
  "https://pub-c9783e5602224308ad693dd86c0c0ed0.r2.dev/images%20ppp.jpg";

export const PETRA_YOUTUBE_EMBED_URL =
  "https://www.youtube.com/embed/SZ5JjLdzQ1o";

export const PETRA_DESCRIPTION_PARAGRAPHS: readonly string[] = [
  "Petra, also known as the Rose-Red City, is one of Jordan’s most extraordinary historical treasures and one of the New Seven Wonders of the World.",
  "Hidden among the dramatic mountains of southern Jordan, Petra was once the thriving capital of the Nabataean Kingdom. The city is famous for its magnificent buildings carved directly into pink and red sandstone cliffs, showcasing the incredible architectural skills of the Nabataeans.",
  "Its most iconic landmark is Al-Khazneh, also known as The Treasury, a breathtaking monument that welcomes visitors with its detailed facade and impressive architecture.",
  "Beyond The Treasury, visitors can explore the ancient Royal Tombs, the Monastery, the Siq, and countless archaeological wonders.",
  "Petra is more than just an archaeological site; it is a journey through history, culture, and the remarkable creativity of an ancient civilization.",
];

export const PETRA_GALLERY_PHOTOS: readonly GalleryPhoto[] = [
  {
    id: "siq-glimpse",
    src: "https://pub-c9783e5602224308ad693dd86c0c0ed0.r2.dev/images%20ppp.jpg",
    alt: "View of Al-Khazneh (The Treasury) glimpsed through the narrow rose-red sandstone walls of The Siq in Petra, Jordan",
    title: "Through The Siq to Al-Khazneh",
    subtitle: "The Canyon Approach",
    caption:
      "Towering rose-red sandstone cliffs part at the end of the 1.2-kilometer Siq gorge to reveal the sunlit facade of Al-Khazneh.",
    width: 452,
    height: 678,
  },
  {
    id: "al-khazneh-facade",
    src: "https://pub-c9783e5602224308ad693dd86c0c0ed0.r2.dev/images.webp",
    alt: "Full architectural view of Al-Khazneh (The Treasury) carved into rose-red sandstone cliffs in Petra, Jordan",
    title: "Al-Khazneh – The Treasury",
    subtitle: "Nabataean Rock-Cut Masterpiece",
    caption:
      "Carved directly into sheer pink-ochre sandstone over two millennia ago, The Treasury blends Hellenistic symmetry with Nabataean artistry.",
    width: 330,
    height: 398,
  },
];

export interface LandmarkHighlight {
  label: string;
  sub: string;
  image: string;
  alt: string;
  width: number;
  height: number;
}

export const PETRA_LANDMARKS: readonly LandmarkHighlight[] = [
  {
    label: "Al-Khazneh",
    sub: "The Treasury",
    image:
      "https://pub-c9783e5602224308ad693dd86c0c0ed0.r2.dev/Al-khazneh.jpg",
    alt: "Al-Khazneh (The Treasury) illuminated by candlelight at night in Petra, Jordan",
    width: 547,
    height: 365,
  },
  {
    label: "The Siq",
    sub: "Canyon Entrance",
    image: "https://pub-c9783e5602224308ad693dd86c0c0ed0.r2.dev/al-siq.jpg",
    alt: "Glowing rose-red sandstone canyon walls inside The Siq in Petra, Jordan",
    width: 547,
    height: 365,
  },
  {
    label: "Ad-Deir",
    sub: "The Monastery",
    image: "https://pub-c9783e5602224308ad693dd86c0c0ed0.r2.dev/Adeer.jpg",
    alt: "Ad-Deir (The Monastery) framed through a natural sandstone arch in Petra, Jordan",
    width: 714,
    height: 429,
  },
  {
    label: "Royal Tombs",
    sub: "Cliff Facades",
    image:
      "https://pub-c9783e5602224308ad693dd86c0c0ed0.r2.dev/Royal-tombs.jpg",
    alt: "Ancient Royal Tombs carved into towering sandstone cliffs in Petra, Jordan",
    width: 547,
    height: 365,
  },
];

export const NAV_LINKS = [
  { label: "Home", href: "#home", id: "home" },
  { label: "About Petra", href: "#about", id: "about" },
  { label: "Video", href: "#video", id: "video" },
  { label: "Gallery", href: "#gallery", id: "gallery" },
] as const;
