import { useListProducts, useGetCart } from '@workspace/api-client-react';
import { formatAud } from '@workspace/pricing';

import { FreeShippingBanner } from '@/components/free-shipping-banner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useCartActions } from '@/hooks/use-cart-actions';

export default function Catalogue() {
  const { data: products, isLoading, isError } = useListProducts();
  const { data: cart } = useGetCart();
  const { addLine, isPending } = useCartActions();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Shop</h1>
        {/* specs/product-catalogue requires this disclosure, so a shopper never
            expects tax to be added later. */}
        <p className="mt-1 text-sm text-gray-600">All prices are in AUD and include GST.</p>
      </div>

      {cart && !cart.isEmpty && (
        <div className="mb-6">
          <FreeShippingBanner cart={cart} />
        </div>
      )}

      {isLoading && <p className="text-sm text-gray-600">Loading the catalogue&hellip;</p>}
      {isError && <p className="text-sm text-red-700">The catalogue could not be loaded.</p>}

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products?.map((product) => (
          <li key={product.id}>
            <Card className="flex h-full flex-col" data-testid={`product-${product.id}`}>
              <CardContent className="flex-1 pt-6">
                <h2 className="font-medium text-gray-900">{product.name}</h2>
                <p className="mt-2 text-lg font-semibold text-gray-900" data-testid="product-price">
                  {formatAud(product.priceCents)}
                </p>
                {!product.available && (
                  <p className="mt-2 text-sm font-medium text-gray-500" data-testid="product-unavailable">
                    Unavailable
                  </p>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  disabled={!product.available || isPending}
                  onClick={() => addLine(product.id)}
                  data-testid="add-to-cart"
                >
                  {product.available ? 'Add to cart' : 'Unavailable'}
                </Button>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
