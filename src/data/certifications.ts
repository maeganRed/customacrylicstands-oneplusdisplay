import type { Certification } from "../types";
import { images } from "./images";

/**
 * The certification marks shown by the home page and the about page band.
 *
 * Names are stated as held; no certificate numbers, audit IDs or expiry dates
 * are published — copies go out with the quote, which is the same line the
 * rest of the site takes (see the FAQ answer on certificates).
 */
export const certifications: Certification[] = [
  {
    name: "amfori BSCI",
    detail: "Audited ethical factory practices for smooth retail vendor onboarding.",
    image: images.certBsci,
    alt: "amfori BSCI social compliance certification mark",
  },
  {
    name: "CE",
    detail: "Certified European conformity for seamless EU market entry.",
    image: images.certCe,
    alt: "CE conformity marking",
  },
  {
    name: "FSC",
    detail: "Responsibly sourced materials supporting your brand's sustainability goals.",
    image: images.certFsc,
    alt: "FSC chain of custody certification mark",
  },
  {
    name: "RoHS",
    detail: "Non-toxic, odor-free materials safe for indoor retail spaces.",
    image: images.certRohs,
    alt: "RoHS compliance mark",
  },
  {
    name: "Sedex",
    detail: "Transparent ethical supply chain data your compliance team can verify.",
    image: images.certSedex,
    alt: "Sedex ethical trade audit mark",
  },
  {
    name: "UL",
    detail: "Recognized electrical components for safe LED and lighted displays.",
    image: images.certUl,
    alt: "UL certification mark",
  },
];
