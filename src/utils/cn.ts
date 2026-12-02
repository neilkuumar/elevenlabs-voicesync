import classNames from "classnames";
import { twMerge } from "tailwind-merge";

/**
 * Joins class names and resolves conflicting Tailwind classes.
 * The ElevenLabs UI components import this as `cn`.
 */
export function cn(...inputs: classNames.ArgumentArray) {
  return twMerge(classNames(inputs));
}
