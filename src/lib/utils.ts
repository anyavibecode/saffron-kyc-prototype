import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Склеивает классы Tailwind; при конфликте побеждает последний. Так же, как в shadcn.
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
