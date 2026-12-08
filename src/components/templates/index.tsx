import type { TplIndustry } from "./model";
import { TPL_CRM, TPL_ECOM, TPL_FINTECH, TPL_HOTEL, TPL_HR, TPL_MARKETING, TPL_REALESTATE, TPL_RESTAURANT, TPL_RETAIL, TPL_SAAS } from "./data-ops";
import { TPL_AGRI, TPL_AUTO, TPL_CLINIC, TPL_CONSTRUCTION, TPL_GYM, TPL_LOGISTICS, TPL_MANUFACTURING, TPL_PHARMACY, TPL_SALON, TPL_SCHOOL, TPL_WAREHOUSE } from "./data-field";

/** Every industry template, in the order the Templates page shows them. Add a new one here. */
export const TEMPLATES: TplIndustry[] = [
  TPL_SAAS, TPL_ECOM, TPL_RETAIL, TPL_RESTAURANT, TPL_HOTEL, TPL_CLINIC, TPL_PHARMACY,
  TPL_MANUFACTURING, TPL_LOGISTICS, TPL_WAREHOUSE, TPL_CONSTRUCTION, TPL_REALESTATE, TPL_FINTECH,
  TPL_SCHOOL, TPL_HR, TPL_CRM, TPL_MARKETING, TPL_GYM, TPL_SALON, TPL_AUTO, TPL_AGRI,
];
export const templateBySlug = (slug: string) => TEMPLATES.find((t) => t.slug === slug);
