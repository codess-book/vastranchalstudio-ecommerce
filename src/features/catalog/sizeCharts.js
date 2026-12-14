/**
 * Size guide helpers. The charts themselves belong to each category and are
 * edited in the admin panel (in inches; cm is calculated here).
 */

export const HOW_TO_MEASURE = [
  { label: 'Bust', text: 'Around the fullest part of your bust, keeping the tape level.' },
  { label: 'Shoulder', text: 'From one shoulder tip to the other, across the back.' },
  { label: 'Waist', text: 'Around your natural waist, the narrowest part of your torso.' },
  { label: 'Hip', text: 'Around the fullest part of your hips, feet together.' },
];

export const toCm = (inches) => Math.round(inches * 2.54);

/** A chart cell: blank boxes in the admin show as a dash. */
export const cellText = (value, unit) =>
  value === '' || value === null || value === undefined ? '–' : unit === 'in' ? value : toCm(value);
