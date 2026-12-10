import {
  COD_LIMIT,
  DELIVERY_DAYS,
  DISPATCH_HOURS,
  FREE_SHIPPING_MIN,
  REFUND_DAYS,
  RETURN_DAYS,
  SHIPPING_FEE,
} from '@/config/commerce';
import { site } from '@/config/site';

/**
 * Policy pages. Numbers come from config/commerce.js so the text always
 * matches the store. A section's body is a list of blocks:
 *   'text'                       a paragraph
 *   { list: [...] }              bullet list
 *   { table: { head, rows } }    simple table
 *   { note: 'text' }             highlighted callout
 * DRAFT: have the client (and ideally a lawyer) review before launch.
 */

const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
const UPDATED = '2026-12-09';
const name = site.legal.businessName;

export const POLICIES = {
  shipping: {
    title: 'Shipping',
    emphasis: 'policy',
    intro: `How and when your order reaches you. We ship across India with trusted courier partners.`,
    updated: UPDATED,
    sections: [
      {
        id: 'charges',
        title: 'Shipping charges',
        body: [
          {
            table: {
              head: ['Order value', 'Shipping'],
              rows: [
                [`${rupees(FREE_SHIPPING_MIN)} and above`, 'Free'],
                [`Below ${rupees(FREE_SHIPPING_MIN)}`, rupees(SHIPPING_FEE)],
              ],
            },
          },
          'There is no extra charge for Cash on Delivery.',
        ],
      },
      {
        id: 'dispatch',
        title: 'Dispatch and delivery time',
        body: [
          `Orders are packed and handed to the courier within ${DISPATCH_HOURS} hours (excluding Sundays and public holidays).`,
          `Delivery usually takes ${DELIVERY_DAYS} working days after dispatch, depending on your pincode. Metro cities are often faster; remote areas may take a little longer.`,
          'You can check the estimated delivery date for your pincode on any product page before ordering.',
        ],
      },
      {
        id: 'tracking',
        title: 'Tracking your order',
        body: [
          'Once your order ships you will get the courier name and tracking number by SMS and WhatsApp (and email, if you shared one).',
          'You can also follow every step in My Account → My Orders.',
        ],
      },
      {
        id: 'cod',
        title: 'Cash on Delivery',
        body: [
          `Cash on Delivery is available on orders up to ${rupees(COD_LIMIT)} at most pincodes. You can pay the delivery partner in cash or by UPI.`,
          'Please keep the exact amount ready. Repeatedly refused COD orders may lead to COD being turned off for that account.',
        ],
      },
      {
        id: 'issues',
        title: 'Delays, damage and missing parcels',
        body: [
          'If your parcel is delayed beyond the estimated date, or arrives damaged or tampered with, contact us within 48 hours of delivery with photos of the package. We will sort it out with the courier and send a replacement or refund.',
          { note: 'Please do not accept a parcel whose seal is visibly broken.' },
        ],
      },
      {
        id: 'international',
        title: 'International shipping',
        body: ['We currently ship only within India.'],
      },
    ],
  },

  returns: {
    title: 'Returns',
    emphasis: '& exchange',
    intro: `Not the right fit? You can return or exchange most items within ${RETURN_DAYS} days of delivery.`,
    updated: UPDATED,
    sections: [
      {
        id: 'window',
        title: `${RETURN_DAYS}-day returns and exchanges`,
        body: [
          `You can request a return or a size exchange within ${RETURN_DAYS} days of delivery, from My Account → My Orders, or by messaging us on WhatsApp with your order number.`,
          'We arrange a free pickup from your delivery address at most pincodes. Where pickup is not available, we will ask you to self-ship and reimburse the courier cost.',
        ],
      },
      {
        id: 'conditions',
        title: 'Conditions',
        body: [
          'To be accepted, the item must be:',
          {
            list: [
              'unused, unwashed and unaltered, with no stains, perfume or makeup marks;',
              'returned with all original tags, labels and packaging;',
              'for sarees: with the blouse piece uncut and the fall/pico (if any) not added by you.',
            ],
          },
          'Every return goes through a quality check. Items that fail it will be sent back to you.',
        ],
      },
      {
        id: 'not-returnable',
        title: 'Items that cannot be returned',
        body: [
          {
            list: [
              'items marked "Final sale" or bought in clearance;',
              'customised, made-to-measure or stitched-to-order pieces;',
              'jewellery, accessories and innerwear, for hygiene reasons;',
              'free gifts that came with an order.',
            ],
          },
        ],
      },
      {
        id: 'exchange',
        title: 'Exchanges',
        body: [
          'Exchanges are for a different size of the same product, subject to stock. If the size you need is sold out, we will refund you instead.',
          'The replacement ships as soon as the original passes the quality check.',
        ],
      },
      {
        id: 'refunds',
        title: 'Refunds',
        body: [
          `Once the returned item passes the quality check, we refund you within ${REFUND_DAYS} working days:`,
          {
            list: [
              'Prepaid orders (UPI, card, net banking, wallet): to the original payment method.',
              'Cash on Delivery orders: to your bank account or UPI ID, which we will ask for.',
            ],
          },
          'Shipping charges paid on the original order are not refunded, unless the item was damaged, defective or not what you ordered.',
        ],
      },
      {
        id: 'damaged',
        title: 'Damaged, defective or wrong items',
        body: [
          'If something arrives damaged, defective or different from what you ordered, tell us within 48 hours of delivery with photos. We will replace it or refund you in full, including shipping, at no cost to you.',
        ],
      },
    ],
  },

  cancellation: {
    title: 'Cancellation',
    emphasis: '& refunds',
    intro: 'Changed your mind? You can cancel an order until it ships.',
    updated: UPDATED,
    sections: [
      {
        id: 'by-you',
        title: 'Cancelling your order',
        body: [
          'You can cancel any order before it is shipped, from My Account → My Orders → Cancel order, or by messaging us on WhatsApp.',
          'Once an order has shipped it can no longer be cancelled, but you can refuse the delivery or request a return after it arrives (see our Returns & Exchange policy).',
        ],
      },
      {
        id: 'by-us',
        title: 'Cancellations by us',
        body: [
          'Rarely, we may have to cancel an order: for example if the item fails our final quality check, goes out of stock, the address is not serviceable, or the order looks fraudulent. We will let you know right away and refund any amount paid in full.',
        ],
      },
      {
        id: 'refund-timeline',
        title: 'Refund timeline',
        body: [
          {
            table: {
              head: ['Paid by', 'Refund to', 'Time'],
              rows: [
                ['UPI / wallet', 'Same UPI ID or wallet', `${REFUND_DAYS} working days`],
                ['Credit / debit card', 'Same card', `${REFUND_DAYS} working days`],
                ['Net banking', 'Same bank account', `${REFUND_DAYS} working days`],
                ['Cash on Delivery', 'Nothing to refund if cancelled before delivery', '—'],
              ],
            },
          },
          'Refunds are processed through Razorpay. After we initiate a refund, the time it takes to show up depends on your bank.',
        ],
      },
    ],
  },

  privacy: {
    title: 'Privacy',
    emphasis: 'policy',
    intro: `How ${name} collects, uses and protects your personal data, in line with the Digital Personal Data Protection Act, 2023 and the IT Act, 2000.`,
    updated: UPDATED,
    sections: [
      {
        id: 'collect',
        title: 'What we collect',
        body: [
          {
            list: [
              'Account details: your name, mobile number, email address, and optionally your gender and birthday.',
              'Order details: delivery addresses, items bought and order history.',
              'Payment details: handled entirely by our payment partner Razorpay. We never see or store your full card number, CVV or UPI PIN.',
              'Usage data: pages visited, device and browser type, collected through cookies to keep you logged in and to improve the store.',
            ],
          },
        ],
      },
      {
        id: 'use',
        title: 'How we use it',
        body: [
          {
            list: [
              'to process, ship and deliver your orders, and handle returns and refunds;',
              'to send order updates by SMS, WhatsApp and email;',
              'to verify your identity when you log in (one-time passwords);',
              'to send offers and new arrivals, only if you opt in. You can opt out at any time;',
              'to prevent fraud and meet legal and tax obligations.',
            ],
          },
        ],
      },
      {
        id: 'share',
        title: 'Who we share it with',
        body: [
          'We never sell your personal data. We share only what is needed with:',
          {
            list: [
              'courier partners (name, phone and address) to deliver your order;',
              'Razorpay, to process payments;',
              'SMS, WhatsApp and email providers, to send you messages;',
              'government authorities, when required by law.',
            ],
          },
        ],
      },
      {
        id: 'security',
        title: 'How we protect it',
        body: [
          'Your data is sent over encrypted connections (HTTPS) and stored on secure servers. Passwords are stored only in hashed form, and access to customer data is limited to staff who need it.',
        ],
      },
      {
        id: 'rights',
        title: 'Your rights',
        body: [
          'You can view and update your details in My Account at any time. You can also ask us to correct your data, withdraw consent for marketing, or delete your account and personal data, subject to records we must keep by law (such as tax invoices).',
        ],
      },
      {
        id: 'retention',
        title: 'How long we keep it',
        body: [
          'We keep your account data while your account is active. Order and invoice records are kept for as long as tax laws require (currently up to 8 years).',
        ],
      },
      {
        id: 'cookies',
        title: 'Cookies',
        body: [
          'We use essential cookies to keep you logged in and remember your bag, and analytics cookies to understand how the store is used. You can clear cookies in your browser settings at any time.',
        ],
      },
    ],
  },

  terms: {
    title: 'Terms',
    emphasis: '& conditions',
    intro: `The terms that apply when you use this website and buy from ${name}.`,
    updated: UPDATED,
    sections: [
      {
        id: 'about',
        title: 'About these terms',
        body: [
          `By using this website or placing an order, you agree to these terms, together with our Shipping, Returns & Exchange, Cancellation & Refunds and Privacy policies. We may update these terms from time to time; the version on this page applies to your order.`,
        ],
      },
      {
        id: 'account',
        title: 'Your account',
        body: [
          'You must be 18 or older to buy, or use the store under the supervision of a parent or guardian. Please keep your login details private; you are responsible for activity on your account.',
        ],
      },
      {
        id: 'products',
        title: 'Products, colours and pricing',
        body: [
          'We take care to show our products accurately. Colours may look slightly different because of screen settings and lighting, and handcrafted pieces can have small variations in weave, print or embroidery. These are a sign of handwork, not a defect.',
          'All prices are in Indian Rupees and include GST. Prices and offers can change without notice; the price at the time you place your order applies.',
        ],
      },
      {
        id: 'orders',
        title: 'Orders and payment',
        body: [
          'Your order is confirmed when you receive an order confirmation. We may decline or cancel an order in case of a pricing error, stock issue, unserviceable address or suspected fraud, and will refund any amount paid in full.',
          'Online payments are processed securely by Razorpay. Cash on Delivery is subject to the limits in our Shipping policy.',
        ],
      },
      {
        id: 'coupons',
        title: 'Coupons and offers',
        body: [
          'Coupons cannot be exchanged for cash, cannot be combined unless stated, and may have a minimum order value and expiry date. Misuse of offers may lead to order cancellation.',
        ],
      },
      {
        id: 'ip',
        title: 'Content and trademarks',
        body: [
          `All photos, text, logos and designs on this website belong to ${name} and may not be copied or used without written permission.`,
        ],
      },
      {
        id: 'liability',
        title: 'Liability',
        body: [
          'To the extent allowed by law, our liability for any order is limited to the amount you paid for it. We are not responsible for delays caused by events outside our control, such as natural disasters, strikes or courier disruptions.',
        ],
      },
      {
        id: 'law',
        title: 'Governing law and disputes',
        body: [
          'These terms are governed by the laws of India. We will always try to resolve any concern with you directly first; please reach out to our support team or grievance officer (see the Contact page).',
        ],
      },
    ],
  },
};

