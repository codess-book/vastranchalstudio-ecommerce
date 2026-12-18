import { GST, HSN_BY_CATEGORY, SHIPPING_SAC } from '@/config/commerce';

const round2 = (n) => Math.round(n * 100) / 100;

/**
 * Tax invoice lines for an order. Prices include GST, so tax is taken out:
 * taxable = amount / (1 + rate). Any coupon is spread over the items in
 * proportion to their value. Same state as the seller -> CGST + SGST,
 * otherwise IGST. (The real invoice is generated and numbered by the
 * server when the order ships; this mirrors it.)
 */
export function buildInvoice(order, sellerState) {
  const { summary, address } = order;
  const factor = summary.subtotal > 0 ? 1 - summary.couponDiscount / summary.subtotal : 1;
  const intraState = Boolean(sellerState) && sellerState === address.state;

  const line = ({ description, detail, hsn, quantity, gross, rate }) => {
    const taxable = round2(gross / (1 + rate));
    const tax = round2(gross - taxable);
    return {
      description,
      detail,
      hsn,
      quantity,
      rate,
      taxable,
      cgst: intraState ? round2(tax / 2) : 0,
      sgst: intraState ? round2(tax - round2(tax / 2)) : 0,
      igst: intraState ? 0 : tax,
      total: round2(gross),
    };
  };

  const lines = order.items.map((item) => {
    const gross = item.price * item.quantity * factor;
    const unit = gross / item.quantity;
    return line({
      description: item.name,
      detail: [item.size && `Size ${item.size}`, item.color].filter(Boolean).join(' · '),
      hsn: HSN_BY_CATEGORY[item.categoryLabel] ?? '6204',
      quantity: item.quantity,
      gross,
      rate: unit <= GST.threshold ? GST.lowRate : GST.highRate,
    });
  });
  if (summary.shipping > 0) {
    lines.push(
      line({
        description: 'Shipping charges',
        hsn: SHIPPING_SAC,
        quantity: 1,
        gross: summary.shipping,
        rate: GST.shippingRate,
      }),
    );
  }
  // The Cash on Delivery charge is a service, taxed like delivery.
  if (summary.codFee > 0) {
    lines.push(
      line({
        description: 'Cash on Delivery charge',
        hsn: SHIPPING_SAC,
        quantity: 1,
        gross: summary.codFee,
        rate: GST.shippingRate,
      }),
    );
  }

  const sum = (key) => round2(lines.reduce((total, l) => total + l[key], 0));
  const totals = {
    taxable: sum('taxable'),
    cgst: sum('cgst'),
    sgst: sum('sgst'),
    igst: sum('igst'),
    lines: sum('total'),
  };
  return {
    number: `INV-${order.id.slice(2)}`,
    intraState,
    lines,
    totals,
    roundOff: round2(summary.total - totals.lines),
    grandTotal: summary.total,
  };
}
