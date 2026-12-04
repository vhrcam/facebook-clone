export const CATEGORIES = [
  { slug: "vehicles", label: "Vehicles" },
  { slug: "propertyrentals", label: "Property Rentals" },
  { slug: "apparel", label: "Apparel" },
  { slug: "classifieds", label: "Classifieds" },
  { slug: "electronics", label: "Electronics" },
  { slug: "entertainment", label: "Entertainment" },
  { slug: "family", label: "Family" },
  { slug: "free", label: "Free Stuff" },
  { slug: "garden", label: "Garden & Outdoor" },
  { slug: "hobbies", label: "Hobbies" },
  { slug: "home", label: "Home Goods" },
  { slug: "homeimprovement", label: "Home Improvement Supplies" },
  { slug: "instruments", label: "Musical Instruments" },
  { slug: "office", label: "Office Supplies" },
  { slug: "pets", label: "Pet Supplies" },
  { slug: "sports", label: "Sporting Goods" },
  { slug: "toys", label: "Toys & Games" },
] as const;

export type Category = (typeof CATEGORIES)[number]["slug"];

export const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "used_like_new", label: "Used - Like New" },
  { value: "used_good", label: "Used - Good" },
  { value: "used_fair", label: "Used - Fair" },
] as const;

export const categoryLabel = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.label ?? "Marketplace";
export const conditionLabel = (value: string) => CONDITIONS.find((c) => c.value === value)?.label ?? "Used";
export const formatPrice = (price: number) => (price === 0 ? "Free" : `$${price.toLocaleString("en-US")}`);
