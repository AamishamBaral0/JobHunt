const photos = [
  { src: "/gallery/job-1.jpeg", title: "Find your role" },
  { src: "/gallery/job-2.jpeg", title: "Meet employers" },
  { src: "/gallery/job-3.jpeg", title: "Grow your career" },
];

export default function Gallery() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h2 className="text-center text-3xl font-bold">Life at work</h2>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {photos.map((p) => (
          <figure key={p.src} className="group relative overflow-hidden rounded-xl">
            <img
              src={p.src}
              alt={p.title}

              loading="lazy"
              className="aspect-3/2 w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-black/60 p-3 text-white">
              {p.title}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}