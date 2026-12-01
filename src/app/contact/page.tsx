import Link from "next/link";
import {
  PageHero,
  PhoneIcon,
  Section,
  SectionHead,
  WhatsAppIcon,
} from "@/components/ui";
import { ContactForm } from "@/components/contact-form";
import { business } from "@/lib/business";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata = {
  title: "Contact Western Cars Oxted | Call or WhatsApp",
  description: `Contact ${business.name}: call ${business.phone} or WhatsApp ${business.whatsapp}. Answered ${business.hours}.`,
  alternates: { canonical: "/contact" },
};

const channels = [
  {
    key: "phone",
    label: "Call the office",
    value: business.phone,
    href: business.phoneHref,
    note: "The fastest way to book, and the only way to get a price in under a minute. Answered day and night.",
    Icon: PhoneIcon,
    external: false,
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    value: business.whatsapp,
    href: business.whatsappHref,
    note: "Good for sending a flight number, an address or a photo of a parking spot — and you keep a copy of the conversation.",
    Icon: WhatsAppIcon,
    external: true,
  },
];

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Contact", path: "/contact" },
            ]),
          ),
        }}
      />

      <PageHero
        eyebrow="CONTACT"
        photo="carMpvSide"
        title="Get hold of us"
        lede={`One number, answered ${business.hours}. For anything time-critical, call rather than message — you will have a price and a confirmed car before you hang up.`}
        trail={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />

      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          {channels.map(({ key, label, value, href, note, Icon, external }) => (
            <a
              key={key}
              href={href}
              {...(external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="group flex flex-col rounded-lg border border-line bg-surface p-6 transition-[border-color,box-shadow] duration-150 ease-standard hover:border-primary hover:shadow-sm"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-sm bg-mist/40 text-primary">
                <Icon />
              </span>
              <span className="mt-6 text-xs font-semibold tracking-[0.08em] text-muted">
                {label.toUpperCase()}
              </span>
              <span className="mt-2 text-lg font-bold break-words text-ink transition-colors duration-150 ease-standard group-hover:text-primary">
                {value}
              </span>
              <span className="mt-4 flex-1 text-sm text-muted">{note}</span>
              {external ? (
                <span className="sr-only">(opens in a new tab)</span>
              ) : null}
            </a>
          ))}
        </div>
      </Section>

      <Section ground="mist">
        <div className="grid gap-9 lg:grid-cols-2 lg:items-start">
          <div>
            <SectionHead
              eyebrow="WHEN WE ANSWER"
              title="Open 24/7, every day"
              lede="Open Monday through Sunday, 24 hours a day. Including bank holidays, Christmas Day and New Year. Early-morning airport runs and late-night returns are routine work, not an exception."
            />
            <dl className="mt-7 grid gap-4">
              {[
                ["Bookings and quotes", "Any hour, by phone or WhatsApp"],
                ["Account enquiries", "By email, replied to within one working day"],
                ["Wedding and event planning", "By email or a call at a time that suits you"],
                ["Same-day courier jobs", "Call the office — we will give you a collection time"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="grid gap-1 border-b border-line pb-4 last:border-0 last:pb-0"
                >
                  <dt className="text-sm font-semibold">{k}</dt>
                  <dd className="text-sm text-muted">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-lg border border-line bg-surface p-6 shadow-sm">
            <h2 className="text-lg font-bold">
              Booking by phone? Have these ready
            </h2>
            <p className="mt-3 text-sm text-muted">
              With these five things we can usually quote and confirm in a
              single call.
            </p>
            <ol className="mt-6 grid gap-4">
              {[
                "Pickup address and destination",
                "Date and pickup time",
                "Number of passengers",
                "Number of large suitcases",
                "Flight number, if it is an airport arrival",
              ].map((item, i) => (
                <li key={item} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-primary text-xs font-bold text-surface"
                  >
                    {i + 1}
                  </span>
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 border-t border-line pt-6 text-sm text-muted">
              Would rather write it down?{" "}
              <Link
                href="/book"
                className="font-semibold text-primary underline transition-colors duration-150 ease-standard hover:text-primary"
              >
                Use the quote form
              </Link>{" "}
              and we will come back to you with a fixed price.
            </p>
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <SectionHead
            eyebrow="MESSAGE US"
            title="Send us a message"
            lede="For quotes, account enquiries and anything that is not urgent. For a taxi now, call us."
          />
          <div className="rounded-lg border border-line bg-surface p-6 shadow-sm md:p-8">
            <ContactForm />
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
          <div className="overflow-hidden rounded-lg border border-line bg-mist shadow-sm">
            <iframe
              title={`Map of Oxted, Surrey, the centre of the area ${business.name} covers`}
              src={business.mapEmbedUrl}
              width="100%"
              height="420"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block border-0"
            />
          </div>
          <div className="rounded-lg border border-line bg-surface p-6 shadow-sm md:p-8">
            <h2 className="text-2xl font-bold">Our address</h2>
            <address className="mt-4 text-sm leading-relaxed not-italic text-muted">
              {business.name}<br />
              Based in {business.addressLocality}, {business.addressRegion}<br />
              Covering {business.regionLong}<br />
              United Kingdom
            </address>
            <div className="mt-6 grid gap-3">
              <a
                href={business.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline"
              >
                Open in Google Maps
              </a>
              <a
                href={business.trustpilotUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline"
              >
                Leave a Trustpilot review
              </a>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
