// Helper to build clean inline SVG gradient placeholders so the gallery always
// looks lovely out of the box with zero broken image requests or build issues.
// Replace any `imageUrl` below with "/assets/photo1.jpg" (placed in `public/assets/`)
// or a direct image URL when you are ready to add your own photos.
function createGradientPlaceholder(from, via, to, glow, label) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${from}" />
          <stop offset="52%" stop-color="${via}" />
          <stop offset="100%" stop-color="${to}" />
        </linearGradient>
        <radialGradient id="orb" cx="50%" cy="42%" r="42%">
          <stop offset="0%" stop-color="${glow}" stop-opacity="0.85" />
          <stop offset="55%" stop-color="${glow}" stop-opacity="0.18" />
          <stop offset="100%" stop-color="${glow}" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="url(#bg)" />
      <circle cx="400" cy="250" r="240" fill="url(#orb)" />
      <path d="M400 296s-28-18-28-38a16 16 0 0 1 28-10.5A16 16 0 0 1 428 258c0 20-28 38-28 38z" fill="#fff7ed" opacity="0.92" />
      <circle cx="155" cy="128" r="2.5" fill="#fff" opacity="0.7" />
      <circle cx="645" cy="112" r="3" fill="#fff" opacity="0.75" />
      <circle cx="565" cy="195" r="2" fill="#fff" opacity="0.6" />
      <circle cx="240" cy="185" r="2" fill="#fff" opacity="0.55" />
      <text x="400" y="395" text-anchor="middle" fill="#fff7ed" font-family="Georgia, serif" font-size="24" letter-spacing="4" opacity="0.92">
        ${label}
      </text>
      <text x="400" y="430" text-anchor="middle" fill="#ffe4e6" font-family="sans-serif" font-size="13" letter-spacing="2" opacity="0.7">
        SAKSHI &amp; PRATHAMESH
      </text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const CONFIG = {
  coupleNames: 'Sakshi & Prathamesh',
  welcomeText: 'Welcome Sakshi & Prathamesh',
  skyGreeting: 'HAPPY NEW YEAR Prathamesh ♥',

  // Place your audio file at `public/assets/our-song.mp3` (or paste a direct MP3 URL).
  // If the file is missing or cannot load, MusicPlayer falls back cleanly to a gentle
  // built-in ambient melody so there are no broken playback errors.
  songUrl: '/assets/our-song.mp3',
  songMeta: {
    title: 'Our Song',
    artist: 'Sakshi & Prathamesh',
    fallbackTitle: 'Island Lullaby',
    fallbackNote: 'Playing gentle built-in ambient melody',
  },

  bonfireSong: {
    title: 'Tum Ho Toh - Saiyaara',
    youtubeId: 'rOUuGvJkBrQ',
    fallbackAudioUrl: '/assets/our-song.mp3',
  },

  danceSong: {
    title: 'Tum Ho Toh - Couple Dance',
    youtubeId: '9sEOSCTpdFU',
  },

  yearLabel: '2027',
  countdownTarget: '2027-01-01T00:00:00+05:30',
  tagline: 'Our Little Island',
  welcomeSubtitle:
    'A quiet corner of the ocean built just for us — full of warm lights, shared memories, and wishes for the year ahead.',
  enterButton: 'Step Onto the Island',

  loveLetter: {
    title: 'To My Dearest Prathamesh',
    date: 'December 31 · Waiting for Midnight',
    greeting: 'My dearest Prathamesh,',
    message: `As the last hours of this year gently fade into midnight, all I can think about is how grateful I am to walk into another year with you by my side.

Every ordinary day somehow turned luminous with you in it — your calm voice after a long day, the way you make me laugh when I least expect it, and the quiet comfort of simply knowing you are mine. With you, even the smallest moments feel like memories I want to keep forever.

So I dreamed up this tiny island just for the two of us — with a lighthouse to remind us we will always find our way back to each other, a warm bonfire for every wish we are still chasing, a pavilion filled with our favorite chapters, and a pier where we can release glowing lanterns into the new year sky.

Here is to more late-night talks, unhurried sunsets, spontaneous adventures, silly photos, and a lifetime of loving you a little more each day. Happy New Year, my love. No matter where 2027 takes us, my favorite place in the whole world will always be right next to you.`,
    closing: 'Forever and always yours,',
    signature: 'Sakshi ♥',
    postscript: 'P.S. Release a lantern from the Wishing Pier so we can send our wishes up into the stars together.',
  },

  // Save your 12 photos inside `public/assets/` as photo1.jpg .. photo12.jpg
  // (or update each `imageUrl` below to match your file names / direct links).
  galleryTitle: 'Our 360° Memory Dome',
  gallerySubtitle: 'Save photo1.jpg .. photo12.jpg inside public/assets/ to fill all 12 frames.',
  galleryPhotos: [
    {
      id: 1,
      title: 'Blue & Black Magic',
      caption: 'Simple moments together that always turn into my favorite memories.',
      imageUrl: '/assets/photo1.jpg',
    },
    {
      id: 2,
      title: 'Brightest Smiles',
      caption: 'That effortless smile of ours whenever we are side by side.',
      imageUrl: '/assets/photo2.jpg',
    },
    {
      id: 3,
      title: 'Cozy Sunshine',
      caption: 'Yellow checks, warm smiles, and the comfort of simply being right here together.',
      imageUrl: '/assets/photo3.jpg',
    },
    {
      id: 4,
      title: 'Always Home',
      caption: 'No fancy backdrop needed — right beside you is already my favorite place.',
      imageUrl: '/assets/photo4.jpg',
    },
    {
      id: 5,
      title: 'Warmth & Calm',
      caption: 'Cheek to cheek in our favorite cozy corner — peaceful, simple, and endlessly ours.',
      imageUrl: '/assets/photo5.jpg',
    },
    {
      id: 6,
      title: 'Colors of Us',
      caption: 'Holi colors on our cheeks, laughter everywhere, and life feeling twice as bright with you.',
      imageUrl: '/assets/photo6.jpg',
    },
    {
      id: 7,
      title: 'Morning Journeys',
      caption: 'Every little road trip and morning outing feels special when I travel beside you.',
      imageUrl: '/assets/photo7.jpg',
    },
    {
      id: 8,
      title: 'Silly & Sweet',
      caption: 'Soft smiles, silly moods, and the sweetest memories we keep collecting.',
      imageUrl: '/assets/photo8.jpg',
    },
    {
      id: 9,
      title: 'Festive Magic',
      caption: 'All dressed up in royal blue and peach — my favorite celebration is always you.',
      imageUrl: '/assets/photo9.jpg',
    },
    {
      id: 10,
      title: 'Cafe Celebrations',
      caption: 'Good food, warm lights, and the happiest date moments under the bunting.',
      imageUrl: '/assets/photo10.jpg',
    },
    {
      id: 11,
      title: 'Our Favorite Dance',
      caption: 'Hand in hand, spinning through celebrations and making every moment feel like a movie.',
      imageUrl: '/assets/photo11.jpg',
    },
    {
      id: 12,
      title: 'Into 2027 Together',
      caption: 'Our favorite chapters are still ahead — and I cannot wait to live every single one with you.',
      imageUrl: '/assets/photo12.jpg',
    },
  ],

  zones: [
    {
      id: 'cruise',
      label: 'Cruise Dock',
      shortLabel: 'Cruise',
      title: 'Cruise Dock',
      eyebrow: 'Moonlit Ocean Pier',
      description:
        'Step onto the glowing boat deck with Sakshi & Prathamesh for a scenic sail around our island.',
      actionLabel: 'BOARD THE CRUISE',
      actionType: 'cruise',
      accent: 'cyan',
    },
    {
      id: 'gallery',
      label: 'Love Gallery',
      shortLabel: 'Gallery',
      title: 'The Love Gallery',
      eyebrow: 'Glowing Photo Room',
      description:
        'Step inside the cozy pavilion filled with our framed memories and fairy lights.',
      actionLabel: 'Enter Love Gallery',
      actionType: 'gallery',
      accent: 'amber',
    },
    {
      id: 'bonfire',
      label: 'Bonfire & Song',
      shortLabel: 'Bonfire',
      title: 'Bonfire & Song Spot',
      eyebrow: 'Warm Glow & Screen',
      description:
        'Sit together by the crackling fire facing the glowing media screen as our song plays.',
      actionLabel: 'Play Our Song',
      actionType: 'music',
      accent: 'orange',
    },
    {
      id: 'letter',
      label: 'Love Letter',
      shortLabel: 'Letter',
      title: 'Personal Love Letter',
      eyebrow: 'Floating Envelope Pedestal',
      description:
        'A glowing wax-sealed envelope floating above the marble pedestal, written just for New Year’s Eve.',
      actionLabel: 'Read the Letter',
      actionType: 'letter',
      accent: 'rose',
    },
    {
      id: 'dancefloor',
      label: 'Dance Floor',
      shortLabel: 'Dance',
      title: 'Neon Dance Floor',
      eyebrow: 'Neon Arch & Pulsing Tiles',
      description:
        'Colorful pulsing neon tiles beneath a glowing arch — step onto the floor and dance together.',
      actionLabel: 'Dance together',
      actionType: 'dance',
      accent: 'pink',
    },
    {
      id: 'ferriswheel',
      label: 'Sky Swing',
      shortLabel: 'Swing',
      title: 'Sky Swing / Ferris Wheel',
      eyebrow: 'Above the Ocean',
      description:
        'Ride together inside a softly glowing cabin with panoramic views of the island and fireworks.',
      actionLabel: 'Ride Swing',
      actionType: 'ferriswheel',
      accent: 'violet',
    },
    {
      id: 'heart',
      label: 'Heart Ring',
      shortLabel: 'Hug',
      title: 'Heart Hug Zone',
      eyebrow: 'Glowing Pink Ring',
      description:
        'Step inside the glowing pink heart ring for a warm embrace surrounded by floating hearts.',
      actionLabel: 'Hug in the heart',
      actionType: 'hug',
      accent: 'rose',
    },
  ],
};
