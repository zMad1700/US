import { ARTWORK } from '../assets/artwork';

/**
 * Editable Polaroids for the Digital Love Scrapbook page
 * Swap `src` with imported local photos (e.g. import pic1 from '../assets/photos/pic1.jpg').
 */
export const SCRAPBOOK_POLAROIDS = [
  {
    id: 'pol-1',
    src: ARTWORK.lanternWalk,
    caption: 'Evening lights & holding hands',
    date: 'Sample Date #1',
    note: 'Replace with your favorite detail from this evening—what song was playing or what made you laugh.',
    tilt: -4,
    featured: true,
  },
  {
    id: 'pol-2',
    src: ARTWORK.heartHands,
    caption: 'Sunset promise',
    date: 'Sample Date #2',
    note: 'A quiet moment captured just before the sky turned deep burgundy and gold.',
    tilt: 3,
    featured: true,
  },
  {
    id: 'pol-3',
    src: ARTWORK.cafeRain,
    caption: 'Rainy window & warm coffee',
    date: 'Sample Date #3',
    note: 'Two cups on a wooden table while the rain painted the street outside.',
    tilt: -2.5,
    featured: true,
  },
  {
    id: 'pol-4',
    src: ARTWORK.starryBalcony,
    caption: 'Balcony beneath the crescent moon',
    date: 'Sample Date #4',
    note: 'Fairy lights overhead and conversations that lasted past midnight.',
    tilt: 4,
    featured: true,
  },
  {
    id: 'pol-5',
    src: ARTWORK.roseGarden,
    caption: 'Pressed crimson roses',
    date: 'Sample Date #5',
    note: 'For the flowers kept between pages long after their petals dried.',
    tilt: -3,
    featured: false,
  },
  {
    id: 'pol-6',
    src: ARTWORK.goldenEmbrace,
    caption: 'Golden hour silhouette',
    date: 'Sample Date #6',
    note: 'My favorite kind of warmth is standing right next to you.',
    tilt: 2,
    featured: false,
  },
  {
    id: 'pol-7',
    src: ARTWORK.moonlitHero,
    caption: 'Overlooking city lights together',
    date: 'Sample Date #7',
    note: 'Replace with another favorite photo—a late-night lookout or scenic drive.',
    tilt: -3.5,
    featured: false,
  },
  {
    id: 'pol-8',
    src: ARTWORK.albumMidnight,
    caption: 'Our favorite midnight song',
    date: 'Sample Date #8',
    note: 'Add a snapshot from a concert, car sing-along, or late night dancing in the kitchen.',
    tilt: 2.5,
    featured: false,
  },
  {
    id: 'pol-9',
    src: ARTWORK.albumVelvet,
    caption: 'Handwritten vows & roses',
    date: 'Sample Date #9',
    note: 'Keep a picture of a bouquet, handwritten note, or anniversary dinner here.',
    tilt: -2,
    featured: false,
  },
  {
    id: 'pol-10',
    src: ARTWORK.lanternWalk,
    caption: 'Another quiet walk home',
    date: 'Sample Date #10',
    note: 'Drop in a candid selfie or candid street photo from one of your favorite walks.',
    tilt: 3.5,
    featured: false,
  },
  {
    id: 'pol-11',
    src: ARTWORK.cafeRain,
    caption: 'Shared coffee & warm laughter',
    date: 'Sample Date #11',
    note: 'Replace with a cozy brunch, café date, or rainy afternoon memory together.',
    tilt: -2.5,
    featured: false,
  },
  {
    id: 'pol-12',
    src: ARTWORK.starryBalcony,
    caption: 'Under the same night sky',
    date: 'Sample Date #12',
    note: 'One more keepsake frame waiting for a favorite memory of the two of you.',
    tilt: 3,
    featured: false,
  },
];

/**
 * Categorized gallery items for Page 8 — Our Favorite Memories
 */
export const MEMORY_CATEGORIES = ['All', 'Date Nights', 'Quiet Moments', 'Adventures', 'Keepsakes'];

export const FAVORITE_MEMORIES = [
  {
    id: 'mem-1',
    category: 'Date Nights',
    title: 'Candlelit Rainy Café',
    date: 'Sample Date',
    src: ARTWORK.cafeRain,
    description:
      'Replace with your favorite dinner or café memory—the corner booth, the warm candlelight, and sharing dessert.',
  },
  {
    id: 'mem-2',
    category: 'Adventures',
    title: 'The Lantern Promenade',
    date: 'Sample Date',
    src: ARTWORK.lanternWalk,
    description:
      'Wandering down a glowing path with nowhere to rush and everything to talk about.',
  },
  {
    id: 'mem-3',
    category: 'Quiet Moments',
    title: 'Moonlight Over the City',
    date: 'Sample Date',
    src: ARTWORK.moonlitHero,
    description:
      'Sitting side by side watching the skyline shimmer while the night grew still.',
  },
  {
    id: 'mem-4',
    category: 'Date Nights',
    title: 'Balcony String Lights',
    date: 'Sample Date',
    src: ARTWORK.starryBalcony,
    description:
      'A quiet toast under paper-lantern lights and a silver crescent moon.',
  },
  {
    id: 'mem-5',
    category: 'Keepsakes',
    title: 'Velvet Roses Archive',
    date: 'Sample Date',
    src: ARTWORK.roseGarden,
    description:
      'Every bouquet, ribbon, and little handwritten card saved in one safe place.',
  },
  {
    id: 'mem-6',
    category: 'Adventures',
    title: 'Chasing Golden Hour',
    date: 'Sample Date',
    src: ARTWORK.goldenEmbrace,
    description:
      'The golden light at the end of the day that still feels like a movie scene.',
  },
  {
    id: 'mem-7',
    category: 'Quiet Moments',
    title: 'Heart Shaped by Sunset',
    date: 'Sample Date',
    src: ARTWORK.heartHands,
    description:
      'A playful frame we took just to see if we could catch the light inside our hands.',
  },
];
