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

export interface StoryChapter {
  id: string;
  phase: string;
  title: string;
  dateLabel: string;
  narrative: string;
  image: string;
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
 * Replace any placeholder names, dates, venues, or image paths here.
 */
export const WEDDING_DATA = {
  bismillahArabic: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
  bismillahTranslit: "Bismillah ir-Rahman ir-Rahim",
  bismillahMeaning: "In the Name of Allah, the Most Gracious, the Most Merciful",

  couple: {
    groomFirst: "Ajmal",
    groomFull: "Ajmal Fayad",
    groomParents: "Son of Mr. Fayad & Mrs. Fayad",
    brideFirst: "Sulthana",
    brideFull: "Sulthana Younas",
    brideParents: "Daughter of Mr. Younas & Mrs. Younas",
    monogram: "A & S",
    monogramArabic: "أجمل و سلطانة",
    hashtag: "#AjmalWedsSulthana",
  },

  hero: {
    invitationLine:
      "With the blessings of Allah (SWT) and our beloved families, we joyfully invite you to celebrate the sacred union of",
    dateDisplay: "Saturday, March 27, 2027",
    hijriDateDisplay: "19 Shawwal 1448 AH",
    locationDisplay: "Al-Qasr Grand Pavilion · Dubai, UAE",
    heroImage: "/images/hero-palace.jpg",
    // ISO timestamp used for the live countdown timer
    targetIsoDate: "2027-03-27T11:00:00+04:00",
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

  story: [
    {
      id: "destiny",
      phase: "Chapter I",
      title: "Written in Qadr",
      dateLabel: "The First Greeting",
      narrative:
        "What began as an introduction guided by family prayers and quiet sincerity soon blossomed into effortless warmth, shared faith, and a deep sense of peace.",
      image: "/images/hero-palace.jpg",
    },
    {
      id: "families",
      phase: "Chapter II",
      title: "Two Families, One Dua",
      dateLabel: "The Blessing",
      narrative:
        "Over cardamom coffee, warm dates, and joyful laughter, both families gathered to recite Al-Fatihah and bless a bond built on respect, kindness, and gratitude.",
      image: "/images/henna-evening.jpg",
    },
    {
      id: "promise",
      phase: "Chapter III",
      title: "A Promise in Gold & Ivory",
      dateLabel: "The Engagement",
      narrative:
        "Under golden desert lanterns, promises were exchanged with heartfelt prayers for Barakah, lifelong companionship, and a home filled with light.",
      image: "/images/nikah-stage.jpg",
    },
    {
      id: "forever",
      phase: "Chapter IV",
      title: "The Sacred Nikah Awaits",
      dateLabel: "March 2027",
      narrative:
        "Now we count down the days until we say Qubool Hai surrounded by the people we cherish most across three radiant nights of celebration.",
      image: "/images/walima-banquet.jpg",
    },
  ] satisfies StoryChapter[],

  events: [
    {
      id: "henna",
      title: "Laylat Al-Henna",
      arabicTitle: "ليلة الحناء",
      subtitle: "Mehndi & Lantern Courtyard Evening",
      date: "Friday, March 26, 2027",
      time: "6:30 PM – 10:30 PM",
      venue: "Al-Noor Courtyard Pavilion",
      address: "Jumeirah Palm Crescent, Gate 4",
      dressCode: "Warm Amber, Ivory & Gold Traditional Attire",
      description:
        "An intimate twilight gathering glowing with Moroccan brass lanterns, intricate henna artistry, oud melodies, and Arabian sweets under the stars.",
      image: "/images/henna-evening.jpg",
      theme: "amber",
      mapUrl: "https://maps.google.com/?q=Dubai+UAE",
      icsStart: "20270326T183000",
      icsEnd: "20270326T223000",
    },
    {
      id: "nikah",
      title: "The Sacred Nikah",
      arabicTitle: "عقد النكاح",
      subtitle: "Vows, Khutbah & Family Blessings",
      date: "Saturday, March 27, 2027",
      time: "11:00 AM – 2:00 PM",
      venue: "Al-Qasr Marble Masjid & Atrium",
      address: "Royal Oasis Boulevard, Pavilion West",
      dressCode: "Pure White, Cream & Champagne Gold (Modest Elegance)",
      description:
        "Join us for the sacred Nikah ceremony as Ajmal and Sulthana unite in faith with the recitation of the Khutbah, heartfelt Duas, and traditional lunch hospitality.",
      image: "/images/nikah-stage.jpg",
      theme: "ivory",
      mapUrl: "https://maps.google.com/?q=Dubai+UAE",
      icsStart: "20270327T110000",
      icsEnd: "20270327T140000",
    },
    {
      id: "walima",
      title: "Grand Walima Banquet",
      arabicTitle: "حفل الوليمة",
      subtitle: "Royal Candlelit Reception Dinner",
      date: "Sunday, March 28, 2027",
      time: "7:00 PM – 11:30 PM",
      venue: "Al-Qasr Emerald Ballroom",
      address: "Royal Oasis Boulevard, Grand Hall",
      dressCode: "Deep Emerald, Ivory & Burnished Gold Formal",
      description:
        "An opulent candlelit Walima feast celebrating the newlyweds with gourmet Middle Eastern cuisine, floral arches, and joyful family memories.",
      image: "/images/walima-banquet.jpg",
      theme: "emerald",
      mapUrl: "https://maps.google.com/?q=Dubai+UAE",
      icsStart: "20270328T190000",
      icsEnd: "20270328T233000",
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
      caption: "Draped silk & intricate gold mashrabiya lattice for the Nikah",
    },
    {
      id: "g3",
      src: "/images/henna-evening.jpg",
      title: "Lanterns of Laylat Al-Henna",
      caption: "Warm amber glow, brass trays & twilight desert palms",
    },
    {
      id: "g4",
      src: "/images/walima-banquet.jpg",
      title: "The Emerald Walima",
      caption: "Candlelit reception tables & Moroccan brass chandeliers",
    },
  ],

  venueDetails: {
    city: "Dubai, United Arab Emirates",
    complexName: "Al-Qasr Royal Oasis Estate",
    address: "Royal Oasis Boulevard, Jumeirah Crescent, Dubai",
    conciergeNote:
      "Valet parking, dedicated prayer halls (Musalla) for brothers and sisters, and family seating areas are arranged across all three celebrations.",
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
