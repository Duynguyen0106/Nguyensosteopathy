import type { Metadata } from "next";
import { defaultOgImage } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/Button";
import { LazyMapsEmbed } from "@/components/LazyMapsEmbed";
import { TopicClusterNav } from "@/components/TopicClusterNav";
import { bookHref, localPackFaqs } from "@/lib/seo-strategy";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Find Us & Parking",
  description:
    "How to find Nguyen's Osteopathic Clinic inside Village Pharmacy, 9 The Village, Charlton SE7 8UG — parking, Charlton station, buses, and what to do on arrival.",
  alternates: {
    canonical: "/find-us",
    languages: {
      "en-GB": "/find-us",
      "vi-VN": "/vi/find-us",
      "x-default": "/find-us",
    },
  },
  keywords: [
    "osteopath Charlton parking",
    "The Village osteopath directions",
    "Village Pharmacy osteopath",
    "Charlton station osteopath",
    "how to get to osteopath SE7",
  ],
  openGraph: {
    title: "Find Us & Parking | Nguyen's Osteopathic Clinic",
    description:
      "Directions, parking tips, and arrival guide for our Charlton SE7 clinic.",
    url: "/find-us",
    images: [defaultOgImage],
  },
};

const travel = [
  {
    title: "National Rail",
    body: "Alight at Charlton station. It is a short walk into The Village — follow signs for Charlton village and look for Village Pharmacy at number 9.",
  },
  {
    title: "Buses",
    body: "Local routes serve The Village and Charlton Church Lane. Check live boards for the nearest stop to Charlton village.",
  },
  {
    title: "Driving & parking",
    body: "On-street and nearby short-stay bays serve The Village. Allow a few extra minutes on busy days and always check signs for time limits and payment.",
  },
  {
    title: "Walking from the station",
    body: "From Charlton station, head toward The Village. Look for Village Pharmacy at number 9 — we are inside, not a street-front osteopathy shopfront.",
  },
] as const;

const arrival = [
  {
    title: "Ask at the pharmacy counter",
    body: "Tell staff you have an osteopathy appointment with Nguyen's. They will direct you to the consultation room.",
  },
  {
    title: "Arrive a few minutes early",
    body: "Especially for your first visit — useful if you are parking or finding the pharmacy for the first time.",
  },
  {
    title: "Wear comfortable clothes",
    body: "Loose clothing that lets you move your spine, hips, and shoulders helps the assessment. See the new-patient guide for a full checklist.",
  },
] as const;

