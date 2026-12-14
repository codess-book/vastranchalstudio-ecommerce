import i18n from './index';

/*
 * The shop's fixed words that arrive as data: colour names, corner badges
 * and "Free Size". Shown in the shopper's language; anything else (sizes
 * like M or 32) shows as it is.
 */
const word = (group, value) =>
  value ? i18n.t(`common:${group}.${value}`, { defaultValue: value }) : value;

export const colorName = (name) => word('colors', name);
export const badgeText = (badge) => word('badges', badge);
export const sizeText = (size) => word('sizes', size);
