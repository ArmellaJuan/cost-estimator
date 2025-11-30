import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formats a number with comma for decimals and dot for thousands
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @param removeTrailingZeros - Whether to remove trailing zeros (default: false)
 * @returns Formatted string like "1.000,00" or "1.234,5" or "1.000"
 */
export function formatNumber(value: number, decimals: number = 2, removeTrailingZeros: boolean = false): string {
  const fixed = value.toFixed(decimals);
  const [integerPart, decimalPart] = fixed.split('.');
  
  // Add thousand separators (dots) to integer part
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  
  // Remove trailing zeros from decimal part if requested
  let finalDecimalPart = decimalPart;
  if (removeTrailingZeros) {
    finalDecimalPart = decimalPart.replace(/0+$/, '');
  }
  
  // If there are no decimals left, return just the integer part
  if (finalDecimalPart === '') {
    return formattedInteger;
  }
  
  // Otherwise return with comma separator
  return `${formattedInteger},${finalDecimalPart}`;
}

/**
 * Formats a number as currency in the format $1.000,00
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted string like "$1.000,00"
 */
export function formatPrice(value: number, decimals: number = 2): string {
  return `$${formatNumber(value, decimals)}`;
}

/**
 * Converts a quantity from a given unit to grams
 * @param value - The quantity to convert
 * @param unitAbbreviation - The unit abbreviation (g, kg, ml, l)
 * @returns The quantity in grams
 */
export function convertToGrams(value: number, unitAbbreviation: string): number {
  const unit = unitAbbreviation.toLowerCase();
  
  switch (unit) {
    case 'g':
      return value;
    case 'kg':
      return value * 1000;
    case 'ml':
      // Assuming 1ml ≈ 1g for water-based products
      return value;
    case 'l':
      // Assuming 1l ≈ 1000g for water-based products
      return value * 1000;
    default:
      // Default to grams if unit is unknown
      return value;
  }
}

/**
 * Formats a quantity with its unit, converting to smaller units if less than 1
 * @param value - The quantity to format
 * @param unitAbbreviation - The unit abbreviation (g, kg, ml, l)
 * @returns Formatted string like "500ml" or "800g" or "1,5l" or "2kg"
 */
export function formatQuantityWithUnit(value: number, unitAbbreviation: string): string {
  const unit = unitAbbreviation.toLowerCase();
  
  // If value is less than 1, convert to smaller unit
  if (value < 1) {
    switch (unit) {
      case 'l':
        // Convert liters to milliliters
        return `${formatNumber(value * 1000, 2, true)}ml`;
      case 'kg':
        // Convert kilograms to grams
        return `${formatNumber(value * 1000, 2, true)}g`;
      default:
        // Keep original unit for g and ml
        return `${formatNumber(value, 2, true)}${unit}`;
    }
  }
  
  // If value is 1 or greater, keep original unit
  return `${formatNumber(value, 2, true)}${unit}`;
}

/**
 * Formats weight in grams, converting to kilograms if >= 1000g
 * @param grams - The weight in grams
 * @returns Formatted string like "500g" or "1,337kg"
 */
export function formatWeight(grams: number): string {
  // If weight is >= 1000g, convert to kg
  if (grams >= 1000) {
    return `${formatNumber(grams / 1000, 2, true)}kg`;
  }
  
  // Otherwise, show in grams
  return `${formatNumber(grams, 2, true)}g`;
}
