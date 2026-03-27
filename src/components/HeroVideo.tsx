'use client';

import { useRef, useState } from 'react';

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setMuted(videoRef.current.muted);
  };

  return (
    <div className="relative">
      <video
        ref={videoRef}
        className="w-full aspect-video object-cover"
        autoPlay
        muted
        loop
        playsInline
        poster="/images/banner.jpeg"
      >
        <source
          src="https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/wordandsong/wordandsong-hero.mp4"
          type="video/mp4"
        />
      </video>

      {/* Mute toggle */}
      <button
        onClick={toggleMute}
        aria-label={muted ? 'Unmute video' : 'Mute video'}
        className="absolute bottom-4 right-4 flex items-center gap-2 bg-black/50 hover:bg-black/70 text-white px-3 py-2 transition-colors backdrop-blur-sm"
      >
        {muted ? (
          <>
            <SoundOffIcon />
            <span className="font-sans text-[10px] tracking-[0.2em] uppercase">Unmute</span>
          </>
        ) : (
          <>
            <SoundOnIcon />
            <span className="font-sans text-[10px] tracking-[0.2em] uppercase">Mute</span>
          </>
        )}
      </button>
    </div>
  );
}

function SoundOffIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
}

function SoundOnIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}
