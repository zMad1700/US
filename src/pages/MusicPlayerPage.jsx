import React from 'react';
import { Music } from 'lucide-react';
import { GlowingHeart } from '../assets/decorations';
import MusicPlayerWidget from '../components/MusicPlayerWidget';
import PageTransition from '../components/PageTransition';

export default function MusicPlayerPage({ tracks, audioState }) {
  return (
    <PageTransition>
      <div className="music-page">
        <header className="page-header">
          <span className="eyebrow-label">
            <Music size={15} /> Vinyl Soundtrack
          </span>
          <h1 className="romantic-title">Our Love Playlist</h1>
          <p className="page-subtitle">
            Press play and let the melodies linger while you browse our scrapbook—your music keeps playing across every page.
          </p>
          <div className="divider-ornament">
            <GlowingHeart size={22} />
          </div>
        </header>

        <MusicPlayerWidget tracks={tracks} audioState={audioState} />
      </div>
    </PageTransition>
  );
}
