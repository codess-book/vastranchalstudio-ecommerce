/**
 * Size guide helpers. The charts themselves belong to each category and are
 * edited in the admin panel (in inches; cm is calculated here).
 */

/** The body parts the size guide explains (words in catalog:sizeGuide). */
export const HOW_TO_MEASURE = ['bust', 'shoulder', 'waist', 'hip'];

export const toCm = (inches) => Math.round(inches * 2.54);

/** A chart cell: blank boxes in the admin show as a dash. */
export const cellText = (value, unit) =>
  value === '' || value === null || value === undefined ? '–' : unit === 'in' ? value : toCm(value);
