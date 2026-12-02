import { CheckCircle2 } from 'lucide-react';
import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import type { Order } from '@workspace/api-client-react';
import { formatAud } from '@workspace/pricing';

import { CONFIRMED_ORDER_QUERY_KEY } from '@/lib/confirmed-order';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function OrderConfirmedPage() {
  // Read-only: the checkout mutation already seeded this. There is no
  // network call here and none is possible -- see lib/confirmed-order.ts.
  const { data: order } = useQuery<Order>({
    queryKey: CONFIRMED_ORDER_QUERY_KEY,
    queryFn: () => {
      throw new Error('An order confirmation is never fetched, only seeded by checkout.');
    },
    enabled: false,
  });

  // A shopper who bookmarks or refreshes this page has nothing to show --
  // there is no order-history lookup by design (specs/guest-checkout).
  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center" data-testid="order-confirmed-unavailable">
        <h1 className="text-2xl font-bold text-gray-900">Nothing to show here</h1>
        <p className="mt-2 text-sm text-gray-600">
          Order confirmations aren&rsquo;t saved between visits. If you just placed an order, check your email
          for the details.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Back to the shop</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-6 flex items-center gap-3">
        <CheckCircle2 className="size-8 text-emerald-600" aria-hidden />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order confirmed</h1>
          <p className="text-sm text-gray-600">
            Reference <span className="font-medium text-gray-900" data-testid="order-reference">{order.reference}</span>
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <ul className="space-y-2">
            {order.lines.map((line) => (
              <li key={line.productId} className="flex justify-between text-sm">
                <span className="text-gray-700">
                  {line.productName} × {line.quantity}
                </span>
                <span className="text-gray-900">{formatAud(line.lineTotalCents)}</span>
              </li>
            ))}
          </ul>

          <Separator />

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-700">Subtotal</dt>
              <dd className="text-gray-900" data-testid="confirmed-subtotal">
                {formatAud(order.merchandiseSubtotalCents)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-700">Shipping</dt>
              <dd className="text-gray-900" data-testid="confirmed-shipping">
                {order.shippingWaived
                  ? order.shippingWaiverSource === 'promo'
                    ? 'FREE (FREESHIP code)'
                    : 'FREE'
                  : formatAud(order.shippingChargeCents)}
              </dd>
            </div>
            {order.appliedPromoCode !== undefined && order.discountCents !== undefined ? (
              <div className="flex justify-between">
                <dt className="text-gray-700">
                  Discount (<span data-testid="confirmed-promo-code">{order.appliedPromoCode}</span>)
                </dt>
                <dd className="text-gray-900" data-testid="confirmed-discount">
                  {formatAud(-order.discountCents)}
                </dd>
              </div>
            ) : null}
            <Separator className="my-1" />
            <div className="flex items-baseline justify-between">
              <dt className="text-base font-semibold text-gray-900">Total</dt>
              <dd className="text-base font-semibold text-gray-900" data-testid="confirmed-total">
                {formatAud(order.orderTotalCents)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between">
              <dt className="text-xs text-gray-600">Includes GST of</dt>
              <dd className="text-xs text-gray-600" data-testid="confirmed-gst">
                {formatAud(order.gstIncludedCents)}
              </dd>
            </div>
          </dl>

          <Separator />

          <div className="text-sm text-gray-700">
            <p className="font-medium text-gray-900">Delivering to</p>
            <p>{order.name}</p>
            <p>{order.deliveryAddress}</p>
            <p>{order.email}</p>
          </div>
        </CardContent>
      </Card>

      <Button asChild className="mt-6 w-full">
        <Link href="/">Continue shopping</Link>
      </Button>
    </div>
  );
}
