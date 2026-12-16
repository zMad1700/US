import { ARTWORK } from '../assets/artwork';
import nightHeart from '../assets/night-heart.jpg';
import { ARCHIVE_CONFIG } from './archiveConfig';
import { PLAYLIST_TRACKS } from './musicData';

/**
 * NIGHT MODE ("After Dark / Night Bond") STARTER DATASET
 * Mirrors the exact schema and item counts of the Twilight archive
 * (12 Polaroids, 5 Timeline Chapters, 7 Memories, 5 Letters, 4 Secrets, 4 Gifts, 5 Quiz, 4 Songs)
 * while keeping nightlife, late-night drives, and stargazing memories separate.
 */
export const NIGHT_CONFIG = {
  siteTitle: 'Our Midnight Archive',
  tagline: 'After Dark. Just Us.',
  heroQuote:
    'Where late-night drives, neon city walks, stargazing talks, and midnight secrets live beneath one sky.',
  recipientName: 'My Midnight Favorite',
  senderName: 'Yours Under the Stars',
  heroImage: nightHeart,
  relationshipStartDate: ARCHIVE_CONFIG.relationshipStartDate,
  nextAnniversaryDate: ARCHIVE_CONFIG.nextAnniversaryDate,
  anniversaryLabel: 'Midnight Milestone',
  anniversaryAutoRepeat: true,
  anniversaryPhoto: '',
  secretPasscode: 'MIDNIGHT',
  secretPasscodeHint: 'Try our night-bond word: MIDNIGHT',
  scrapbookNoteHeadline: 'Beneath the same midnight sky ♥',
  scrapbookNoteBody:
    'Pin your nightlife adventures, midnight coffee runs, late drives, and quiet talks after dark—separate from our twilight archive.',
  customHeroImage: '',
};

export const NIGHT_TIMELINE_MILESTONES = [
  {
    id: 'night-ms-1',
    chapter: 'Midnight I',
    dateLabel: 'Sample Night — After Hours',
    title: 'Our First Late-Night Talk',
    description:
      'Add the story of the first night you stayed up talking way past midnight until the whole world went quiet around you.',
    loveNote: '“Midnight hits different when it is just your voice and the quiet stars.”',
    photo: ARTWORK.starryBalcony,
    caption: 'Past midnight together',
    tilt: -3,
  },
  {
    id: 'night-ms-2',
    chapter: 'Midnight II',
    dateLabel: 'Sample Night — City Neon',
    title: 'Midnight Drives & Streetlights',
    description:
      'Save a memory from a late drive, empty highway music session, or spontaneous midnight food trip together.',
    loveNote: '“No destination needed—just headlights, our playlist, and your hand in mine.”',
    photo: ARTWORK.moonlitHero,
    caption: 'Chasing city lights after dark',
    tilt: 2.5,
  },
  {
    id: 'night-ms-3',
    chapter: 'Midnight III',
    dateLabel: 'Sample Night — Nightlife Bond',
    title: 'Dancing & Late Laughter',
    description:
      'Keep your favorite night-out snapshots, rooftop drinks, arcade nights, or spontaneous evening dates here.',
    loveNote: '“In the loudest room or quietest street, you are still the only person I look for.”',
    photo: ARTWORK.lanternWalk,
    caption: 'Warm lights in the dark',
    tilt: -2,
  },
  {
    id: 'night-ms-4',
    chapter: 'Midnight IV',
    dateLabel: 'Sample Night — Constellation Heart',
    title: 'Stargazing Side by Side',
    description:
      'Document a night under the open sky sharing dreams, inside jokes, and promises nobody else hears.',
    loveNote: '“Even the stars look brighter when we are watching them together.”',
    photo: ARTWORK.albumMidnight,
    caption: 'Under one constellation',
    tilt: 3,
  },
  {
    id: 'night-ms-5',
    chapter: 'Midnight V',
    dateLabel: 'Every Midnight — Still Us',
    title: 'Our After-Dark Forever',
    description:
      'Celebrate every late-night bond still ahead of you—midnight walks, late calls, and a thousand more stars to watch together.',
    loveNote: '“Long after the city sleeps, my heart still stays wide awake for you.”',
    photo: ARTWORK.goldenEmbrace,
    caption: 'Forever after dark',
    tilt: -1.5,
  },
];

