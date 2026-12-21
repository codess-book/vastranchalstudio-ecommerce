import { DELIVERY_DAYS } from '@/config/commerce';
import { formatDay } from '@/utils/format';

/** { from: "Fri, 18 Dec", to: "Tue, 22 Dec" } from the store's delivery days ("3–7"). */
export function deliveryDates() {
  const [from, to = from] = String(DELIVERY_DAYS).split(/[–-]/).map(Number);
  const at = (days) => formatDay(new Date(Date.now() + days * 86_400_000).toISOString());
  return { from: at(from), to: at(to) };
}