export default function FindUsPage() {
  const pageLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Find us — ${site.name}`,
    url: `${site.websiteUrl}/find-us`,
    isPartOf: { "@id": `${site.websiteUrl}/#website` },
    about: { "@id": `${site.websiteUrl}/#clinic` },
    mainEntity: { "@id": `${site.websiteUrl}/#clinic` },
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: localPackFaqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />

      <section className="hero-wash border-b border-slate-200 px-5 pt-14 pb-16 md:px-8 md:pt-20 md:pb-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-teal uppercase">
            Directions · Charlton SE7
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl text-navy md:text-6xl">
            Find us &amp; parking
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
            Inside {site.address.venue} at {site.address.line1},{" "}
            {site.address.line2} — easy by rail, bus, or short-stay parking near
            Charlton village.
          </p>
          <p className="mt-3 text-sm text-slate-500">
            <Link
              href="/vi/find-us"
              className="font-semibold text-teal hover:text-teal-dark"
              hrefLang="vi-VN"
            >
              Tiếng Việt
            </Link>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink
              href={site.address.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Maps
            </ButtonLink>
            <ButtonLink href={bookHref("find-us")} variant="secondary">
              Book an appointment
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Contact / message
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white px-5 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl text-navy md:text-4xl">
            Inside the clinic
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            Private consultation and treatment space inside the pharmacy — the
            room staff will direct you to after you check in at the counter.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Image
              src="/images/clinic-consultation-2026.webp"
              alt="Austin taking a patient consultation history at Nguyen's Osteopathic Clinic"
              width={1600}
              height={900}
              sizes="(max-width: 1024px) 50vw, 33vw"
              loading="lazy"
              decoding="async"
              quality={75}
              className="aspect-[4/3] w-full object-cover object-[center_40%]"
            />
            <Image
              src="/images/clinic-cranial-2026.webp"
              alt="Gentle cranial osteopathic treatment at Nguyen's Osteopathic Clinic"
              width={1600}
              height={900}
              sizes="(max-width: 1024px) 50vw, 33vw"
              loading="lazy"
              decoding="async"
              quality={75}
              className="aspect-[4/3] w-full object-cover object-[center_35%]"
            />
            <Image
              src="/images/clinic-room-2026.webp"
              alt="Osteopath providing gentle cervical treatment in the Charlton clinic"
              width={800}
              height={600}
              sizes="(max-width: 1024px) 50vw, 33vw"
              loading="lazy"
              decoding="async"
              quality={75}
              className="aspect-[4/3] w-full object-cover object-center"
            />
            <Image
              src="/images/clinic-treatment-2026.webp"
              alt="Hands-on osteopathic treatment for the lower back and hip"
              width={800}
              height={1000}
              sizes="(max-width: 1024px) 50vw, 33vw"
              loading="lazy"
              decoding="async"
              quality={75}
              className="aspect-[4/3] w-full object-cover object-[center_40%]"
            />
            <Image
              src="/images/clinic-desk-2026.webp"
              alt="Focused shockwave therapy applied to the heel in clinic"
              width={800}
              height={1000}
              sizes="(max-width: 1024px) 50vw, 33vw"
              loading="lazy"
              decoding="async"
              quality={75}
              className="aspect-[4/3] w-full object-cover object-[center_45%]"
            />
            <Image
              src="/images/clinic-acupuncture-2026.webp"
              alt="Medical acupuncture needles placed in the upper back in clinic"
              width={800}
              height={1000}
              sizes="(max-width: 1024px) 50vw, 33vw"
              loading="lazy"
              decoding="async"
              quality={75}
              className="aspect-[4/3] w-full object-cover object-[center_35%]"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl text-navy md:text-4xl">
            How to get here
          </h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2">
            {travel.map((item) => (
              <li key={item.title}>
                <h3 className="text-lg font-semibold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 md:text-base">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-navy">
                Pharmacy building hours
              </h3>
              <ul className="mt-3 space-y-2 text-sm font-medium text-slate-700">
                {site.hours.map((row) => (
                  <li key={row.days}>
                    <span className="text-navy">{row.days}</span> · {row.time}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-navy">
                Bookable osteopathy days
              </h3>
              <ul className="mt-3 space-y-2 text-sm font-medium text-slate-700">
                {site.booking.hours.map((row) => (
                  <li key={row.days}>
                    <span className="text-navy">{row.days}</span> · {row.time}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                {site.booking.closedDaysLabel
                  ? `Closed ${site.booking.closedDaysLabel}. Live slots are always shown in the booking calendar.`
                  : "Open every day. Live slots are always shown in the booking calendar."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl text-navy md:text-4xl">
            On arrival
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {arrival.map((item, index) => (
              <li key={item.title}>
                <p className="text-xs font-semibold tracking-[0.2em] text-teal uppercase">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm text-slate-600">
            First visit?{" "}
            <Link
              href="/new-patients"
              className="font-semibold text-teal hover:text-teal-dark"
            >
              New patient guide →
            </Link>
            {" · "}
            <Link
              href="/blog/parking-osteopath-charlton-the-village"
              className="font-semibold text-teal hover:text-teal-dark"
            >
              Longer parking article
            </Link>
          </p>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-3xl text-navy">Map</h2>
              <p className="mt-2 text-sm text-slate-600">
                {site.address.line1}, Charlton — inside the pharmacy, not a
                separate street entrance.
              </p>
            </div>
            <ButtonLink
              href={site.address.mapsUrl}
              variant="navy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Google Maps
            </ButtonLink>
          </div>
          <div className="mt-8">
            <LazyMapsEmbed
              title="Map to Nguyen's Osteopathic Clinic, 9 The Village Charlton"
              src={site.address.mapsEmbedUrl}
            />
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href={bookHref("find-us")}>Book online</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Contact
            </ButtonLink>
            <ButtonLink href={site.phoneHref} variant="secondary">
              Call {site.phone}
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-50 px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl text-navy md:text-4xl">
            Local visit questions
          </h2>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
            Clear answers for Charlton locals — also useful as Google Business
            Profile Q&amp;A seeds.
          </p>
          <ul className="mt-10 grid gap-8 md:grid-cols-2">
            {localPackFaqs.map((item) => (
              <li key={item.question}>
                <h3 className="text-lg font-semibold text-navy">
                  {item.question}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 md:text-base">
                  {item.answer}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <TopicClusterNav clusterId="access" />
    </div>
  );
}
