/* eslint-disable i18next/no-literal-string -- the tax invoice is kept in English. */
import { ArrowLeft, Printer } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { site } from '@/config/site';
import { formatAddress } from '@/features/checkout/addresses';
import { useOrder } from '@/features/checkout/checkoutApi';
import { buildInvoice } from '@/features/checkout/invoice';
import { amountInWords, formatDate } from '@/utils/format';
import { Seo } from '@/components/seo/Seo';

const money = (n) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (rate) => `${Math.round(rate * 100)}%`;

/** A tax invoice is kept in English (the legal document), whatever the shop language. */
const PAYMENT = { cod: 'Cash on Delivery', online: 'Paid online' };

/** Printable tax invoice ("Save as PDF" from the print dialog). */
export default function InvoicePage() {
  const { orderId } = useParams();
  const { data: order, isPending, error } = useOrder(orderId);
  // The seller as it was when the invoice was issued (saved on the order);
  // older orders without one fall back to today's details.
  const saved = order?.invoice?.seller;
  const legal = saved
    ? {
        ...site.legal,
        businessName: saved.name,
        gstin: saved.gstin ?? '',
        state: saved.address?.state ?? site.legal.state,
        address: saved.address
          ? [
              saved.address.line1,
              saved.address.line2,
              saved.address.city,
              saved.address.state,
              saved.address.pincode,
            ]
              .filter(Boolean)
              .join(', ')
          : site.legal.address,
      }
    : site.legal;

  if (isPending) return <Skeleton className="mx-auto my-10 h-[80vh] max-w-[210mm]" />;
  if (error || !order || !['shipped', 'out_for_delivery', 'delivered'].includes(order.status)) {
    return <Navigate to={`/account/orders/${orderId}`} replace />;
  }

  const invoice = buildInvoice(order, legal.state);
  // Number and date come from the server (one series per financial year,
  // given when the parcel ships). The fallbacks are for older orders only.
  const number = order.invoice?.number ?? invoice.number;
  const issued =
    order.invoice?.date ??
    [...order.history].reverse().find((h) => h.status === 'shipped')?.at ??
    order.createdAt;
  const taxInvoice = Boolean(legal.gstin);
  const { address } = order;

  return (
    <div className="min-h-screen bg-cream-dark/60 py-6 print:bg-white print:py-0">
      <Seo title={`Invoice ${number}`} noindex />
      <div className="mx-auto mb-5 flex max-w-[210mm] items-center justify-between gap-4 px-4 print:hidden">
        <Link
          to={`/account/orders/${order.id}`}
          className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-muted uppercase hover:text-ink"
        >
          <ArrowLeft className="size-4" /> Back to order
        </Link>
        <div className="flex items-center gap-3">
          <p className="hidden text-xs text-muted sm:block">Choose “Save as PDF” to download</p>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="size-4" /> Print / Download
          </Button>
        </div>
      </div>

      {!taxInvoice && (
        <p className="mx-auto mb-4 max-w-[210mm] border border-gold/50 bg-gold-light/40 px-4 py-2 text-xs text-gold-dark print:hidden">
          The store&apos;s GSTIN is not set (admin: Settings → Business &amp; GST), so this shows as
          a plain invoice.
        </p>
      )}

      <article className="mx-auto max-w-[210mm] bg-white p-8 text-[12px] leading-relaxed text-ink shadow-soft sm:p-12 print:max-w-none print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-ink/80 pb-6">
          <div>
            <Logo variant="full" height={56} />
            <div className="mt-3 text-[11px] text-muted">
              <p className="font-semibold text-ink">{legal.businessName}</p>
              {legal.address && <p>{legal.address}</p>}
              <p>
                {site.phoneDisplay}
                {legal.email && ` · ${legal.email}`}
              </p>
              {legal.gstin && <p className="font-medium text-ink">GSTIN: {legal.gstin}</p>}
            </div>
          </div>
          <div className="text-right">
            <h1 className="font-serif text-3xl text-ink">
              {taxInvoice ? 'Tax Invoice' : 'Invoice'}
            </h1>
            <dl className="mt-3 grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-[11px]">
              <dt className="text-muted">Invoice no.</dt>
              <dd className="font-medium">{number}</dd>
              <dt className="text-muted">Invoice date</dt>
              <dd>{formatDate(issued)}</dd>
              <dt className="text-muted">Order no.</dt>
              <dd>#{order.id}</dd>
              <dt className="text-muted">Order date</dt>
              <dd>{formatDate(order.createdAt)}</dd>
              <dt className="text-muted">Payment</dt>
              <dd>{PAYMENT[order.paymentMethod]}</dd>
            </dl>
          </div>
        </header>

        <section className="grid gap-6 border-b border-line py-5 sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-muted uppercase">
              Bill to / Ship to
            </p>
            <p className="mt-1.5 font-medium">{address.name}</p>
            <p className="text-muted">{formatAddress(address)}</p>
            <p className="text-muted">+91 {address.phone}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-muted uppercase">
              Place of supply
            </p>
            <p className="mt-1.5">{address.state}</p>
          </div>
        </section>

        <p className="mt-5 text-[11px] text-muted sm:hidden print:hidden">
          Swipe the table sideways to see tax and amounts →
        </p>
        <div className="overflow-x-auto">
          <table className="mt-5 w-full min-w-[40rem] border-collapse text-[11px]">
            <thead>
              <tr className="border-y border-ink/80 text-left text-[10px] tracking-wide text-muted uppercase">
                <th className="py-2 pr-2 font-semibold">#</th>
                <th className="py-2 pr-2 font-semibold">Item</th>
                <th className="py-2 pr-2 font-semibold">HSN/SAC</th>
                <th className="py-2 pr-2 text-right font-semibold">Qty</th>
                <th className="py-2 pr-2 text-right font-semibold">Taxable</th>
                <th className="py-2 pr-2 text-right font-semibold">GST</th>
                {invoice.intraState ? (
                  <>
                    <th className="py-2 pr-2 text-right font-semibold">CGST</th>
                    <th className="py-2 pr-2 text-right font-semibold">SGST</th>
                  </>
                ) : (
                  <th className="py-2 pr-2 text-right font-semibold">IGST</th>
                )}
                <th className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lines.map((line, index) => (
                <tr key={index} className="border-b border-line align-top">
                  <td className="py-2.5 pr-2 text-muted">{index + 1}</td>
                  <td className="py-2.5 pr-2">
                    <p>{line.description}</p>
                    {line.detail && <p className="text-[10px] text-muted">{line.detail}</p>}
                  </td>
                  <td className="py-2.5 pr-2 text-muted">{line.hsn}</td>
                  <td className="py-2.5 pr-2 text-right">{line.quantity}</td>
                  <td className="py-2.5 pr-2 text-right">{money(line.taxable)}</td>
                  <td className="py-2.5 pr-2 text-right text-muted">{pct(line.rate)}</td>
                  {invoice.intraState ? (
                    <>
                      <td className="py-2.5 pr-2 text-right">{money(line.cgst)}</td>
                      <td className="py-2.5 pr-2 text-right">{money(line.sgst)}</td>
                    </>
                  ) : (
                    <td className="py-2.5 pr-2 text-right">{money(line.igst)}</td>
                  )}
                  <td className="py-2.5 text-right font-medium">{money(line.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="mt-5 flex flex-wrap justify-between gap-6">
          <p className="max-w-xs text-[11px] text-muted">
            <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase">
              Amount in words
            </span>
            <span className="mt-1 block text-ink">{amountInWords(invoice.grandTotal)}</span>
          </p>
          <dl className="grid min-w-56 grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-[11px]">
            <dt className="text-muted">Taxable value</dt>
            <dd className="text-right">₹{money(invoice.totals.taxable)}</dd>
            {invoice.intraState ? (
              <>
                <dt className="text-muted">CGST</dt>
                <dd className="text-right">₹{money(invoice.totals.cgst)}</dd>
                <dt className="text-muted">SGST</dt>
                <dd className="text-right">₹{money(invoice.totals.sgst)}</dd>
              </>
            ) : (
              <>
                <dt className="text-muted">IGST</dt>
                <dd className="text-right">₹{money(invoice.totals.igst)}</dd>
              </>
            )}
            {invoice.roundOff !== 0 && (
              <>
                <dt className="text-muted">Round off</dt>
                <dd className="text-right">₹{money(invoice.roundOff)}</dd>
              </>
            )}
            <dt className="mt-1 border-t border-ink/80 pt-2 text-[13px] font-semibold">Total</dt>
            <dd className="mt-1 border-t border-ink/80 pt-2 text-right text-[13px] font-semibold">
              ₹{money(invoice.grandTotal)}
            </dd>
          </dl>
        </section>

        <footer className="mt-10 border-t border-line pt-4 text-[10px] leading-relaxed text-muted">
          <p>
            Prices are inclusive of GST. Tax is not payable on reverse charge. Returns within the
            window in our Returns &amp; Refunds policy.
          </p>
          <p className="mt-1">
            This is a computer-generated invoice and does not need a signature.
          </p>
        </footer>
      </article>
    </div>
  );
}
