import { apiClient } from '@/services/api/apiClient';

/** States and union territories, for the address form (same list as the API). */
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

/**
 * GET /store/pincodes/:pincode -> { pincode, found, city, state, cod }. Our API
 * asks India Post and remembers the answer. found: false = no such pincode,
 * null = could not check right now (city and state may then be empty).
 */
export const lookupPincode = (pincode) =>
  apiClient.get(`/store/pincodes/${pincode}`).then((r) => r.data);
