/**
 * Rounds a value to two decimal places
 * @param value : value to round
 * @returns number rounded to two decimal
 */
export function roundToCents(value: number) {
    return Math.round(value * 100) / 100;
}