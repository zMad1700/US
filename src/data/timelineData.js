import { ARTWORK } from '../assets/artwork';

/**
 * Editable Relationship Timeline Milestones
 * Replace `dateLabel`, `title`, `description`, `loveNote`, and `photo` with your real memories.
 */
export const TIMELINE_MILESTONES = [
  {
    id: 'milestone-1',
    chapter: 'Chapter I',
    dateLabel: 'Sample Date — First Hello',
    title: 'The Beginning',
    description:
      'Replace this note with the story of how you first crossed paths—the setting, the nervous smile, and the moment everything quietly shifted.',
    loveNote: '“I did not know then how much of my favorite future was standing right in front of me.”',
    photo: ARTWORK.cafeRain,
    caption: 'Where our story started',
    tilt: -3,
  },
  {
    id: 'milestone-2',
    chapter: 'Chapter II',
    dateLabel: 'Sample Date — First Walk',
    title: 'Lanterns & Late Conversations',
    description:
      'Add the memory of your first long walk or evening together when hours felt like minutes and neither of you wanted to say goodnight.',
    loveNote: '“Talking with you felt like finally exhaling after holding my breath for years.”',
    photo: ARTWORK.lanternWalk,
    caption: 'Walking under warm lights',
    tilt: 2.5,
  },
  {
    id: 'milestone-3',
    chapter: 'Chapter III',
    dateLabel: 'Sample Date — Growing Closer',
    title: 'Becoming Home to Each Other',
    description:
      'Share a moment when inside jokes, playlists, and quiet check-ins turned into something steady and unmistakable.',
    loveNote: '“Every ordinary Tuesday suddenly became my favorite day of the week.”',
    photo: ARTWORK.heartHands,
    caption: 'Two hands, one horizon',
    tilt: -2,
  },
  {
    id: 'milestone-4',
    chapter: 'Chapter IV',
    dateLabel: 'Sample Date — Under the Stars',
    title: 'Midnight Promises',
    description:
      'Document a trip, rooftop evening, or milestone celebration you never want to forget.',
    loveNote: '“Even in a crowded room or beneath a quiet sky, my eyes always find you first.”',
    photo: ARTWORK.starryBalcony,
    caption: 'Starlight & fairy lights',
    tilt: 3,
  },
  {
    id: 'milestone-5',
    chapter: 'Chapter V',
    dateLabel: 'Present Day — And Always',
    title: 'Still Choosing You',
    description:
      'Write a present-day dedication celebrating where you are right now and all the unwritten pages waiting ahead in this archive.',
    loveNote: '“Here is to every memory we have kept—and every chapter yet to come.”',
    photo: ARTWORK.goldenEmbrace,
    caption: 'Forever in progress',
    tilt: -1.5,
  },
];
