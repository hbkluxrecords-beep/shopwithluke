import type { SiteConfig } from "@/content/types";
import { InquiryForm } from "./inquiry-form";

export function ContactSection({
  section,
  creator,
  email,
  inquiry,
}: {
  section: SiteConfig["contactSection"];
  creator: SiteConfig["creator"];
  email: string;
  inquiry: SiteConfig["inquiry"];
}) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-grip">
      <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <h2 id="contact-title" className="type-hero text-[clamp(4rem,1.5rem+11vw,11.5rem)]">
          {section.title}
        </h2>
        <div className="mt-10 grid gap-x-14 gap-y-14 lg:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="max-w-[38ch] font-serif text-read text-bounce/85 sm:text-lede">
              {section.lede}
            </p>

            <h3 className="mt-12 text-ui font-medium text-scrim">Or reach out directly</h3>
            <ul className="mt-4 border-t border-grip">
              <li className="border-b border-grip">
                <a
                  href={creator.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-baseline justify-between gap-4 py-4"
                >
                  <span className="text-ui text-scrim">TikTok</span>
                  <span className="text-read text-bounce underline decoration-bounce/0 underline-offset-[5px] transition-colors group-hover:decoration-bounce">
                    {creator.handle}
                  </span>
                </a>
              </li>
              <li className="border-b border-grip">
                {email ? (
                  <a
                    href={`mailto:${email}`}
                    className="group flex items-baseline justify-between gap-4 py-4"
                  >
                    <span className="text-ui text-scrim">Email</span>
                    <span className="break-all text-read text-bounce underline decoration-bounce/0 underline-offset-[5px] transition-colors group-hover:decoration-bounce">
                      {email}
                    </span>
                  </a>
                ) : (
                  <div className="flex items-baseline justify-between gap-4 py-4">
                    <span className="text-ui text-scrim">Email</span>
                    <span className="border border-dashed border-bounce/25 px-2 py-1 text-label text-scrim">
                      Placeholder: business email not added yet
                    </span>
                  </div>
                )}
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <InquiryForm
              email={email}
              tiktokUrl={creator.tiktokUrl}
              handle={creator.handle}
              types={inquiry.types}
              budgets={inquiry.budgets}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
