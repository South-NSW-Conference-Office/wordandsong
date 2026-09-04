/**
 * The Sabbatical promo, playing as a silent background loop.
 *
 * Chrome is stripped via player params — `controls=0` removes the whole bar
 * (play/pause, CC, settings, fullscreen), `iv_load_policy=3` drops annotations,
 * `disablekb=1` stops keyboard seeking, `modestbranding=1` and `rel=0` reduce
 * the YouTube branding and end-screen suggestions.
 *
 * The transparent overlay is the part params can't do: YouTube still reveals
 * the title bar and a watermark on hover, and the overlay swallows the pointer
 * so that never triggers. It also stops a stray click opening youtube.com.
 */
export default function HeroVideo() {
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    loop: "1",
    playlist: "PY1HMHqwLiQ", // required for loop on a single video
    controls: "0",
    rel: "0",
    modestbranding: "1",
    iv_load_policy: "3",
    disablekb: "1",
    fs: "0",
    playsinline: "1",
    // Explicitly off: without this a viewer whose YouTube account defaults to
    // captions on would get them burned over the picture.
    cc_load_policy: "0",
    cc_lang_pref: "",
  });

  return (
    <div className="relative w-full aspect-video overflow-hidden">
      <iframe
        className="absolute inset-0 w-full h-full"
        src={`https://www.youtube.com/embed/PY1HMHqwLiQ?${params}`}
        title="Word & Song Sabbatical"
        allow="autoplay; encrypted-media"
      />
      <div className="absolute inset-0" aria-hidden="true" />
    </div>
  );
}
