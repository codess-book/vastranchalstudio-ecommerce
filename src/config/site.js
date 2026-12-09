/**
 * Business details shown across the store. Edit here, not in components.
 */
const PHONE = '9131198203';

export const site = Object.freeze({
  name: 'Vastranchal Studio',
  phoneDisplay: '+91 91311 98203',
  phoneHref: `tel:+91${PHONE}`,
  whatsappHref: `https://wa.me/91${PHONE}?text=${encodeURIComponent(
    "Hi Vastranchal Studio! I'd like to know more about your collection.",
  )}`,
  instagramHref: 'https://www.instagram.com/vastranchal.stodio/',
  announcements: ['Cash on Delivery available', '100% secure payments'],
});
