import { BRANDS, DEFAULT_BRAND, type BrandId } from "./brands";

const id = (import.meta.env.VITE_BRAND as BrandId) || DEFAULT_BRAND;
const brand = BRANDS[id] ?? BRANDS[DEFAULT_BRAND];

export default {
  ...brand,
  falls: brand.name === BRANDS.raisedown.name,
  email: import.meta.env.VITE_CONTACT_EMAIL || "partnerships@raise.usamif.com",
};
