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
  /** WhatsApp chat with a pre-filled message. */
  whatsappLink: (text) => `https://wa.me/91${PHONE}?text=${encodeURIComponent(text)}`,
  instagramHref: 'https://www.instagram.com/vastranchal.stodio/',
  /** TODO(client): confirm the handle; it must match instagramHref. */
  instagramHandle: 'vastranchal.stodio',
  /**
   * Legal and support details shown on the policy and contact pages.
   * TODO(client): fill in before launch. Empty (null) fields are hidden.
   * The grievance officer is required by the Consumer Protection
   * (E-Commerce) Rules, 2020.
   */
  legal: {
    businessName: 'Vastranchal Studio',
    email: null,
    address: null,
    gstin: null,
    /** State the business is registered in (decides CGST+SGST vs IGST). */
    state: null,
    grievanceOfficer: null, // { name: '', email: '' }
  },
  supportHours: 'Mon to Sat, 10 am to 7 pm',
  announcements: ['Cash on Delivery available', '100% secure payments'],
});
