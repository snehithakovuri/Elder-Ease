export interface DevotionalTrack {
  id: string;
  title: string;
  artist: string;
  category: 'bhajan' | 'aarti' | 'mantra' | 'story';
  duration: string;
  emoji: string;
  youtubeId: string;
}

export const devotionalTracks: DevotionalTrack[] = [
  { id: '1', title: 'Om Jai Jagdish Hare', artist: 'Traditional Aarti', category: 'aarti', duration: '5:30', emoji: '🙏', youtubeId: 'rX2DMgDzcls' },
  { id: '2', title: 'Achyutam Keshavam', artist: 'Krishna Bhajan', category: 'bhajan', duration: '6:15', emoji: '🪈', youtubeId: 'pzzPowh241o' },
  { id: '3', title: 'Hanuman Chalisa', artist: 'Hariharan', category: 'mantra', duration: '9:42', emoji: '🙏', youtubeId: 'AETFvQonfV8' },
  { id: '4', title: 'Gayatri Mantra', artist: 'Anuradha Paudwal', category: 'mantra', duration: '4:20', emoji: '🕉️', youtubeId: 'nwRoHC83wx0' },
  { id: '5', title: 'Raghupati Raghav Raja Ram', artist: 'Hari Om Sharan', category: 'bhajan', duration: '5:00', emoji: '🙏', youtubeId: 'D8awFx_qgQw' },
  { id: '6', title: 'Om Namah Shivaya', artist: 'Shiva Mantra', category: 'mantra', duration: '7:30', emoji: '🔱', youtubeId: 'xBr9FxZQPjM' },
  { id: '7', title: 'Hey Ram Hey Ram', artist: 'Jagjit Singh', category: 'bhajan', duration: '8:36', emoji: '🙏', youtubeId: 'O6rrsYHp1lg' },
  { id: '8', title: 'Shri Krishna Govind Hare', artist: 'Ravindra Jain', category: 'bhajan', duration: '5:50', emoji: '🪈', youtubeId: 'YutkSde3F3k' },
  { id: '9', title: 'Om Jai Ambe Gauri (Durga Aarti)', artist: 'Traditional Aarti', category: 'aarti', duration: '6:00', emoji: '🌺', youtubeId: 'kNEA1tfgY1w' },
  { id: '10', title: 'Story of Arjuna', artist: 'Mahabharata', category: 'story', duration: '12:00', emoji: '📖', youtubeId: '6oKK15zhiwI' },
];
