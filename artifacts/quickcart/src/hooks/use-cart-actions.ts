import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetCartQueryKey,
  useAddCartLine,
  useRemoveCartLine,
  useSetCartLineQuantity,
  type Cart,
} from '@workspace/api-client-react';

import { toast } from '@/hooks/use-toast';

/** How a cart change moved the shopper relative to the free-shipping threshold. */
export interface ThresholdChange {
  /** The cart now qualifies and did not before. */
  earnedFreeShipping: boolean;
  /** The cart no longer qualifies and did before -- the fee has come back. */
  shippingReinstated: boolean;
  before: Cart | undefined;
  after: Cart;
}

/**
 * Cart mutations, with the fresh priced cart written straight into the query
 * cache.
 *
 * Every mutation returns the whole repriced cart, so seeding the cache from
 * the response updates the subtotal, shipping, order total, GST and shortfall
 * together in one round trip. Refetching instead would let the figures
 * disagree for a moment, which for a threshold this sharp is exactly the wrong
 * kind of flicker.
 */
export function useCartActions(onThresholdChange?: (change: ThresholdChange) => void) {
  const queryClient = useQueryClient();
  const cartKey = getGetCartQueryKey();

  const settle = useCallback(
    (after: Cart) => {
      const before = queryClient.getQueryData<Cart>(cartKey);
      queryClient.setQueryData(cartKey, after);

      const wasWaived = before?.shippingWaived ?? false;
      const change: ThresholdChange = {
        earnedFreeShipping: !wasWaived && after.shippingWaived,
        shippingReinstated: wasWaived && !after.shippingWaived,
        before,
        after,
      };

      if (change.shippingReinstated) {
        // The spec is explicit that the order total must not move by the fee
        // without the shopper being told why.
        toast({
          title: 'Shipping charge added',
          description: `That change put your cart below A$60.00, so ${formatShort(after.shippingChargeCents)} shipping has been added.`,
          variant: 'destructive',
        });
      } else if (change.earnedFreeShipping) {
        toast({
          title: "You've earned free shipping",
          description: 'Shipping on this order is now free.',
        });
      }

      onThresholdChange?.(change);
    },
    [cartKey, onThresholdChange, queryClient],
  );

  const reportFailure = useCallback((error: unknown) => {
    toast({
      title: 'That did not work',
      description: describeFailure(error),
      variant: 'destructive',
    });
  }, []);

  const add = useAddCartLine({ mutation: { onSuccess: settle, onError: reportFailure } });
  const setQuantity = useSetCartLineQuantity({ mutation: { onSuccess: settle, onError: reportFailure } });
  const remove = useRemoveCartLine({ mutation: { onSuccess: settle, onError: reportFailure } });

  return {
    addLine: (productId: string, quantity = 1) => add.mutate({ data: { productId, quantity } }),
    setLineQuantity: (productId: string, quantity: number) =>
      setQuantity.mutate({ productId, data: { quantity } }),
    removeLine: (productId: string) => remove.mutate({ productId }),
    isPending: add.isPending || setQuantity.isPending || remove.isPending,
  };
}

function formatShort(cents: number): string {
  return `A$${(cents / 100).toFixed(2)}`;
}

function describeFailure(error: unknown): string {
  const code = (error as { data?: { code?: string } } | undefined)?.data?.code;
  switch (code) {
    case 'product_unavailable':
      return 'That item is not available at the moment.';
    case 'unknown_product':
      return 'We could not find that item.';
    case 'unknown_cart_line':
      return 'That item is no longer in your cart.';
    case 'invalid_quantity':
    case 'invalid_request':
      return 'That quantity is not valid.';
    default:
      return 'Please try again.';
  }
}
