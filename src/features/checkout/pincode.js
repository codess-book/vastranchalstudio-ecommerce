/**
 * Pincode -> state (and city for major cities). DEMO: in the shipping step
 * the backend answers this from Shiprocket / India Post, including whether
 * the pincode is serviceable and allows Cash on Delivery.
 */

export const STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

/** First two digits -> state (postal circles). */
const PREFIX_STATE = [
  [[11], 'Delhi'],
  [[12, 13], 'Haryana'],
  [[14, 15, 16], 'Punjab'],
  [[17], 'Himachal Pradesh'],
  [[18, 19], 'Jammu and Kashmir'],
  [[20, 21, 22, 23, 24, 25, 26, 27, 28], 'Uttar Pradesh'],
  [[30, 31, 32, 33, 34], 'Rajasthan'],
  [[36, 37, 38, 39], 'Gujarat'],
  [[40, 41, 42, 43, 44], 'Maharashtra'],
  [[45, 46, 47, 48], 'Madhya Pradesh'],
  [[49], 'Chhattisgarh'],
  [[50], 'Telangana'],
  [[51, 52, 53], 'Andhra Pradesh'],
  [[56, 57, 58, 59], 'Karnataka'],
  [[60, 61, 62, 63, 64], 'Tamil Nadu'],
  [[67, 68, 69], 'Kerala'],
  [[70, 71, 72, 73, 74], 'West Bengal'],
  [[75, 76, 77], 'Odisha'],
  [[78], 'Assam'],
  [[80, 81, 82, 83, 84, 85], 'Bihar'],
];

const CITY_BY_PREFIX = {
  110: 'New Delhi',
  122: 'Gurugram',
  201: 'Noida',
  226: 'Lucknow',
  302: 'Jaipur',
  380: 'Ahmedabad',
  395: 'Surat',
  400: 'Mumbai',
  411: 'Pune',
  440: 'Nagpur',
  452: 'Indore',
  456: 'Ujjain',
  462: 'Bhopal',
  474: 'Gwalior',
  482: 'Jabalpur',
  500: 'Hyderabad',
  560: 'Bengaluru',
  600: 'Chennai',
  682: 'Kochi',
  700: 'Kolkata',
  800: 'Patna',
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** GET /pincodes/:pincode -> { data: { pincode, city, state, serviceable, cod } } */
export async function lookupPincode(pincode) {
  await wait(350);
  if (!/^[1-9]\d{5}$/.test(pincode)) return { data: null };
  const two = Number(pincode.slice(0, 2));
  const state = PREFIX_STATE.find(([prefixes]) => prefixes.includes(two))?.[1] ?? null;
  return {
    data: {
      pincode,
      city: CITY_BY_PREFIX[pincode.slice(0, 3)] ?? '',
      state,
      serviceable: state !== null,
      cod: state !== null,
    },
  };
}
