/**
 * Optional feature photos for service detail pages (cache-busted public paths).
 */

export type ServiceFeatureImage = {
  src: string;
  alt: string;
};

export const serviceFeatureImages: Partial<
  Record<string, ServiceFeatureImage>
> = {
  "acupuncture-electro": {
    src: "/images/clinic-acupuncture-2026.webp",
    alt: "Medical acupuncture needles being placed in the upper back at Nguyen's Osteopathic Clinic",
  },
  "focused-shockwave": {
    src: "/images/clinic-desk-2026.webp",
    alt: "Focused shockwave therapy applied to the heel at Nguyen's Osteopathic Clinic",
  },
};

export function getServiceFeatureImage(
  slug: string,
): ServiceFeatureImage | undefined {
  return serviceFeatureImages[slug];
}
