import { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'wouter';
import { useGetCart } from '@workspace/api-client-react';
import { formatAud } from '@workspace/pricing';

import { FreeShippingBanner } from '@/components/free-shipping-banner';
import { PricingSummary } from '@/components/pricing-summary';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCartActions, type ThresholdChange } from '@/hooks/use-cart-actions';

export default function CartPage() {
  const { data: cart, isLoading } = useGetCart();

  // A toast is easy to miss, so the reinstated fee also stays visible in the
  // banner until the cart qualifies again.
  const [feeReinstated, setFeeReinstated] = useState(false);

  const onThresholdChange = (change: ThresholdChange) => {
    if (change.shippingReinstated) {
      setFeeReinstated(true);
    } else if (change.earnedFreeShipping) {
      setFeeReinstated(false);
    }
  };

  const { setLineQuantity, removeLine, isPending } = useCartActions(onThresholdChange);

  if (isLoading) {
    return <p className="mx-auto max-w-3xl px-4 py-8 text-sm text-gray-600">Loading your cart&hellip;</p>;
  }

  // specs/shopping-cart: an empty cart is presented as empty, with no pricing
  // figures and no shipping charge shown.
  if (!cart || cart.isEmpty) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center" data-testid="cart-empty">
        <h1 className="text-2xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-gray-600">Add something from the shop to get started.</p>
        <Button asChild className="mt-6">
          <Link href="/">Browse the shop</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Your cart</h1>

      <div className="mb-6">
        <FreeShippingBanner cart={cart} reinstated={feeReinstated} />
      </div>

      <ul className="mb-6 space-y-3">
        {cart.lines.map((line) => (
          <li key={line.productId}>
            <Card data-testid={`cart-line-${line.productId}`}>
              <CardContent className="flex items-center gap-4 py-4">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{line.productName}</p>
                  <p className="text-sm text-gray-600">{formatAud(line.unitPriceCents)} each</p>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={isPending}
                    aria-label={`Decrease quantity of ${line.productName}`}
                    onClick={() => setLineQuantity(line.productId, line.quantity - 1)}
                    data-testid="decrease-quantity"
                  >
                    <Minus className="size-4" aria-hidden />
                  </Button>
                  <span className="w-8 text-center text-sm font-medium" data-testid="line-quantity">
                    {line.quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={isPending}
                    aria-label={`Increase quantity of ${line.productName}`}
                    onClick={() => setLineQuantity(line.productId, line.quantity + 1)}
                    data-testid="increase-quantity"
                  >
                    <Plus className="size-4" aria-hidden />
                  </Button>
                </div>

                <p className="w-20 text-right font-medium text-gray-900" data-testid="line-total">
                  {formatAud(line.lineTotalCents)}
                </p>

                <Button
                  variant="ghost"
                  size="icon"
                  disabled={isPending}
                  aria-label={`Remove ${line.productName}`}
                  onClick={() => removeLine(line.productId)}
                  data-testid="remove-line"
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>

      <Card>
        <CardContent className="pt-6">
          <PricingSummary cart={cart} />
          <Button asChild className="mt-6 w-full" data-testid="proceed-to-checkout">
            <Link href="/checkout">Proceed to checkout</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
