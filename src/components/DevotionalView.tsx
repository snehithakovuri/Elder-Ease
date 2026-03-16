import { useState, useRef, useEffect } from "react";
import { Play, Pause, Music, Heart, Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import { devotionalTracks, DevotionalTrack } from "@/lib/devotional";

const categories = [
  { id: 'all', label: 'All', emoji: '🎵' },
  { id: 'bhajan', label: 'Bhajans', emoji: '🪈' },
  { id: 'aarti', label: 'Aarti', emoji: '🙏' },
  { id: 'mantra', label: 'Mantras', emoji: '🕉️' },
  { id: 'story', label: 'Stories', emoji: '📖' },
];

export default function DevotionalView() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const filteredTracks = activeCategory === 'all'
    ? devotionalTracks
    : devotionalTracks.filter(t => t.category === activeCategory);

  const togglePlay = (track: DevotionalTrack) => {
    if (playingId === track.id) {
      setPlayingId(null);
    } else {
      setPlayingId(track.id);
    }
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev =>
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const currentTrack = devotionalTracks.find(t => t.id === playingId);

  return (
    <div className="flex flex-col h-full">
      <div className="elder-gradient-warm px-6 py-4 rounded-b-2xl elder-shadow-warm">
        <h1 className="text-elder-lg font-display text-primary-foreground font-bold">
          Devotional Music 🎵
        </h1>
        <p className="text-primary-foreground/80 text-elder-sm">
          Soothing bhajans for peace of mind
        </p>
      </div>

      {/* Category Filter */}
      <div className="px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-elder-sm font-semibold whitespace-nowrap transition-colors ${
              activeCategory === cat.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground'
            }`}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* Now Playing with YouTube embed */}
      {playingId && currentTrack && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mb-2 p-4 bg-primary/10 border border-primary/20 rounded-2xl"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full elder-gradient-warm flex items-center justify-center animate-pulse-warm">
              <Music size={24} className="text-primary-foreground" />
            </div>
            <div className="flex-1">
              <p className="text-elder-sm font-bold text-foreground">
                Now Playing
              </p>
              <p className="text-elder-sm text-primary font-semibold">
                {currentTrack.title}
              </p>
            </div>
            <button
              onClick={() => setPlayingId(null)}
              className="p-3 rounded-full bg-primary text-primary-foreground"
            >
              <Pause size={24} />
            </button>
          </div>
          {/* YouTube Player */}
          <div className="rounded-xl overflow-hidden aspect-video">
            <iframe
              ref={iframeRef}
              key={currentTrack.youtubeId}
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${currentTrack.youtubeId}?autoplay=1&rel=0`}
              title={currentTrack.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </motion.div>
      )}

      {/* Track List */}
      <div className="flex-1 overflow-y-auto px-4 pb-28 space-y-3">
        {filteredTracks.map((track, index) => (
          <motion.div
            key={track.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`bg-card border rounded-2xl p-4 elder-shadow-soft flex items-center gap-4 transition-colors ${
              playingId === track.id ? 'border-primary bg-primary/5' : 'border-border'
            }`}
          >
            <button
              onClick={() => togglePlay(track)}
              className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                playingId === track.id
                  ? 'elder-gradient-warm text-primary-foreground elder-shadow-glow'
                  : 'bg-secondary text-secondary-foreground'
              }`}
            >
              {playingId === track.id ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
            </button>

            <div className="flex-1 min-w-0">
              <h3 className="text-elder-sm font-bold text-foreground truncate">
                {track.emoji} {track.title}
              </h3>
              <p className="text-sm text-muted-foreground">{track.artist} · {track.duration}</p>
            </div>

            <button
              onClick={() => toggleFavorite(track.id)}
              className="flex-shrink-0"
            >
              <Heart
                size={24}
                className={favorites.includes(track.id) ? 'fill-devotional text-devotional' : 'text-muted-foreground'}
              />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
