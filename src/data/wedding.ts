export interface WeddingEvent {
  id: string;
  title: string;
  arabicTitle: string;
  subtitle: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  dressCode: string;
  description: string;
  image: string;
  theme: "amber" | "ivory" | "emerald";
  mapUrl: string;
  icsStart: string;
  icsEnd: string;
}

export interface DuaWish {
  id: string;
  message: string;
  timestamp?: string;
}

export interface RomanticScene {
  id: string;
  src: string;
  alt: string;
  tone: "light" | "twilight" | "emerald";
}

/**
 * Central wedding content configuration.
 */
export const WEDDING_DATA = {
  bismillahArabic: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
  bismillahTranslit: "Bismillah ir-Rahman ir-Rahim",
  bismillahMeaning: "In the Name of Allah, the Most Gracious, the Most Merciful",

  couple: {
    groomFirst: "Ajmal",
    groomFull: "Ajmal Fayad",
    groomParents: "S/o Mr. Mohammed Rafeek & Mrs. Sheena R",
    brideFirst: "Sulthana",
    brideFull: "Sulthana Younas",
    brideParents: "D/o Mr. Muhhamed Younus Ali & Mrs. Rasiya Younas",
    monogram: "A & S",
    monogramArabic: "أجمل و سلطانة",
    hashtag: "#AjmalWedsSulthana",
  },

  hero: {
    eventLabel: "Reception of",
    invitationLine:
      "With the blessings of Allah (SWT) and our beloved families, we joyfully invite you to celebrate the reception of",
    dateDisplay: "Monday, 28 Dec 2026",
    dateShortNumbers: "28 · 12 · 2026",
    timeDisplay: "5:00 PM – 7:30 PM",
    locationDisplay: "Thanima Auditorium · Puthucode",
    heroImage: "/images/hero-palace.jpg",
    // ISO timestamp used for the live countdown timer (IST +05:30)
    targetIsoDate: "2026-12-28T17:00:00+05:30",
  },

  romanticScenes: [
    {
      id: "courtyard",
      src: "/images/hero-palace.jpg",
      alt: "Sunlit white marble and gold Moorish wedding courtyard",
      tone: "light",
    },
    {
      id: "lanterns",
      src: "/images/henna-evening.jpg",
      alt: "Twilight Arabian courtyard glowing with golden brass lanterns",
      tone: "twilight",
    },
    {
      id: "nikah",
      src: "/images/nikah-stage.jpg",
      alt: "Draped ivory silk and jasmine floral Nikah pavilion",
      tone: "light",
    },
    {
      id: "walima",
      src: "/images/walima-banquet.jpg",
      alt: "Royal emerald and burnished gold Walima banquet hall",
      tone: "emerald",
    },
  ] satisfies RomanticScene[],

  quranVerse: {
    arabic:
      "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
    translation:
      "And of His signs is that He created for you from yourselves mates that you may find tranquility in them; and He placed between you affection and mercy.",
    reference: "Surah Ar-Rum · 30:21",
  },

  events: [
    {
      id: "reception",
      title: "Wedding Reception",
      arabicTitle: "حفل الاستقبال",
      subtitle: "Reception of Ajmal Fayad & Sulthana Younas",
      date: "Monday, 28 December 2026",
      time: "5:00 PM – 7:30 PM",
      venue: "Thanima Auditorium",
      address: "Puthucode, Kerala",
      dressCode: "Ivory, Champagne Gold & Festive Modest Elegance",
      description:
        "Join us with your warm presence and sincere Duas as we celebrate the wedding reception of Ajmal Fayad and Sulthana Younas.",
      image: "/images/walima-banquet.jpg",
      theme: "ivory",
      mapUrl: "https://maps.google.com/?q=Thanima+Auditorium+Puthucode",
      icsStart: "20261228T170000",
      icsEnd: "20261228T193000",
    },
  ] satisfies WeddingEvent[],

  gallery: [
    {
      id: "g1",
      src: "/images/hero-palace.jpg",
      title: "The Ivory Archway",
      caption: "Golden hour alabaster pavilion framed with jasmine & white roses",
    },
    {
      id: "g2",
      src: "/images/nikah-stage.jpg",
      title: "Sanctuary of Peace",
      caption: "Draped silk & intricate gold mashrabiya lattice",
    },
    {
      id: "g3",
      src: "/images/henna-evening.jpg",
      title: "Lantern Glow",
      caption: "Warm amber glow, brass trays & twilight palms",
    },
    {
      id: "g4",
      src: "/images/walima-banquet.jpg",
      title: "Grand Reception",
      caption: "Candlelit reception tables & Moroccan brass chandeliers",
    },
  ],

  venueDetails: {
    complexName: "Thanima Auditorium",
    address: "Puthucode",
    fullLocation: "Thanima Auditorium, Puthucode",
    qrImage: "/images/location-qr.png",
    mapUrl: "https://maps.google.com/?q=Thanima+Auditorium+Puthucode",
  },

  initialDuas: [
    {
      id: "d1",
      message:
        "Barakallahu lakuma wa baraka alaykuma wa jama'a baynakuma fi khayr. May Allah fill your home with endless light and Barakah.",
    },
    {
      id: "d2",
      message:
        "May your hearts always find tranquility in each other, and may every chapter ahead be blessed with mercy and joy.",
    },
    {
      id: "d3",
      message:
        "Wishing Ajmal & Sulthana a lifetime of faith, laughter, and beautiful memories together, Ameen.",
    },
  ] satisfies DuaWish[],
};
