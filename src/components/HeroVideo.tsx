/**
 * The Sabbatical film, playing as a silent background loop under the
 * "Come and see the rest we practise" line on the home page.
 *
 * This replaced a YouTube embed of the promo (PY1HMHqwLiQ). The embed needed a
 * wall of player params to strip YouTube's chrome, plus a transparent overlay
 * to swallow hover — because params cannot hide the title bar and watermark
 * that appear on hover, and a stray click would open youtube.com. A plain
 * <video> has no chrome to strip, sets no third-party cookies, and cannot
 * navigate away.
 *
 * `muted` is not decoration: without it, browsers refuse to autoplay. Together
 * with `playsInline` it is what makes the loop start on iOS rather than
 * demanding a tap or going fullscreen.
 *
 * The source is a 58s aerial of the lake at sunset, transcoded from a 1.16 GB
 * ProRes master to 960x540 H.264 with the moov atom at the front, so it starts
 * playing before the whole file has arrived.
 */
export default function HeroVideo() {
  return (
    <div className="relative w-full aspect-video overflow-hidden bg-charcoal">
      {/* No `poster`. It used to be banner.jpeg — the hero's own background —
          so on every refresh the page showed the hero photograph a second time
          and then cut to unrelated aerial footage. A wrong still is worse than
          none; the dark backdrop above covers the moment before the first frame.

          `preload="auto"` matters more than it looks. With "metadata" the
          browser fetched the index and stopped, so nothing buffered until
          playback was attempted — which is what left that image sitting there.
          The file has its moov atom at the front, so the first frame needs a
          few hundred KB, not the whole 36MB. */}
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src="/sabbatical-hero.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label="Aerial view of the lake and forest at Koivikko at sunset"
      />
    </div>
  );
}
