import type { Cart } from '@workspace/api-client-react';
import { formatAud } from '@workspace/pricing';

import { Separator } from '@/components/ui/separator';

/**
 * What the shopper will pay, and how much of it is tax.
 *
 * GST is disclosed as an amount *included* in the total, never added to it,
 * because every price in the catalogue is already GST-inclusive. The figures
 * all come from the server's priced cart, which uses the same
 * `@workspace/pricing` functions the shortfall prompt does.
 */
export function PricingSummary({ cart }: { cart: Cart }) {
  // specs/shopping-cart: an empty cart shows no subtotal, shipping, total or
  // GST figure at all.
  if (cart.isEmpty) {
    return null;
  }

  return (
    <dl className="space-y-2 text-sm" data-testid="pricing-summary">
      <Row label="Subtotal" testId="summary-subtotal" value={formatAud(cart.merchandiseSubtotalCents)} />
      {cart.discountCents !== undefined && cart.discountCents > 0 ? (
        <Row label="Discount" testId="summary-discount" value={formatAud(-cart.discountCents)} emphasis />
      ) : null}
      <Row
        label="Shipping"
        testId="summary-shipping"
        value={cart.shippingWaived ? 'FREE' : formatAud(cart.shippingChargeCents)}
        emphasis={cart.shippingWaived}
      />
      <Separator className="my-3" />
      <div className="flex items-baseline justify-between">
        <dt className="text-base font-semibold text-gray-900">Total</dt>
        <dd className="text-base font-semibold text-gray-900" data-testid="summary-total">
          {formatAud(cart.orderTotalCents)}
        </dd>
      </div>
      <div className="flex items-baseline justify-between">
        <dt className="text-xs text-gray-600">Includes GST of</dt>
        <dd className="text-xs text-gray-600" data-testid="summary-gst">
          {formatAud(cart.gstIncludedCents)}
        </dd>
      </div>
    </dl>
  );
}

function Row({
  label,
  value,
  testId,
  emphasis = false,
}: {
  label: string;
  value: string;
  testId: string;
  emphasis?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between">
      <dt className="text-gray-700">{label}</dt>
      <dd className={emphasis ? 'font-medium text-emerald-700' : 'text-gray-900'} data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}