export const NIGHT_POLAROIDS = [
  {
    id: 'night-pol-1',
    src: ARTWORK.starryBalcony,
    caption: 'Midnight balcony & deep talks',
    date: 'Night Bond #1',
    note: 'Tap Edit Details to replace this with a favorite night-out or stargazing photo.',
    tilt: -4,
    featured: true,
  },
  {
    id: 'night-pol-2',
    src: ARTWORK.moonlitHero,
    caption: 'Late-night skyline lookout',
    date: 'Night Bond #2',
    note: 'Where we stopped just to watch the city lights shimmer past midnight.',
    tilt: 3,
    featured: true,
  },
  {
    id: 'night-pol-3',
    src: ARTWORK.lanternWalk,
    caption: 'After-dark walk together',
    date: 'Night Bond #3',
    note: 'Replace with a night stroll, bar date, concert, or midnight street-food snapshot.',
    tilt: -2.5,
    featured: true,
  },
  {
    id: 'night-pol-4',
    src: ARTWORK.albumMidnight,
    caption: 'Late-night drive soundtrack',
    date: 'Night Bond #4',
    note: 'Windows down, music up, and nowhere we needed to be.',
    tilt: 4,
    featured: true,
  },
  {
    id: 'night-pol-5',
    src: ARTWORK.cafeRain,
    caption: 'Midnight coffee & dessert run',
    date: 'Night Bond #5',
    note: 'Our favorite 24-hour spot when neither of us wanted the night to end.',
    tilt: -3,
    featured: false,
  },
  {
    id: 'night-pol-6',
    src: ARTWORK.goldenEmbrace,
    caption: 'Last song before home',
    date: 'Night Bond #6',
    note: 'Add any spontaneous late-night selfie or nightlife Polaroid here.',
    tilt: 2,
    featured: false,
  },
  {
    id: 'night-pol-7',
    src: ARTWORK.heartHands,
    caption: 'Neon reflections & laughter',
    date: 'Night Bond #7',
    note: 'Capture the glow of city streetlights or an unforgettable night-out candid.',
    tilt: -3.5,
    featured: false,
  },
  {
    id: 'night-pol-8',
    src: ARTWORK.roseGarden,
    caption: '2 AM cravings & parking-lot talks',
    date: 'Night Bond #8',
    note: 'Replace with a midnight fast-food run, iced coffee, or late dessert date.',
    tilt: 2.5,
    featured: false,
  },
  {
    id: 'night-pol-9',
    src: ARTWORK.albumVelvet,
    caption: '3 AM quiet confessions',
    date: 'Night Bond #9',
    note: 'For the conversations that only happen when the whole world is asleep.',
    tilt: -2,
    featured: false,
  },
  {
    id: 'night-pol-10',
    src: ARTWORK.starryBalcony,
    caption: 'Rooftop breeze & constellation sky',
    date: 'Night Bond #10',
    note: 'Drop in a night rooftop, beach bonfire, or stargazing photograph.',
    tilt: 3.5,
    featured: false,
  },
  {
    id: 'night-pol-11',
    src: ARTWORK.moonlitHero,
    caption: 'Concert lights & singing along',
    date: 'Night Bond #11',
    note: 'Add a snapshot from a gig, night market, arcade, or car karaoke session.',
    tilt: -2.5,
    featured: false,
  },
  {
    id: 'night-pol-12',
    src: ARTWORK.lanternWalk,
    caption: 'Until the stars fade to dawn',
    date: 'Night Bond #12',
    note: 'One more after-dark frame waiting for another favorite midnight memory.',
    tilt: 3,
    featured: false,
  },
];

export const NIGHT_MEMORY_CATEGORIES = [
  'All',
  'Night Drives',
  'Nightlife',
  'Stargazing',
  'Midnight Eats',
];

export const NIGHT_MEMORIES = [
  {
    id: 'night-mem-1',
    category: 'Stargazing',
    title: 'Beneath the Constellation Sky',
    date: 'After Midnight',
    src: ARTWORK.starryBalcony,
    description: 'Replace with your favorite late-night lookout, rooftop, or stargazing snapshot.',
  },
  {
    id: 'night-mem-2',
    category: 'Night Drives',
    title: 'City Lights After 12 AM',
    date: 'Late Drive',
    src: ARTWORK.moonlitHero,
    description: 'Empty roads, slow songs, and conversations that only happen after midnight.',
  },
  {
    id: 'night-mem-3',
    category: 'Nightlife',
    title: 'Neon Nights Together',
    date: 'Night Out',
    src: ARTWORK.lanternWalk,
    description: 'Music, laughter, and the best company for every late-night adventure.',
  },
  {
    id: 'night-mem-4',
    category: 'Midnight Eats',
    title: '2 AM Cravings Run',
    date: 'Midnight Bond',
    src: ARTWORK.cafeRain,
    description: 'Warm drinks, late snacks, and turning ordinary midnights into core memories.',
  },
  {
    id: 'night-mem-5',
    category: 'Nightlife',
    title: 'After-Hours Playlist Session',
    date: 'Late Night',
    src: ARTWORK.albumMidnight,
    description: 'Turning the volume up on our favorite songs long after midnight.',
  },
  {
    id: 'night-mem-6',
    category: 'Night Drives',
    title: 'Slow Cruise Home',
    date: 'Night Bond',
    src: ARTWORK.goldenEmbrace,
    description: 'Taking the longer way home just to stretch the night a few minutes more.',
  },
  {
    id: 'night-mem-7',
    category: 'Stargazing',
    title: 'Quiet Wishes in the Dark',
    date: '3 AM',
    src: ARTWORK.heartHands,
    description: 'Holding hands under the dark sky while sharing quiet wishes for our future.',
  },
];

