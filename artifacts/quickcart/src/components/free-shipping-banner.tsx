import { Truck } from 'lucide-react';
import type { Cart } from '@workspace/api-client-react';
import { FREE_SHIPPING_THRESHOLD_CENTS, formatAud } from '@workspace/pricing';

import { Progress } from '@/components/ui/progress';

/**
 * The threshold nudge.
 *
 * This is where the policy earns its keep: a shopper told they are A$10.00
 * away frequently adds another item, so the prompt has to be prominent while
 * they are still deciding rather than a footnote at checkout.
 */
export function FreeShippingBanner({
  cart,
  reinstated = false,
}: {
  cart: Cart;
  reinstated?: boolean;
}) {
  if (cart.isEmpty) {
    return null;
  }

  const shortfall = cart.shortfallToFreeShippingCents;

  if (shortfall === undefined) {
    return (
      <div
        className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900"
        data-testid="free-shipping-earned"
      >
        <Truck className="size-5 shrink-0" aria-hidden />
        <p className="text-sm font-medium">You&rsquo;ve earned free shipping on this order.</p>
      </div>
    );
  }

  const progress = Math.min(
    100,
    Math.round((cart.qualifyingAmountCents / FREE_SHIPPING_THRESHOLD_CENTS) * 100),
  );

  return (
    <div
      className={`rounded-lg border px-4 py-3 ${
        reinstated ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-gray-200 bg-gray-50 text-gray-900'
      }`}
      data-testid="free-shipping-shortfall"
    >
      <div className="flex items-center gap-3">
        <Truck className="size-5 shrink-0" aria-hidden />
        <p className="text-sm font-medium">
          {reinstated ? (
            <>
              Shipping of {formatAud(cart.shippingChargeCents)} has been added. Add{' '}
              <span data-testid="shortfall-amount">{formatAud(shortfall)}</span> more to earn free
              shipping again.
            </>
          ) : (
            <>
              Add <span data-testid="shortfall-amount">{formatAud(shortfall)}</span> more for free
              shipping
            </>
          )}
        </p>
      </div>
      <Progress value={progress} className="mt-3 h-2" />
      <p className="mt-2 text-xs text-gray-600">
        Free shipping on orders of {formatAud(FREE_SHIPPING_THRESHOLD_CENTS)} or more.
      </p>
    </div>
  );
}
