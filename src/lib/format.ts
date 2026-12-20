import type { Figure } from "@/content/types";

const integer = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats a raw number the way a figure asks for it (no suffix). */
export function formatNumber(value: number, format: Figure["format"] = "integer") {
  return format === "currency" ? currency.format(value) : integer.format(value);
}

/** The full display string for a figure, e.g. "20,000+" or "$1,609.38". */
export function formatFigure(figure: Pick<Figure, "value" | "format" | "suffix">) {
  return `${formatNumber(figure.value, figure.format)}${figure.suffix ?? ""}`;
}
