/**
 * Photo registry.
 *
 * Every image on the site is declared here with its licence and attribution.
 * All of these are freely licensed stock/documentary photographs of real West
 * Sussex places — they are NOT photographs of Western Cars vehicles, drivers or
 * customers, and nothing on the site presents them as such.
 *
 * REPLACING THESE WITH THE COMPANY'S OWN PHOTOGRAPHY:
 *   1. Drop the new file into `public/images/`.
 *   2. Point the `src` here at it and update `alt`.
 *   3. Set `credit: null` — owned photography needs no attribution, and the
 *      credits block on /about hides any entry with a null credit.
 */

export type Credit = {
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  /** Note any change we made — CC BY-SA requires derivatives to be flagged. */
  modified?: string;
};

export type Photo = {
  src: string;
  alt: string;
  /** null for the company's own photography. */
  credit: Credit | null;
};

const CC_BY_2 = "https://creativecommons.org/licenses/by/2.0";
const CC_BY_4 = "https://creativecommons.org/licenses/by/4.0";
const CC_BY_SA_2 = "https://creativecommons.org/licenses/by-sa/2.0";
const CC_BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0";
const COMMONS = "https://commons.wikimedia.org/wiki/File:";

/** Every car photo was cropped — see scratchpad/crop_cars.js for the regions. */
const CROPPED = "Cropped from the original.";

export const photos = {
  /* ── Vehicles ─────────────────────────────────────────────────────────
     Representative vehicles of the types we run. Cropped to remove the
     non-UK registration plates that appear in the source photographs. */

  carMpvFront: {
    src: "/images/car-mpv-front.jpeg",
    alt: "A Western Cars people carrier used for group and airport journeys.",
    credit: null,
  },
  carMpvSide: {
    src: "/images/car-mpv-side.png",
    alt: "A Western Cars people carrier ready for local and airport journeys.",
    credit: null,
  },
  carExecutive: {
    src: "/images/car-executive.jpg",
    alt: "A black Mercedes-Benz S-Class executive saloon.",
    credit: {
      author: "Alexander Migl",
      license: "CC BY-SA 4.0",
      licenseUrl: CC_BY_SA_4,
      sourceUrl: `${COMMONS}Mercedes-Benz_W223_IAA_2021_1X7A0206.jpg`,
      modified: CROPPED,
    },
  },
  carSaloon: {
    src: "/images/car-saloon.png",
    alt: "A Western Cars saloon used for everyday journeys.",
    credit: null,
  },
  carEstate: {
    src: "/images/car-estate.png",
    alt: "A Western Cars estate vehicle with luggage space for airport journeys.",
    credit: null,
  },
  carAccessible: {
    src: "/images/car-mpv-side.png",
    alt: "A Western Cars people carrier suitable for assisted and group journeys.",
    credit: null,
  },

  /* ── Places ───────────────────────────────────────────────────────── */

  gatwick: {
    src: "/images/gatwick-south-terminal.jpg",
    alt: "Aircraft parked at the stands at Gatwick Airport South Terminal under grey cloud.",
    credit: {
      author: "Bill Boaden",
      license: "CC BY-SA 2.0",
      licenseUrl: CC_BY_SA_2,
      sourceUrl: `${COMMONS}Gatwick_Airport_South_Terminal_-_geograph.org.uk_-_5918604.jpg`,
    },
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

/** Every distinct credit, for the attribution block on /about. */
export const photoCredits = Object.values(photos)
  .filter((p): p is Photo & { credit: Credit } => p.credit !== null)
  .map((p) => ({ ...p.credit, src: p.src }));
