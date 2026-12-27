import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind siniflərini birləşdirir, ziddiyyətdə sonuncu qalib gəlir. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
