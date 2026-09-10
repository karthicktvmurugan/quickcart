import { ShoppingCart } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useGetCart } from '@workspace/api-client-react';

import { Badge } from '@/components/ui/badge';

export function SiteHeader() {
  const [location] = useLocation();
  const { data: cart } = useGetCart();

  const itemCount = cart?.lines.reduce((total, line) => total + line.quantity, 0) ?? 0;

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-gray-900">
          QuickCart
        </Link>
        <Link
          href="/cart"
          className={`relative flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
            location === '/cart' ? 'bg-gray-100 text-gray-900' : 'text-gray-700 hover:bg-gray-50'
          }`}
          data-testid="cart-link"
        >
          <ShoppingCart className="size-5" aria-hidden />
          Cart
          {itemCount > 0 && (
            <Badge variant="secondary" data-testid="cart-count">
              {itemCount}
            </Badge>
          )}
        </Link>
      </div>
    </header>
  );
}