export const NIGHT_LETTERS = [
  {
    id: 'night-letter-1',
    prompt: "Open when it's past midnight",
    sealMark: 'M',
    mood: 'After Hours',
    salutation: 'Hey Night Owl,',
    paragraphs: [
      'If the clock has crossed midnight and the world outside is asleep, know that my favorite hours of the day are still the quiet late ones spent with you.',
      'Put on our night playlist, lean back, and remember every late drive, whisper, and laugh we have shared under these stars.',
    ],
    signOff: 'Always up late for you,',
  },
  {
    id: 'night-letter-2',
    prompt: 'Open after a wild night out',
    sealMark: 'N',
    mood: 'Nightlife Glow',
    salutation: 'Partner in Crime,',
    paragraphs: [
      'Whether we dressed up for the city lights or ended up laughing over midnight street food, you make every night out feel effortless and unforgettable.',
      'Here is to more spontaneous evenings, sore feet from walking, and getting home together safely.',
    ],
    signOff: 'Ready for the next midnight adventure,',
  },
  {
    id: 'night-letter-3',
    prompt: "Open when you can't sleep at 3 AM",
    sealMark: 'S',
    mood: '3 AM Calm',
    salutation: 'My Starlight,',
    paragraphs: [
      'Whenever 3 AM thoughts feel loud, picture us under that glowing constellation heart in the dark—safe, unhurried, and completely on the same side.',
      'Close your eyes and let tonight carry you gently into tomorrow.',
    ],
    signOff: 'Guarding your peace tonight,',
  },
  {
    id: 'night-letter-4',
    prompt: 'Open when you miss our late drives',
    sealMark: 'D',
    mood: 'Highway Lights',
    salutation: 'My Co-Pilot,',
    paragraphs: [
      'Think of empty roads, blurred streetlights passing the window, and our favorite song playing low while we talk about everything and nothing.',
      'Whenever you want an escape after dark, say the word and we will take the long way around.',
    ],
    signOff: 'Saving the passenger seat for you,',
  },
  {
    id: 'night-letter-5',
    prompt: 'Open when you look up at the stars',
    sealMark: 'K',
    mood: 'Constellation',
    salutation: 'Under the Same Sky,',
    paragraphs: [
      'Even on nights when we are not in the exact same room, the same stars sit above both of us—quiet proof that you are always close to my heart.',
      'Take a breath, smile at the night sky, and remember how deeply you are loved.',
    ],
    signOff: 'Forever yours beneath the stars,',
  },
];

export const NIGHT_SECRETS = [
  {
    id: 'night-sec-1',
    tag: 'After Dark 01',
    title: '3 AM Confession',
    message:
      'Write a midnight truth here—something you only admit when the lights are low and it is just the two of us.',
  },
  {
    id: 'night-sec-2',
    tag: 'After Dark 02',
    title: 'Our Night Bucket List',
    message:
      'Sunrise-to-midnight road trips, rooftop stargazing, neon arcade dates, and midnight beach walks with no phones.',
  },
  {
    id: 'night-sec-3',
    tag: 'After Dark 03',
    title: 'Midnight Promise',
    message:
      'No matter how late the hour or dark the night, you will always have my hand to hold.',
  },
  {
    id: 'night-sec-4',
    tag: 'After Dark 04',
    title: 'Just Beneath These Stars',
    message:
      'Every late night with you feels like our own private universe where time slows down just for us.',
  },
];

