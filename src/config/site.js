/**
 * Business details shown across the store. The values come from the admin's
 * Settings (applied by features/settings/storeSettings.js before the app
 * renders); the ones below are only the fallback until they load.
 */

const formatPhone = (digits) => `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
const WHATSAPP_HELLO = "Hi Vastranchal Studio! I'd like to know more about your collection.";

function build({ store, legal, topBar }) {
  const whatsapp = store.whatsapp || store.phone;
  const address = legal.address ?? {};
  const addressText = [
    address.line1,
    address.line2,
    [address.city, address.state].filter(Boolean).join(', '),
    address.pincode,
  ]
    .filter(Boolean)
    .join(', ');
  return {
    name: store.name,
    phoneDisplay: formatPhone(store.phone),
    phoneHref: `tel:+91${store.phone}`,
    whatsappHref: `https://wa.me/91${whatsapp}?text=${encodeURIComponent(WHATSAPP_HELLO)}`,
    /** WhatsApp chat with a pre-filled message. */
    whatsappLink: (text) => `https://wa.me/91${whatsapp}?text=${encodeURIComponent(text)}`,
    instagramHref: `https://www.instagram.com/${store.instagram}/`,
    instagramHandle: store.instagram,
    /** The WhatsApp channel or community the home page invites shoppers to; null when none. */
    whatsappChannelHref: store.whatsappChannel || null,
    /**
     * Legal and support details for the policy and contact pages; empty ones
     * are hidden. The grievance officer is required by the Consumer
     * Protection (E-Commerce) Rules, 2020.
     */
    legal: {
      businessName: legal.businessName || store.name,
      email: store.email || null,
      address: address.line1 ? addressText : null,
      gstin: legal.gstin || null,
      /** State the business is registered in (decides CGST+SGST vs IGST). */
      state: address.state || null,
      grievanceOfficer:
        legal.grievanceName && legal.grievanceEmail
          ? { name: legal.grievanceName, email: legal.grievanceEmail }
          : null,
    },
    supportHours: store.supportHours,
    announcements: topBar.messages,
  };
}

/** Same as the server's starting settings. */
const FALLBACK = {
  store: {
    name: 'Vastranchal Studio',
    phone: '9131198203',
    whatsapp: '9131198203',
    email: '',
    instagram: 'vastranchal.stodio',
    whatsappChannel: 'https://whatsapp.com/channel/0029VbEMBim17Emzm0JeJw2g',
    supportHours: 'Mon to Sat, 10 am to 7 pm',
  },
  legal: { businessName: 'Vastranchal Studio', gstin: '', address: null },
  topBar: { messages: ['Cash on Delivery available', '100% secure payments'] },
};

export const site = build(FALLBACK);

/** Puts the store's saved settings in place (same object, so every import sees them). */
export function applySiteSettings(settings) {
  Object.assign(site, build(settings));
}
