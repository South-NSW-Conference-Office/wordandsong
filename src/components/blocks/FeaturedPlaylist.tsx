export function FeaturedPlaylist({
  playlistId,
  title,
  description,
}: {
  playlistId: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="bg-white border border-gray-200 shadow-xl rounded overflow-hidden">
      <div className="relative w-full aspect-video bg-charcoal">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      </div>
      <div className="p-6 md:p-8 text-center">
        <h3 className="font-serif text-2xl font-medium">{title}</h3>
        {description && (
          <p className="font-serif text-[17px] text-charcoal/75 leading-relaxed mt-2 max-w-xl mx-auto">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
