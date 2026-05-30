/**
 * Booking lane service catalog, Sela Aesthetic Studio.
 *
 * Mock data only, three categories of aesthetic-medicine services. Used by the
 * category picker, service picker, time picker (summary), and confirmation
 * screens. Sela is a non-surgical retail med spa: injectables, skin, and laser.
 */

export type IconName =
  | "syringe"
  | "sparkles"
  | "wave"
  | "body"
  | "drop"
  | "face"
  | "bust"
  | "question";

export type Service = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  /** Free-form display price, e.g. "From $245" or "From $12/unit". */
  priceFrom: string;
  /** Numeric price in cents, the same base as priceFrom, used for member-discount math. */
  priceFromCents: number;
  /** Parent category, used to resolve per-category membership discounts. */
  categoryId: "injectables" | "skin" | "laser";
};

export type ServiceCategory = {
  id: string;
  name: string;
  description: string;
  iconName: IconName;
  services: Service[];
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "injectables",
    name: "Injectables",
    description: "Botox, filler, and biostimulators by experienced injectors.",
    iconName: "syringe",
    services: [
      {
        id: "botox",
        name: "Botox",
        description:
          "Wrinkle relaxer for forehead, glabella, and crow's feet.",
        durationMinutes: 30,
        priceFrom: "From $12/unit",
        priceFromCents: 1200,
        categoryId: "injectables",
      },
      {
        id: "lip-filler",
        name: "Lip filler",
        description:
          "Subtle definition and volume. Fully reversible.",
        durationMinutes: 45,
        priceFrom: "From $675",
        priceFromCents: 67500,
        categoryId: "injectables",
      },
      {
        id: "cheek-filler",
        name: "Cheek filler",
        description:
          "Mid-face definition. Restores volume without changing your face shape.",
        durationMinutes: 45,
        priceFrom: "From $850",
        priceFromCents: 85000,
        categoryId: "injectables",
      },
      {
        id: "chin-jaw-filler",
        name: "Chin & jaw filler",
        description: "Lower face contouring and balance.",
        durationMinutes: 60,
        priceFrom: "From $950",
        priceFromCents: 95000,
        categoryId: "injectables",
      },
      {
        id: "sculptra",
        name: "Sculptra",
        description:
          "Biostimulator that builds collagen over 3-6 months.",
        durationMinutes: 60,
        priceFrom: "From $900/vial",
        priceFromCents: 90000,
        categoryId: "injectables",
      },
      {
        id: "botox-touchup",
        name: "Botox touch-up",
        description:
          "For existing patients. 10-minute visit, less than 10 units.",
        durationMinutes: 15,
        priceFrom: "From $120",
        priceFromCents: 12000,
        categoryId: "injectables",
      },
    ],
  },
  {
    id: "skin",
    name: "Skin",
    description: "Facials, peels, microneedling, and resurfacing.",
    iconName: "sparkles",
    services: [
      {
        id: "hydrafacial",
        name: "Signature HydraFacial",
        description:
          "Cleanse, exfoliate, extract, hydrate.",
        durationMinutes: 45,
        priceFrom: "From $245",
        priceFromCents: 24500,
        categoryId: "skin",
      },
      {
        id: "hydrafacial-deluxe",
        name: "HydraFacial Deluxe",
        description: "Signature plus LED therapy and a booster serum.",
        durationMinutes: 60,
        priceFrom: "From $325",
        priceFromCents: 32500,
        categoryId: "skin",
      },
      {
        id: "microneedling",
        name: "Microneedling",
        description: "Texture, fine lines, scarring. PRP add-on available.",
        durationMinutes: 60,
        priceFrom: "From $350",
        priceFromCents: 35000,
        categoryId: "skin",
      },
      {
        id: "chemical-peel-light",
        name: "Light chemical peel",
        description: "Brightens and refines texture. No downtime.",
        durationMinutes: 30,
        priceFrom: "From $185",
        priceFromCents: 18500,
        categoryId: "skin",
      },
      {
        id: "chemical-peel-medium",
        name: "Medium chemical peel",
        description:
          "Deeper resurfacing; 3-5 days of peeling.",
        durationMinutes: 45,
        priceFrom: "From $425",
        priceFromCents: 42500,
        categoryId: "skin",
      },
      {
        id: "dermaplaning",
        name: "Dermaplaning",
        description:
          "Manual exfoliation; pairs with facials.",
        durationMinutes: 30,
        priceFrom: "From $135",
        priceFromCents: 13500,
        categoryId: "skin",
      },
      // SELA-NOTE: LED light therapy added for the Skin Society included-treatment
      // menu (members pick one of HydraFacial / Light peel / Dermaplaning / LED
      // monthly). Phase 3 strips prices from the menu, so leaving priceFrom blank
      // is intentional. priceFromCents kept at 0 to keep the type happy.
      {
        id: "led-light-therapy",
        name: "LED light therapy",
        description:
          "Red and near-infrared light. Calms redness and supports recovery.",
        durationMinutes: 30,
        priceFrom: "",
        priceFromCents: 0,
        categoryId: "skin",
      },
    ],
  },
  {
    id: "laser",
    name: "Laser",
    description: "Hair removal, photofacials, and resurfacing.",
    iconName: "wave",
    services: [
      {
        id: "laser-hair-small",
        name: "Laser hair removal (small area)",
        description:
          "Lip, chin, underarms, or bikini line. Package of 6 for best results.",
        durationMinutes: 30,
        priceFrom: "From $185/session",
        priceFromCents: 18500,
        categoryId: "laser",
      },
      {
        id: "laser-hair-large",
        name: "Laser hair removal (large area)",
        description:
          "Legs, back, full bikini, or Brazilian. Package of 6 for best results.",
        durationMinutes: 60,
        priceFrom: "From $450/session",
        priceFromCents: 45000,
        categoryId: "laser",
      },
      {
        id: "ipl-photofacial",
        name: "IPL photofacial",
        description:
          "Targets sun damage, redness, pigmentation. 3-session series typical.",
        durationMinutes: 45,
        priceFrom: "From $385",
        priceFromCents: 38500,
        categoryId: "laser",
      },
      {
        id: "clear-brilliant",
        name: "Clear + Brilliant",
        description: "Gentle laser resurfacing with minimal downtime.",
        durationMinutes: 60,
        priceFrom: "From $500",
        priceFromCents: 50000,
        categoryId: "laser",
      },
    ],
  },
];

export function getCategoryById(id: string): ServiceCategory | undefined {
  return SERVICE_CATEGORIES.find((c) => c.id === id);
}

export function getServiceById(
  categoryId: string,
  serviceId: string,
): Service | undefined {
  return getCategoryById(categoryId)?.services.find((s) => s.id === serviceId);
}

import { config } from "@/lib/config";

/**
 * Time-picker provider list, derived from the practice's provider roster
 * with a synthetic "any available" option for patients who don't have a
 * preference. Variant changes to config.practice.providers propagate here.
 */
export const PROVIDERS: ReadonlyArray<{ id: string; name: string }> = [
  { id: "any", name: "Any available provider" },
  ...config.practice.providers.map((p) => ({ id: p.id, name: p.name })),
];

export type ProviderId = string;

export function getProviderName(id: string): string {
  return (
    PROVIDERS.find((p) => p.id === id)?.name ?? "Any available provider"
  );
}

