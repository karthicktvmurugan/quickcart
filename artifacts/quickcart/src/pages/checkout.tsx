import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { useGetCart, usePlaceOrder, useQuoteCheckout, type Cart, type OrderRejected } from '@workspace/api-client-react';
import { formatAud } from '@workspace/pricing';

import { CONFIRMED_ORDER_QUERY_KEY } from '@/lib/confirmed-order';

import { PricingSummary } from '@/components/pricing-summary';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';

/**
 * No account exists to hold a shopper's details, so checkout collects them
 * here. See specs/guest-checkout.
 */
export default function CheckoutPage() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { data: cart, isLoading, refetch } = useGetCart();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  // The promo code is held only for this checkout step; the cart never stores it.
  const [promoInput, setPromoInput] = useState('');
  const [quote, setQuote] = useState<Cart | null>(null);

  const quoteCheckout = useQuoteCheckout({
    mutation: {
      onSuccess: (priced) => setQuote(priced),
      onError: (error) => {
        // A rejected code leaves any code already applied in place: the quote is only replaced on success.
        const data = error.data as { code?: string; message?: string } | undefined;
        toast({
          title: data?.code === 'promo_code_not_applicable' ? 'Code not needed' : 'Code not applied',
          description: data?.message ?? 'Please try again.',
          variant: 'destructive',
        });
      },
    },
  });

  const placeOrder = usePlaceOrder({
    mutation: {
      onSuccess: (order) => {
        // There is no order-history endpoint by design -- a guest has no
        // account to look one up against, and a guessable sequential
        // reference must not be fetchable by anyone who didn't just place
        // it. The confirmation screen reads the order handed back by this
        // same request, not a fresh network call.
        queryClient.setQueryData(CONFIRMED_ORDER_QUERY_KEY, order);
        navigate('/order-confirmed');
      },
      onError: (error) => {
        const data = error.data as OrderRejected | undefined;
        if (data?.code === 'order_total_mismatch') {
          // The 409 body already carries the recalculated cart; seeding the
          // cache with it (via refetch, since it's a query not a mutation
          // cache) means the shopper sees the new total immediately rather
          // than a bare error.
          void refetch();
          toast({
            title: 'Your cart total changed',
            description: 'Prices moved since you last saw them. Review the updated total and confirm again.',
            variant: 'destructive',
          });
          return;
        }
        toast({
          title: 'We could not place your order',
          description:
            data?.code === 'empty_cart' ? 'Your cart is empty.' : 'Please check your details and try again.',
          variant: 'destructive',
        });
      },
    },
  });

  if (isLoading) {
    return <p className="mx-auto max-w-3xl px-4 py-8 text-sm text-gray-600">Loading your cart&hellip;</p>;
  }

  if (!cart || cart.isEmpty) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center" data-testid="checkout-empty">
        <h1 className="text-2xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-gray-600">Add something before checking out.</p>
        <Button asChild className="mt-6">
          <Link href="/">Browse the shop</Link>
        </Button>
      </div>
    );
  }

  const handleApplyPromo = (event: FormEvent) => {
    event.preventDefault();
    quoteCheckout.mutate({ data: { promoCode: promoInput } });
  };

  // What the shopper sees: the quoted cart while a code is applied, otherwise the cart.
  const displayed: Cart = quote ?? cart;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    placeOrder.mutate({
      data: {
        name,
        email,
        deliveryAddress,
        // The code the shopper applied, so the server prices the order the same way.
        promoCode: displayed.appliedPromoCode,
        // The total the shopper is looking at right now -- the server
        // rejects the order if this no longer matches its own recalculation.
        expectedTotalCents: displayed.orderTotalCents,
      },
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Checkout</h1>

      <div className="grid gap-6 sm:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="checkout-form">
              <div>
                <Label htmlFor="checkout-name">Name</Label>
                <Input
                  id="checkout-name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  data-testid="checkout-name"
                />
              </div>
              <div>
                <Label htmlFor="checkout-email">Email</Label>
                <Input
                  id="checkout-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  data-testid="checkout-email"
                />
              </div>
              <div>
                <Label htmlFor="checkout-address">Delivery address</Label>
                <Input
                  id="checkout-address"
                  required
                  value={deliveryAddress}
                  onChange={(event) => setDeliveryAddress(event.target.value)}
                  data-testid="checkout-address"
                />
              </div>
              <Button type="submit" className="w-full" disabled={placeOrder.isPending} data-testid="place-order">
                {placeOrder.isPending ? 'Placing order…' : `Place order — ${formatAud(displayed.orderTotalCents)}`}
              </Button>
              <p className="text-center text-xs text-gray-500">
                No account needed. We only use these details for this order.
              </p>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleApplyPromo} className="mb-4 flex gap-2" data-testid="promo-form">
              <Label htmlFor="checkout-promo" className="sr-only">
                Promo code
              </Label>
              <Input
                id="checkout-promo"
                value={promoInput}
                onChange={(event) => setPromoInput(event.target.value)}
                placeholder="Promo code"
                data-testid="promo-input"
              />
              <Button type="submit" variant="outline" disabled={quoteCheckout.isPending} data-testid="promo-apply">
                Apply
              </Button>
            </form>
            <PricingSummary cart={displayed} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
