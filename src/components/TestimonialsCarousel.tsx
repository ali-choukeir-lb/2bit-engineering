import Image from 'next/image'

type Testimonial = {
  quote: string
  name: string
  role: string
  tag: string
  image: string
}

export default function TestimonialsGrid({ items }: { items: Testimonial[] }) {
  return (
    <div className="scrollbar-hide flex snap-x snap-mandatory gap-5 overflow-x-auto lg:grid lg:grid-cols-3 lg:overflow-visible lg:snap-none">
      {items.map((t) => (
        <figure
          key={t.name}
          className="card-trace glass-card snap-start shrink-0 w-[82vw] sm:w-[60vw] lg:w-auto flex flex-col gap-5 rounded-2xl p-7 text-center"
        >
          <span
            aria-hidden
            className="block font-display text-7xl leading-none select-none"
            style={{
              color: "var(--primary-color)",
              textShadow: "0 0 24px rgba(0,90,220,0.45)",
              lineHeight: 0.75,
            }}
          >
            &ldquo;
          </span>

          <blockquote className="flex-1 text-lg font-medium text-on-secondary/90 leading-relaxed md:text-xl">
            {t.quote}
          </blockquote>

          <figcaption className="flex flex-col items-center gap-3 border-t border-[var(--glass-border)] pt-5">
            <Image
              src={t.image}
              alt={t.name}
              width={52}
              height={52}
              className="size-[52px] rounded-full object-contain ring-2 ring-primary/30"
            />
            <div className="flex flex-col items-center gap-1.5">
              <span className="font-bold text-on-secondary">{t.name}</span>
              <span className="text-sm text-on-secondary/65">{t.role}</span>
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                style={{
                  background: "rgba(0,90,220,0.14)",
                  border: "1px solid rgba(0,90,220,0.32)",
                  color: "#90b8ff",
                }}
              >
                {t.tag}
              </span>
            </div>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
