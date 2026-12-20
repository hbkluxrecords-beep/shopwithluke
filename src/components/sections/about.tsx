import Image from "next/image";
import { PlaceholderFrame } from "@/components/media/placeholder-frame";
import type { SiteConfig } from "@/content/types";
import { imageSrc } from "@/lib/media";

export function AboutSection({ about }: { about: SiteConfig["about"] }) {
  const portrait = imageSrc(about.portrait);

  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-grip">
      <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="grid gap-x-14 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="frame-shell aspect-[4/5] w-full max-w-[26rem]">
              {portrait ? (
                about.portrait.width && about.portrait.height ? (
                  <Image
                    src={portrait}
                    alt={about.portrait.alt}
                    width={about.portrait.width}
                    height={about.portrait.height}
                    sizes="(min-width: 1024px) 26rem, 90vw"
                    className="size-full object-cover"
                  />
                ) : (
                  <Image
                    src={portrait}
                    alt={about.portrait.alt}
                    fill
                    sizes="(min-width: 1024px) 26rem, 90vw"
                    className="object-cover"
                  />
                )
              ) : (
                <PlaceholderFrame
                  kind="Portrait"
                  reason="Photo not added yet"
                  path="public/media/about/portrait.jpg"
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <h2 id="about-title" className="type-section max-w-[12ch]">
              {about.title}
            </h2>
            <div className="mt-8 max-w-[62ch] space-y-5 font-serif text-read text-bounce/90">
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
            <dl className="mt-12 grid gap-x-10 border-t border-grip sm:grid-cols-2">
              {about.facts.map((fact) => (
                <div key={fact.term} className="border-b border-grip py-4">
                  <dt className="text-label text-scrim">{fact.term}</dt>
                  <dd className="mt-1 text-ui text-bounce">{fact.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