export const FAQS = [
  {
    topic: 'Orders',
    items: [
      [
        'How do I track my order?',
        'Go to My Account → My Orders and open the order to see every step. You will also get the courier tracking number by SMS and WhatsApp once it ships.',
      ],
      [
        'Can I change or cancel my order?',
        'You can cancel any order before it ships from My Orders. To change a size or address, message us on WhatsApp as soon as possible and we will help if it has not shipped yet.',
      ],
    ],
  },
  {
    topic: 'Shipping',
    items: [
      [
        'How long does delivery take?',
        `Orders ship within ${DISPATCH_HOURS} hours and usually arrive in ${DELIVERY_DAYS} working days. Check your pincode on any product page for an estimate.`,
      ],
      [
        'Is shipping free?',
        `Yes, on orders of ${rupees(FREE_SHIPPING_MIN)} or more. Below that, shipping is ${rupees(SHIPPING_FEE)}.`,
      ],
      [
        'Do you offer Cash on Delivery?',
        `Yes, on orders up to ${rupees(COD_LIMIT)} at most pincodes, with no extra charge.`,
      ],
    ],
  },
  {
    topic: 'Returns & refunds',
    items: [
      [
        'What is your return policy?',
        `You can return or exchange most items within ${RETURN_DAYS} days of delivery, unused and with tags. We arrange a free pickup.`,
      ],
      [
        'When will I get my refund?',
        `Within ${REFUND_DAYS} working days after the returned item passes our quality check, to your original payment method (or bank/UPI for COD orders).`,
      ],
    ],
  },
  {
    topic: 'Sizing & products',
    items: [
      [
        'How do I find my size?',
        'Every product page has a size chart with measurements in inches and centimetres, plus a guide on how to measure. Still unsure? Message us and we will help you choose.',
      ],
      [
        'Does a saree come with a blouse piece?',
        'Most of our sarees come with an unstitched blouse piece. The product details on each page say whether it is included.',
      ],
      [
        'Will the colour look exactly like the photo?',
        'We shoot in natural light to keep colours true, but screens vary and handcrafted pieces can differ slightly from piece to piece.',
      ],
    ],
  },
  {
    topic: 'Payments & account',
    items: [
      [
        'Which payment methods do you accept?',
        'UPI, credit and debit cards, net banking, wallets and Cash on Delivery. Online payments are processed securely by Razorpay.',
      ],
      [
        'Do I need an account to order?',
        'You log in with your mobile number and a one-time password. It takes a few seconds and lets you track orders and returns.',
      ],
    ],
  },
];

/** Order of the help pages in the page switcher. */
export const HELP_PAGES = [
  { slug: 'faq', label: 'FAQs' },
  { slug: 'shipping', label: 'Shipping' },
  { slug: 'returns', label: 'Returns & Exchange' },
  { slug: 'cancellation', label: 'Cancellation & Refunds' },
  { slug: 'contact', label: 'Contact us' },
  { slug: 'about', label: 'About us' },
  { slug: 'privacy', label: 'Privacy' },
  { slug: 'terms', label: 'Terms' },
];
