/**
 * Open When Letters & Secret Messages Data
 * Customize every letter's salutation, body paragraphs, and sign-off.
 */
export const OPEN_WHEN_LETTERS = [
  {
    id: 'miss-me',
    prompt: 'Open when you miss me',
    sealMark: 'M',
    mood: 'Longing & Warmth',
    salutation: 'My Dearest,',
    paragraphs: [
      'If you are opening this envelope because the distance feels a little louder today, pause for one slow breath and picture my hand in yours.',
      'No matter how many miles or hours sit between us right now, you are woven into my favorite thoughts every single day. Replay our music playlist, look at our favorite Polaroids, and remember how effortlessly we always find our way back to each other.',
      'I am probably thinking of you at this exact moment too.',
    ],
    signOff: 'Missing you right back, always.',
  },
  {
    id: 'sad',
    prompt: "Open when you're sad",
    sealMark: 'S',
    mood: 'Gentle Comfort',
    salutation: 'Sweetheart,',
    paragraphs: [
      'I wish I could wrap my arms around you right this second and take the weight off your shoulders. You do not have to carry everything quietly or pretend to be okay for anyone.',
      'Even on heavy days when nothing seems to go right, you are deeply loved, fiercely appreciated, and never alone in this world. Let yourself rest today—tomorrow does not need to be solved tonight.',
      'Whenever you are ready to talk, or if you just want silent company, I am right here.',
    ],
    signOff: 'Holding you close in heart,',
  },
  {
    id: 'encouragement',
    prompt: 'Open when you need encouragement',
    sealMark: 'E',
    mood: 'Strength & Pride',
    salutation: 'To My Favorite Brave Soul,',
    paragraphs: [
      'In case doubt has tried to whisper that you are not ready or not enough—do not believe it for a second. I have seen your kindness, your patience, and the quiet grit you bring to the things you care about.',
      'Take one step at a time. You do not need to see the entire staircase to trust your footing today. I am endlessly proud of who you are, not just for what you achieve, but for how genuinely you show up.',
      'Go shine—and come tell me everything afterward.',
    ],
    signOff: 'Your biggest fan forever,',
  },
  {
    id: 'cant-sleep',
    prompt: 'Open when you cannot sleep',
    sealMark: 'N',
    mood: 'Midnight Calm',
    salutation: 'Hello, Midnight Wanderer,',
    paragraphs: [
      'The world is quiet, the fairy lights are dim, and your mind is probably still replaying a hundred small thoughts. Let this letter be permission to set them all down until morning.',
      'Imagine us sitting beneath a cool midnight sky, watching soft stars drift past while a slow melody hums in the background. Breathe in for four counts, hold for four, and exhale slowly.',
      'May gentle dreams meet you before dawn.',
    ],
    signOff: 'Sweet dreams, my love.',
  },
  {
    id: 'smile',
    prompt: 'Open when you need to smile',
    sealMark: 'J',
    mood: 'Joy & Laughter',
    salutation: 'Hey Trouble,',
    paragraphs: [
      'Here is your official reminder that your laugh is still my favorite sound in any room—and that even on an ordinary day, you manage to make life feel brighter just by being yourself.',
      'Think of our funniest inside joke, that look you give when you are trying not to grin, and how ridiculously lucky we are to have each other in our corner.',
      'Now go do something small that makes you happy today—this archive insists!',
    ],
    signOff: 'Sending you a huge smile,',
  },
];

export const SECRET_MESSAGES = [
  {
    id: 'sec-1',
    title: 'What I Adore Most About You',
    tag: 'Vault Note 01',
    message:
      'Replace this note with the small, hyper-specific habits you notice and adore—the way their eyes light up when talking about something they love, or how safe the room feels whenever they walk in.',
  },
  {
    id: 'sec-2',
    title: 'A Promise Kept in Ink',
    tag: 'Vault Note 02',
    message:
      'No matter how busy seasons become, I promise to always keep making time for quiet walks, honest talks, and celebrating the little victories beside you.',
  },
  {
    id: 'sec-3',
    title: 'Our Future Wish List',
    tag: 'Vault Note 03',
    message:
      'Late-night stargazing road trips, cooking messy dinners with music playing, framing real Polaroids for a shared wall, and writing a hundred more pages for this archive.',
  },
  {
    id: 'sec-4',
    title: 'Just Between Us',
    tag: 'Vault Note 04',
    message:
      'If anyone ever asks what home feels like, I will always quietly think of you.',
  },
];
