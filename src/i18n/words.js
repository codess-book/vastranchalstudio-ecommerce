import i18n from './index';

/*
 * The shop's fixed words that arrive as data: colour names, corner badges
 * and "Free Size". Shown in the shopper's language; anything else (sizes
 * like M or 32) shows as it is.
 */
const word = (group, value) => {
  const key = `common:${group}.${value}`;
  return value && i18n.exists(key) ? i18n.t(key) : value;
};

export const colorName = (name) => word('colors', name);
export const badgeText = (badge) => word('badges', badge);
export const sizeText = (size) => word('sizes', size);
