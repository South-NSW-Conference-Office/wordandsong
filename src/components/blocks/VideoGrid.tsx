import type { Video } from "@/content/videos";
import { VideoFacade } from "./VideoFacade";

/**
 * A single full-width player. Uses the facade so the card shows the video's
 * own still rather than YouTube's title bar, channel avatar and "Watch on
 * YouTube" button — the card already carries the title and credits beneath it,
 * so the embed's copy of them was duplication in someone else's typeface.
 */
export function VideoEmbed({ youtubeId, title }: { youtubeId: string; title: string }) {
  return (
    <div className="relative w-full aspect-video bg-charcoal rounded overflow-hidden">
      <VideoFacade
        youtubeId={youtubeId}
        title={title}
        size="lg"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />
    </div>
  );
}

export function VideoGrid({ videos }: { videos: Video[] }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {videos.map((video) => (
        <div key={video.id} className="bg-white border border-charcoal/15 shadow-xl rounded overflow-hidden">
          <VideoEmbed youtubeId={video.youtubeId} title={video.title} />
          <div className="p-4">
            {/* text-charcoal is explicit, not inherited: the card is always
                white, but the grid may sit inside a `band` Section, which sets
                text-white on everything under it — that rendered these titles
                white-on-white and invisible. */}
            <h3 className="font-serif font-medium leading-snug text-charcoal text-[15px] md:text-base">
              {video.title}
            </h3>
            {video.description && (
              <p className="font-serif text-charcoal/70 leading-relaxed mt-1.5 text-[13px] md:text-[14px]">
                {video.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
