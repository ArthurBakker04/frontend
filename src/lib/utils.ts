import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Verwijdert bulletpoints en list markers uit tekst
 */
export function removeBulletpoints(text: string): string {
  return text
    // Remove HTML list tags first
    .replace(/<\/?[uo]l[^>]*>/gi, '')
    .replace(/<\/?li[^>]*>/gi, '')
    // Remove bulletpoints and list markers everywhere (not just line start)
    .replace(/[•◦▪▫]\s*/g, '') // Remove bullet characters anywhere
    .replace(/[\s]*[\-\*\+]\s+/g, ' ') // Remove dashes, asterisks, plus at start of lines or after spaces
    .replace(/[\s]*\d+[\.\)]\s+/g, ' ') // Remove numbered list markers
    .replace(/[\s]*[a-z][\.\)]\s+/g, ' ') // Remove lettered list markers
    // Remove trailing bulletpoints at end of text
    .replace(/[\s]*[•◦▪▫\-\*\+][\s]*$/g, '')
    // Clean up multiple spaces
    .replace(/\s{2,}/g, ' ')
    // Trim each line
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join('\n')
    .trim();
}

