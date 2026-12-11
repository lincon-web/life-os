
import type { DateFormat } from "@/types/settings";

export function formatDate(
  date: Date | string,
  format: DateFormat = "DD/MM/YYYY"
): string {
  const value = typeof date === "string" ? new Date(`${date}T00:00:00`) : date;

  if (Number.isNaN(value.getTime())) {
    return "";
  }

  const day = String(value.getDate()).padStart(2, "0");
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const year = value.getFullYear();

  switch (format) {
    case "MM/DD/YYYY":
      return `${month}/${day}/${year}`;

    case "YYYY-MM-DD":
      return `${year}-${month}-${day}`;

    case "DD/MM/YYYY":
    default:
      return `${day}/${month}/${year}`;
  }
}
