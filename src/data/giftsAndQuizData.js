import { ARTWORK } from '../assets/artwork';

/**
 * Editable Surprise Gifts & Interactive Love Quiz Data
 */
export const SURPRISE_GIFTS = [
  {
    id: 'gift-1',
    title: 'A Pressed Rose & Note',
    ribbonLabel: 'Tap to Unwrap',
    colorTheme: 'burgundy',
    revealTitle: 'One Thousand Little Reasons',
    message:
      'Surprise #1: Redeemable anytime for a handwritten love letter, a bouquet of your favorite flowers, and an evening where you do not lift a single finger.',
    photo: ARTWORK.roseGarden,
    voucherCode: 'COUPON: ENDLESS ROSES',
  },
  {
    id: 'gift-2',
    title: 'Midnight Stargazing Pass',
    ribbonLabel: 'Open Surprise',
    colorTheme: 'gold',
    revealTitle: 'Our Next Date Night Is On Me',
    message:
      'Surprise #2: Pick any night this month for dinner, warm blankets, fairy lights, and stargazing—no phones, just us.',
    photo: ARTWORK.starryBalcony,
    voucherCode: 'COUPON: DATE UNDER THE STARS',
  },
  {
    id: 'gift-3',
    title: 'Rainy Day Café Date',
    ribbonLabel: 'Unwrap Memory',
    colorTheme: 'rose',
    revealTitle: 'Warm Drinks & Slow Mornings',
    message:
      'Surprise #3: Whenever you want a quiet escape, this unlocks your favorite pastry, warm drinks, and hours of unhurried conversation.',
    photo: ARTWORK.cafeRain,
    voucherCode: 'COUPON: COZY MORNING',
  },
  {
    id: 'gift-4',
    title: 'The Forever Keepsake',
    ribbonLabel: 'Final Gift',
    colorTheme: 'crimson',
    revealTitle: 'A Promise for Every Season',
    message:
      'Surprise #4: You already hold the best gift I could ever give—my whole heart, my loyalty, and my excitement for every year we have left to write.',
    photo: ARTWORK.goldenEmbrace,
    voucherCode: 'ALWAYS YOURS ♥',
  },
];

export const LOVE_QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: 'Which kind of evening feels most like "us"?',
    options: [
      'Walking beneath warm street lanterns talking for hours',
      'Cozy rainy café table with two warm drinks',
      'Stargazing on a quiet balcony with music playing',
      'All of the above—as long as we are together',
    ],
    correctIndex: 3,
    feedbackRight: 'Exactly right—any setting becomes magic when it is the two of us.',
    feedbackAlt: 'Close! Honestly, every single one sounds like us as long as you are there.',
  },
  {
    id: 'q2',
    question: 'What is our favorite kind of keepsake in Our Archive?',
    options: [
      'Candids & Polaroids hung on fairy lights',
      'Wax-sealed "Open When" letters',
      'Our shared late-night playlist',
      'Every single tiny memory we save together',
    ],
    correctIndex: 3,
    feedbackRight: 'Spot on! Every photograph, song, and ink note belongs here.',
    feedbackAlt: 'A sweet pick—though our whole archive is really made of all of them combined!',
  },
  {
    id: 'q3',
    question: 'Which small moment together feels like pure magic?',
    options: [
      'Over coffee while the rain taps the glass',
      'On a late walk under golden streetlights',
      'Texting way past bedtime until sunrise',
      'Smiling over inside jokes neither of us can explain',
    ],
    correctIndex: 1,
    feedbackRight: 'You remember every detail—these quiet moments stay with us forever!',
    feedbackAlt: 'Even if memories blur slightly, the feeling of that night never fades.',
  },
  {
    id: 'q4',
    question: 'What happens whenever one of us is having a tough day?',
    options: [
      'We open a comforting letter and talk it out',
      'We put on our song and slow everything down',
      'We remind each other we are a team',
      'All of the above, every single time',
    ],
    correctIndex: 3,
    feedbackRight: 'Always a team—through quiet days, stormy days, and bright ones.',
    feedbackAlt: 'You know our hearts well—we always show up for each other.',
  },
  {
    id: 'q5',
    question: 'How long does Our Archive plan to keep growing?',
    options: [
      'Just for this season',
      'For a few anniversaries',
      'Until the scrapbook runs out of pages (impossible)',
      'Forever and always ♥',
    ],
    correctIndex: 3,
    feedbackRight: 'Forever and always—and we are only just getting started.',
    feedbackAlt: 'Hint: Forever and always has no expiration date ♥',
  },
];
