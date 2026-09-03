import { VideoFacade } from "./VideoFacade";

/**
 * The featured playlist, shown as a poster with our own play button.
 *
 * `posterVideoId` supplies the still — callers pass the newest video in the
 * playlist so the poster keeps itself current. Without it the block falls back
 * to a plain embed, which is correct but wears YouTube's title bar.
 */
export function FeaturedPlaylist({
  playlistId,
  title,
  description,
  posterVideoId,
}: {
  playlistId: string;
  title: string;
  description?: string;
  posterVideoId?: string;
}) {
  return (
    <div className="bg-white border border-gray-200 shadow-xl rounded overflow-hidden">
      <div className="relative w-full aspect-video bg-charcoal">
        {posterVideoId ? (
          <VideoFacade
            youtubeId={posterVideoId}
            playlistId={playlistId}
            title={title}
            size="lg"
            sizes="(max-width: 768px) 100vw, 48rem"
          />
        ) : (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        )}
      </div>
      <div className="p-6 md:p-8 text-center">
        <h3 className="font-serif text-xl font-medium md:text-2xl">{title}</h3>
        {description && (
          <p className="font-serif text-[15px] text-charcoal/75 leading-relaxed mt-2 max-w-xl mx-auto md:text-[17px]">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
