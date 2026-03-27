export default function HeroVideo() {
  return (
    <div className="relative w-full aspect-video">
      <iframe
        className="absolute inset-0 w-full h-full"
        src="https://www.youtube.com/embed/PY1HMHqwLiQ?autoplay=1&mute=1&loop=1&playlist=PY1HMHqwLiQ&controls=1&rel=0&modestbranding=1"
        title="Word & Song Sabbatical"
        allow="autoplay; encrypted-media"
        allowFullScreen
      />
    </div>
  );
}
