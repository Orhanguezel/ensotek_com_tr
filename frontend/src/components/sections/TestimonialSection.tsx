import { Reveal } from '@/components/motion/Reveal';
import type { Review } from '@/lib/api';

interface Props {
  testimonials?: Review[];
}

export function TestimonialSection({ testimonials = [] }: Props) {
  // Yalnız gerçek müşteri yorumu gösterilir; yorum yoksa bölüm hiç çizilmez.
  if (testimonials.length === 0) return null;

  return (
    <section className="section-py bg-(--color-bg-secondary)">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item, index) => (
            <Reveal key={item.id} delay={index * 80}>
              <article className="h-full rounded-lg border border-(--color-border) bg-(--color-bg) p-6">
                <div className="mb-5 flex gap-1 text-(--color-accent)" aria-label={`${item.rating}/5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} aria-hidden="true">
                      {i < Math.round(item.rating) ? '★' : '☆'}
                    </span>
                  ))}
                </div>
                <blockquote>
                  <p className="mb-6 text-sm leading-relaxed text-(--color-text-secondary)">
                    {item.comment}
                  </p>
                  <footer>
                    <cite className="not-italic">
                      <div className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-wide text-(--color-accent)">
                        {item.name}
                      </div>
                      <div className="mt-1 text-xs text-(--color-text-muted)">
                        {[item.role, item.company].filter(Boolean).join(' · ')}
                      </div>
                    </cite>
                  </footer>
                </blockquote>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
