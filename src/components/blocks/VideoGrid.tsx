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

/**
 * Row layout — small player on the left, title and description on the right.
 * `light` is for placing the list on a forest band.
 */
export function VideoList({ videos, light = false }: { videos: Video[]; light?: boolean }) {
  return (
    <div className={`border-y divide-y ${light ? "border-white/15 divide-white/15" : "border-gray-200 divide-gray-200"}`}>
      {videos.map((video) => (
        <div
          key={video.id}
          className="grid items-center gap-4 sm:gap-8 grid-cols-[8.5rem_1fr] sm:grid-cols-[minmax(0,17rem)_1fr] py-5 sm:py-6 md:py-8"
        >
          <div className="w-full border border-gray-200 shadow-lg rounded overflow-hidden">
            <VideoFacade youtubeId={video.youtubeId} title={video.title} />
          </div>
          <div>
            <h3
              className={`font-serif text-sm sm:text-xl md:text-2xl font-medium leading-snug ${
                light ? "text-white" : ""
              }`}
            >
              {video.title}
            </h3>
            {video.description && (
              <p
                className={`font-serif text-[12px] sm:text-[16px] md:text-[17px] leading-snug sm:leading-relaxed mt-1 sm:mt-2 ${
                  light ? "text-white/75" : "text-charcoal/70"
                }`}
              >
                {video.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function VideoGrid({ videos }: { videos: Video[] }) {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((video) => (
        <div key={video.id} className="bg-white border border-gray-200 shadow-xl rounded overflow-hidden">
          <VideoEmbed youtubeId={video.youtubeId} title={video.title} />
          <div className="p-5">
            <h3 className="font-serif text-lg font-medium leading-snug md:text-xl">{video.title}</h3>
            {video.description && (
              <p className="font-serif text-[15px] text-charcoal/70 leading-relaxed mt-1.5 md:text-[16px]">
                {video.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