export const NIGHT_GIFTS = [
  {
    id: 'night-gift-1',
    title: 'Midnight Drive Pass',
    ribbonLabel: 'Unwrap Night Pass',
    colorTheme: 'burgundy',
    revealTitle: 'Late-Night Cruise & Playlist',
    message:
      'Redeemable any night for a spontaneous drive, your favorite snacks, and zero curfew.',
    photo: ARTWORK.moonlitHero,
    voucherCode: 'VOUCHER: MIDNIGHT DRIVE',
  },
  {
    id: 'night-gift-2',
    title: 'Stargazing & Neon Date',
    ribbonLabel: 'Open After Dark',
    colorTheme: 'gold',
    revealTitle: 'Just Us Under the Stars',
    message:
      'Good for one unforgettable night out or quiet rooftop stargazing—your choice of music and midnight cravings.',
    photo: ARTWORK.starryBalcony,
    voucherCode: 'VOUCHER: NIGHT BOND',
  },
  {
    id: 'night-gift-3',
    title: '2 AM Cravings Treat',
    ribbonLabel: 'Unwrap Craving',
    colorTheme: 'rose',
    revealTitle: 'Midnight Food & Coffee Run',
    message:
      'Redeemable whenever midnight cravings hit—iced coffee, street food, or dessert on me.',
    photo: ARTWORK.cafeRain,
    voucherCode: 'VOUCHER: 2 AM SNACKS',
  },
  {
    id: 'night-gift-4',
    title: 'After-Dark Keepsake',
    ribbonLabel: 'Final Night Gift',
    colorTheme: 'crimson',
    revealTitle: 'Every Midnight With You',
    message:
      'No matter how many nights pass, you are always my favorite person to stay up late with.',
    photo: ARTWORK.goldenEmbrace,
    voucherCode: 'ALWAYS AFTER DARK ♥',
  },
];

export const NIGHT_QUIZ_QUESTIONS = [
  {
    id: 'nq1',
    question: 'What is our ultimate midnight vibe together?',
    options: [
      'Spontaneous late-night drive with music blasting',
      'Midnight food run & laughing in the parking lot',
      'Quiet stargazing talk until 3 AM',
      'All of the above—every night with you wins',
    ],
    correctIndex: 3,
    feedbackRight: '100%! Every hour after midnight is better with you beside me.',
    feedbackAlt: 'Honestly, any midnight plan turns into our favorite memory together.',
  },
  {
    id: 'nq2',
    question: 'What belongs in Our Midnight Archive?',
    options: [
      'Night-out photos and blurry neon candids',
      '3 AM letters and secret confessions',
      'Our late-night driving playlist',
      'Every single after-dark moment we share',
    ],
    correctIndex: 3,
    feedbackRight: 'Spot on—this whole midnight space is saved just for those moments!',
    feedbackAlt: 'Wait until we fill every single page with our nightlife memories!',
  },
  {
    id: 'nq3',
    question: 'What happens when 2 AM cravings hit us?',
    options: [
      'We pretend to sleep and give up',
      'One of us mentions food and suddenly we are heading out',
      'We wait until lunchtime tomorrow',
      'We skip dessert completely',
    ],
    correctIndex: 1,
    feedbackRight: 'You know us too well—midnight cravings always win!',
    feedbackAlt: 'Let’s be honest: one look and we are already grabbing snacks!',
  },
  {
    id: 'nq4',
    question: 'Which night sky moment feels most like us?',
    options: [
      'Watching stars glow above a quiet horizon',
      'Listening to our favorite tracks on an empty road',
      'Talking past midnight like time stopped',
      'All of them—every night bond counts',
    ],
    correctIndex: 3,
    feedbackRight: 'Every single one feels like home under the stars!',
    feedbackAlt: 'As long as it is the two of us after dark, it is magic.',
  },
  {
    id: 'nq5',
    question: 'How many midnight memories will we keep adding here?',
    options: [
      'Just one weekend worth',
      'Only a few late drives',
      'Until the stars run out (never)',
      'Forever after dark ♥',
    ],
    correctIndex: 3,
    feedbackRight: 'Forever after dark—our constellation is only getting brighter ♥',
    feedbackAlt: 'Hint: forever after dark has no curfew ♥',
  },
];

export const NIGHT_PLAYLIST_TRACKS = PLAYLIST_TRACKS.map((track, idx) => ({
  ...track,
  id: `night-${track.id}`,
  dedication:
    idx === 0
      ? 'Midnight drive & constellation heart ♥'
      : idx === 1
        ? 'Late-night rain & streetlights ♥'
        : idx === 2
          ? '3 AM talks & holding on ♥'
          : 'After-dark memories forever ♥',
}));
