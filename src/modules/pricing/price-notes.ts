import { SMALL_BUSINESS, VAT_RATE_PERCENT } from "./vat";

// Mandatory price information for German consumers (PAngV).
export const SMALL_BUSINESS_NOTE = "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.";
export const MARGIN_NOTE = "Differenzbesteuert nach § 25a UStG (Gebrauchtgegenstände/Sonderregelung), MwSt. nicht ausweisbar.";

/** Stands under lists of prices, which may mix regularly taxed and margin goods. */
export const PRICE_NOTE = SMALL_BUSINESS
  ? `${SMALL_BUSINESS_NOTE} Alle Preise zzgl. Versandkosten.`
  : `Alle Preise inkl. ${VAT_RATE_PERCENT} % MwSt. (bei differenzbesteuerten Artikeln nicht ausweisbar), zzgl. Versandkosten.`;
