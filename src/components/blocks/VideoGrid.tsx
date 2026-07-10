import type { Video } from "@/content/videos";

export function VideoEmbed({ youtubeId, title }: { youtubeId: string; title: string }) {
  return (
    <div className="relative w-full aspect-video bg-charcoal">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
      />
    </div>
  );
}

export function VideoGrid({ videos }: { videos: Video[] }) {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((video) => (
        <div key={video.id} className="bg-white border border-gray-200 shadow-xl">
          <VideoEmbed youtubeId={video.youtubeId} title={video.title} />
          <div className="p-5">
            <h3 className="font-serif text-xl font-medium leading-snug">{video.title}</h3>
            {video.description && (
              <p className="font-serif text-[16px] text-charcoal/70 leading-relaxed mt-1.5">
                {video.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
