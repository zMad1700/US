import React from 'react';
import { Hourglass } from 'lucide-react';
import { GlowingHeart } from '../assets/decorations';
import CountdownClock from '../components/CountdownClock';
import PageTransition from '../components/PageTransition';

export default function CountdownPage() {
  return (
    <PageTransition>
      <div className="countdown-page">
        <header className="page-header">
          <span className="eyebrow-label">
            <Hourglass size={15} /> Counting Every Second
          </span>
          <h1 className="romantic-title">Our Anniversary</h1>
          <p className="page-subtitle">
            Counting down to our next milestone while celebrating every single day we have already shared together.
          </p>
          <div className="divider-ornament">
            <GlowingHeart size={22} />
          </div>
        </header>

        <CountdownClock />
      </div>
    </PageTransition>
  );
}
