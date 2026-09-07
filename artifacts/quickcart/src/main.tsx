import './index.css';

type Category = 'Kitchen' | 'Desk' | 'Carry' | 'Care';

type Product = {
  id: string;
  name: string;
  price: number;
  category: Category;
  description: string;
  image: string;
  label?: string;
};

type CartItem = {
  productId: string;
  quantity: number;
};

const products: Product[] = [
  {
    id: 'linen-tote',
    name: 'Market Linen Tote',
    price: 28,
    category: 'Carry',
    description: 'A roomy, washable carry-all for the everyday runaround.',
    image: 'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=900&q=84',
    label: 'Bestseller',
  },
  {
    id: 'stoneware-mug',
    name: 'Morning Stoneware Mug',
    price: 18,
    category: 'Kitchen',
    description: 'Hand-finished stoneware with a pleasing weight and warm glaze.',
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=84',
  },
  {
    id: 'brass-notebook',
    name: 'Brass Edge Notebook',
    price: 16,
    category: 'Desk',
    description: 'Smyth-sewn pages and a soft cover for lists worth keeping.',
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=84',
    label: 'New',
  },
  {
    id: 'wool-slippers',
    name: 'Cloud Wool Slippers',
    price: 42,
    category: 'Care',
    description: 'Felted wool warmth with a durable cork sole underfoot.',
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=84',
  },
  {
    id: 'glass-carafe',
    name: 'Clear Glass Carafe',
    price: 34,
    category: 'Kitchen',
    description: 'A clean-lined pour for water, flowers, or the dinner table.',
    image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=84',
  },
  {
    id: 'canvas-pouch',
    name: 'Utility Canvas Pouch',
    price: 22,
    category: 'Carry',
    description: 'A sturdy zip pouch for chargers, pencils, and little extras.',
    image: 'https://images.unsplash.com/photo-1605733160314-4fc7dac4bb16?auto=format&fit=crop&w=900&q=84',
  },
  {
    id: 'oak-tray',
    name: 'Small Oak Catchall',
    price: 26,
    category: 'Desk',
    description: 'Solid oak, softly rounded, ready for the things you set down.',
    image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=84',
  },
  {
    id: 'hand-cream',
    name: 'Cedar Hand Cream',
    price: 14,
    category: 'Care',
    description: 'A quick-absorbing balm with cedar, citrus, and quiet mornings.',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=84',
  },
];

const cartStorageKey = 'quickcart-cart';
let cart: CartItem[] = loadCart();
let activeCategory = 'All';
let isCartOpen = false;
let toastTimer: number | undefined;

const root = document.querySelector<HTMLDivElement>('#root')!;

if (!root) {
  throw new Error('QuickCart root element is missing.');
}

function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(cartStorageKey);
    if (!saved) return [];
    const parsed = JSON.parse(saved) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).productId === 'string' &&
        products.some((product) => product.id === (item as CartItem).productId) &&
        Number.isInteger((item as CartItem).quantity) &&
        (item as CartItem).quantity > 0,
    );
  } catch {
    return [];
  }
}

function saveCart(): void {
  localStorage.setItem(cartStorageKey, JSON.stringify(cart));
}

function money(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function productById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

function cartCount(): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function cartSubtotal(): number {
  return cart.reduce((sum, item) => {
    const product = productById(item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return entities[character];
  });
}

function icon(name: 'arrow' | 'bag' | 'close' | 'minus' | 'plus' | 'trash' | 'check' | 'spark'): string {
  const paths: Record<string, string> = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6" />',
    bag: '<path d="M6.5 8.5h11l.8 10.5H5.7L6.5 8.5Z"/><path d="M9 9V6.5a3 3 0 0 1 6 0V9"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M5 7h14M10 11v5M14 11v5M8 7l.7 11h6.6L16 7M9 7l1-2h4l1 2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    spark: '<path d="m12 3 1.5 6.5L20 12l-6.5 1.5L12 20l-1.5-6.5L4 12l6.5-2.5L12 3Z"/>',
  };
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

function productCard(product: Product): string {
  return `
    <article class="product-card reveal" data-testid="card-product-${product.id}">
      <div class="product-image-wrap">
        <img class="product-image" data-testid="img-product-${product.id}" src="${product.image}" alt="${escapeHtml(product.name)}" loading="lazy" />
        ${product.label ? `<span class="product-label">${escapeHtml(product.label)}</span>` : ''}
      </div>
      <div class="flex flex-1 flex-col p-4 sm:p-5">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <p class="mb-1 text-[0.68rem] font-bold uppercase tracking-[0.13em] text-[hsl(var(--muted-foreground))]">${product.category}</p>
            <h3 class="display text-[1.08rem] font-semibold leading-tight text-[hsl(var(--foreground))]">${escapeHtml(product.name)}</h3>
          </div>
          <p class="shrink-0 text-[0.98rem] font-bold text-[hsl(var(--primary))]">${money(product.price)}</p>
        </div>
        <p class="mb-5 text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">${escapeHtml(product.description)}</p>
        <button class="add-button mt-auto w-full" type="button" data-action="add" data-product-id="${product.id}" data-testid="button-add-${product.id}">
          <span class="h-4 w-4">${icon('plus')}</span>
          Add to cart
        </button>
      </div>
    </article>
  `;
}

function cartItemMarkup(item: CartItem): string {
  const product = productById(item.productId);
  if (!product) return '';
  const lineTotal = product.price * item.quantity;
  return `
    <div class="cart-item" data-testid="row-cart-${product.id}">
      <img class="cart-item-image" src="${product.image}" alt="" />
      <div class="min-w-0">
        <h3 class="truncate text-[0.86rem] font-bold text-[hsl(var(--foreground))]">${escapeHtml(product.name)}</h3>
        <p class="mt-1 text-xs text-[hsl(var(--muted-foreground))]">${money(product.price)} each</p>
        <div class="mt-3 quantity-control" aria-label="Quantity for ${escapeHtml(product.name)}">
          <button type="button" aria-label="Decrease ${escapeHtml(product.name)} quantity" data-action="decrease" data-product-id="${product.id}" data-testid="button-decrease-${product.id}">${icon('minus')}</button>
          <span data-testid="text-quantity-${product.id}">${item.quantity}</span>
          <button type="button" aria-label="Increase ${escapeHtml(product.name)} quantity" data-action="increase" data-product-id="${product.id}" data-testid="button-increase-${product.id}">${icon('plus')}</button>
        </div>
      </div>
      <div class="flex flex-col items-end justify-between gap-2">
        <strong class="text-[0.86rem] text-[hsl(var(--primary))]" data-testid="text-total-${product.id}">${money(lineTotal)}</strong>
        <button class="rounded-md p-1.5 text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]" type="button" aria-label="Remove ${escapeHtml(product.name)}" data-action="remove" data-product-id="${product.id}" data-testid="button-remove-${product.id}">${icon('trash')}</button>
      </div>
    </div>
  `;
}

function render(): void {
  const filteredProducts = activeCategory === 'All'
    ? products
    : products.filter((product) => product.category === activeCategory);
  const count = cartCount();
  const subtotal = cartSubtotal();
  const tax = subtotal * .1;
  const total = subtotal + tax;

  root.innerHTML = `
    <div class="page-shell paper-grain">
      <a class="skip-link" href="#catalog">Skip to catalog</a>
      <header class="hero">
        <nav class="nav-glass relative z-10" aria-label="Main navigation">
          <div class="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
            <a class="flex items-center gap-2.5 text-[hsl(var(--primary-foreground))]" href="#" data-action="home" data-testid="link-home">
              <span class="logo-mark display text-base font-bold">Q</span>
              <span class="display text-lg font-bold tracking-[-0.04em]">QuickCart<span class="text-[hsl(var(--accent))]">.</span></span>
            </a>
            <button class="group flex items-center gap-2 rounded-full border border-[hsl(40_52%_97%_/_0.22)] px-3.5 py-2 text-sm font-semibold text-[hsl(var(--primary-foreground))] transition-colors hover:bg-[hsl(40_52%_97%_/_0.1)]" type="button" data-action="open-cart" data-testid="button-open-cart" aria-label="Open cart, ${count} items">
              <span class="h-[18px] w-[18px]">${icon('bag')}</span>
              <span>Cart</span>
              <span class="grid min-h-[21px] min-w-[21px] place-items-center rounded-full bg-[hsl(var(--accent))] px-1 text-[0.68rem] font-bold text-[hsl(var(--primary))]" data-testid="badge-cart-count">${count}</span>
            </button>
          </div>
        </nav>

        <div class="relative z-[1] mx-auto grid max-w-[1240px] items-center gap-8 px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-12 lg:px-10 lg:pb-20 lg:pt-20">
          <div class="reveal max-w-[620px]">
            <p class="eyebrow mb-5 flex items-center gap-2"><span class="dot"></span> Everyday, edited</p>
            <h1 class="display max-w-[600px] text-[clamp(3.2rem,8vw,6.7rem)] font-semibold leading-[.91] tracking-[-.075em]">Good things.<br /><span class="text-[hsl(var(--accent))]">No detours.</span></h1>
            <p class="mt-7 max-w-[430px] text-base leading-relaxed text-[hsl(40_52%_97%_/_0.72)] sm:text-lg">A small shop of well-made essentials for the way you actually live. Find it, love it, check out.</p>
            <div class="mt-8 flex flex-wrap items-center gap-4">
              <a class="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--accent))] px-5 py-3 text-sm font-bold text-[hsl(var(--primary))] transition-transform hover:-translate-y-0.5" href="#catalog" data-action="shop-scroll" data-testid="link-shop-collection">
                Shop the collection <span class="h-4 w-4">${icon('arrow')}</span>
              </a>
              <span class="hero-note pl-4 text-xs">Free delivery over $60</span>
            </div>
          </div>
          <div class="hero-art reveal reveal-delay-2">
            <div class="hero-orbit" aria-hidden="true"></div>
            <img class="orbit-product" src="${products[1].image}" alt="A warm stoneware mug on a soft neutral background" />
            <div class="floating-tag top"><span class="dot"></span> Made for daily use</div>
            <div class="floating-tag bottom">${icon('spark')} Just enough, never too much</div>
          </div>
        </div>
      </header>

      <main>
        <section class="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 sm:py-20 lg:px-10" aria-labelledby="catalog-heading" id="catalog">
          <div class="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p class="eyebrow mb-3 text-[hsl(var(--primary))]">The short list</p>
              <h2 class="display text-3xl font-semibold tracking-[-.045em] sm:text-4xl" id="catalog-heading">Useful looks good on you.</h2>
            </div>
            <div class="flex flex-wrap gap-2" role="group" aria-label="Filter products">
              ${['All', 'Kitchen', 'Desk', 'Carry', 'Care'].map((category) => `
                <button class="pill rounded-full px-3.5 py-2 text-xs font-semibold ${activeCategory === category ? 'active' : ''}" type="button" data-action="filter" data-category="${category}" data-testid="button-filter-${category.toLowerCase()}">${category}</button>
              `).join('')}
            </div>
          </div>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="grid-products">
            ${filteredProducts.map(productCard).join('')}
          </div>
        </section>

        <section class="mx-auto max-w-[1240px] px-5 pb-14 sm:px-8 sm:pb-20 lg:px-10" aria-labelledby="categories-heading">
          <div class="mb-6 flex items-end justify-between gap-4">
            <div>
              <p class="eyebrow mb-3 text-[hsl(var(--primary))]">By the room</p>
              <h2 class="display text-2xl font-semibold tracking-[-.04em] sm:text-3xl" id="categories-heading">Start where you are.</h2>
            </div>
            <span class="hidden text-xs text-[hsl(var(--muted-foreground))] sm:block">Four little corners of a good day</span>
          </div>
          <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
            ${[
              ['Kitchen', products[4].image, 'Pour, serve, repeat.'],
              ['Desk', products[6].image, 'A calmer place to think.'],
              ['Carry', products[0].image, 'Take good things with you.'],
              ['Care', products[7].image, 'Small rituals, daily.'],
            ].map(([category, image, copy], index) => `
              <button class="category-tile text-left ${index === 0 ? 'col-span-2 lg:col-span-1' : ''}" type="button" data-action="filter-scroll" data-category="${category}" data-testid="button-category-${category.toLowerCase()}">
                <img src="${image}" alt="" loading="lazy" />
                <div class="absolute inset-x-4 bottom-4">
                  <p class="display text-lg font-semibold">${category}</p>
                  <p class="mt-1 text-xs text-[hsl(40_52%_97%_/_0.72)]">${copy}</p>
                </div>
              </button>
            `).join('')}
          </div>
        </section>

        <section class="mx-5 mb-14 overflow-hidden rounded-[26px] bg-[hsl(var(--muted))] sm:mx-8 sm:mb-20 lg:mx-auto lg:max-w-[1180px]" aria-labelledby="promise-heading">
          <div class="grid items-center gap-7 px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-[1fr_auto] lg:px-16">
            <div>
              <p class="eyebrow mb-3 text-[hsl(var(--primary))]">The QuickCart promise</p>
              <h2 class="display max-w-[520px] text-2xl font-semibold leading-tight tracking-[-.045em] sm:text-3xl" id="promise-heading">Less scrolling. More keeping.</h2>
              <p class="mt-3 max-w-[560px] text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">We look for objects that earn their spot: good materials, honest prices, and a reason to reach for them tomorrow.</p>
            </div>
            <div class="flex items-center gap-5 lg:pr-3">
              <div class="display text-5xl font-semibold tracking-[-.08em] text-[hsl(var(--primary))]">08</div>
              <div class="max-w-[120px] border-l border-[hsl(var(--border))] pl-4 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">carefully chosen things in this week’s edit</div>
            </div>
          </div>
        </section>
      </main>

      <footer class="footer-line mx-5 flex flex-col gap-3 py-8 text-xs text-[hsl(var(--muted-foreground))] sm:mx-8 sm:flex-row sm:items-center sm:justify-between lg:mx-auto lg:max-w-[1180px]">
        <span class="display font-semibold text-[hsl(var(--foreground))]">QuickCart<span class="text-[hsl(var(--accent))]">.</span></span>
        <span>Good goods, quickly found.</span>
        <span>© ${new Date().getFullYear()} QuickCart Supply Co.</span>
      </footer>
    </div>

    <div class="drawer-backdrop ${isCartOpen ? 'open' : ''}" data-action="close-cart" aria-hidden="${!isCartOpen}"></div>
    <aside class="cart-drawer ${isCartOpen ? 'open' : ''}" aria-label="Shopping cart" aria-hidden="${!isCartOpen}" aria-modal="true" role="dialog">
      <div class="flex items-center justify-between border-b border-[hsl(var(--border))] px-5 py-5 sm:px-7">
        <div>
          <p class="eyebrow text-[hsl(var(--primary))]">Your edit</p>
          <h2 class="display mt-1 text-2xl font-semibold tracking-[-.04em]">Shopping cart <span class="text-base font-medium text-[hsl(var(--muted-foreground))]">(${count})</span></h2>
        </div>
        <button class="grid h-10 w-10 place-items-center rounded-full text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]" type="button" aria-label="Close cart" data-action="close-cart" data-testid="button-close-cart"><span class="h-5 w-5">${icon('close')}</span></button>
      </div>
      <div class="cart-scroll px-5 sm:px-7" data-testid="cart-items">
        ${cart.length === 0 ? `
          <div class="flex min-h-[360px] flex-col items-center justify-center text-center">
            <div class="mb-5 grid h-16 w-16 place-items-center rounded-full bg-[hsl(var(--muted))] text-[hsl(var(--primary))]"><span class="h-7 w-7">${icon('bag')}</span></div>
            <h3 class="display text-xl font-semibold">Your cart is taking a breather.</h3>
            <p class="mt-2 max-w-[240px] text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">Add something useful and it will show up right here.</p>
            <button class="mt-6 rounded-full bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-bold text-[hsl(var(--primary-foreground))] transition-transform hover:-translate-y-0.5" type="button" data-action="close-cart" data-testid="button-continue-shopping">Keep browsing</button>
          </div>
        ` : cart.map(cartItemMarkup).join('')}
      </div>
      <div class="border-t border-[hsl(var(--border))] bg-[hsl(var(--card))] px-5 pb-6 pt-5 sm:px-7">
        <div class="space-y-2 text-sm">
          <div class="flex justify-between text-[hsl(var(--muted-foreground))]"><span>Subtotal</span><strong class="font-semibold text-[hsl(var(--foreground))]" data-testid="text-subtotal">${money(subtotal)}</strong></div>
          <div class="flex justify-between text-[hsl(var(--muted-foreground))]"><span>Estimated tax <span class="text-xs">(10%)</span></span><strong class="font-semibold text-[hsl(var(--foreground))]" data-testid="text-tax">${money(tax)}</strong></div>
          <div class="mt-3 flex justify-between border-t border-[hsl(var(--border))] pt-3 text-base"><span class="font-bold">Total</span><strong class="display text-xl text-[hsl(var(--primary))]" data-testid="text-total">${money(total)}</strong></div>
        </div>
        <div class="mt-5 grid grid-cols-[auto_1fr] gap-2">
          <button class="rounded-xl border border-[hsl(var(--border))] px-3 py-3 text-xs font-bold text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] disabled:cursor-not-allowed disabled:opacity-40" type="button" data-action="clear-cart" data-testid="button-clear-cart" ${cart.length === 0 ? 'disabled' : ''}>Clear</button>
          <button class="rounded-xl bg-[hsl(var(--accent))] px-4 py-3 text-sm font-bold text-[hsl(var(--primary))] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45" type="button" data-action="checkout" data-testid="button-checkout" ${cart.length === 0 ? 'disabled' : ''}>Checkout <span class="ml-1">→</span></button>
        </div>
        <p class="mt-3 text-center text-[0.68rem] text-[hsl(var(--muted-foreground))]">Secure checkout · Free delivery over $60</p>
      </div>
    </aside>
    <div class="toast" role="status" aria-live="polite" data-testid="status-toast"><span class="grid h-5 w-5 place-items-center rounded-full bg-[hsl(var(--accent))] text-[hsl(var(--primary))]">${icon('check')}</span><span data-testid="text-toast"></span></div>
  `;
}

function showToast(message: string): void {
  const toast = root.querySelector<HTMLElement>('[data-testid="status-toast"]');
  const text = root.querySelector<HTMLElement>('[data-testid="text-toast"]');
  if (!toast || !text) return;
  text.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2400);
}

function setCartOpen(open: boolean): void {
  isCartOpen = open;
  const drawer = root.querySelector<HTMLElement>('.cart-drawer');
  const backdrop = root.querySelector<HTMLElement>('.drawer-backdrop');
  if (!drawer || !backdrop) return;
  drawer.classList.toggle('open', open);
  backdrop.classList.toggle('open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  backdrop.setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) {
    window.setTimeout(() => root.querySelector<HTMLElement>('[data-testid="button-close-cart"]')?.focus(), 50);
  }
}

function updateCart(productId: string, change: number): void {
  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += change;
    if (existing.quantity <= 0) {
      cart = cart.filter((item) => item.productId !== productId);
    }
  } else if (change > 0) {
    cart.push({ productId, quantity: 1 });
  }
  saveCart();
  render();
}

function chooseCategory(category: string): void {
  activeCategory = category;
  render();
  document.querySelector('#catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

root.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  const actionable = target.closest<HTMLElement>('[data-action]');
  if (!actionable) return;
  const action = actionable.dataset.action;
  const productId = actionable.dataset.productId;

  if (action === 'add' && productId) {
    updateCart(productId, 1);
    const product = productById(productId);
    showToast(`${product?.name ?? 'Item'} added to cart`);
    return;
  }

  if ((action === 'increase' || action === 'decrease') && productId) {
    updateCart(productId, action === 'increase' ? 1 : -1);
    return;
  }

  if (action === 'remove' && productId) {
    cart = cart.filter((item) => item.productId !== productId);
    saveCart();
    render();
    showToast('Item removed from cart');
    return;
  }

  if (action === 'open-cart') {
    setCartOpen(true);
    return;
  }

  if (action === 'close-cart') {
    setCartOpen(false);
    return;
  }

  if (action === 'filter' && actionable.dataset.category) {
    chooseCategory(actionable.dataset.category);
    return;
  }

  if (action === 'filter-scroll' && actionable.dataset.category) {
    chooseCategory(actionable.dataset.category);
    return;
  }

  if (action === 'shop-scroll') {
    event.preventDefault();
    document.querySelector('#catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  if (action === 'home') {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (action === 'clear-cart') {
    if (cart.length === 0) return;
    cart = [];
    saveCart();
    render();
    showToast('Cart cleared');
    return;
  }

  if (action === 'checkout') {
    if (cart.length === 0) return;
    window.alert('Order placed successfully!');
    cart = [];
    saveCart();
    render();
    showToast('Thanks — your order is on its way');
  }
});

document.addEventListener('keydown', (event) => {
  const drawer = root.querySelector<HTMLElement>('.cart-drawer');
  if (event.key === 'Escape' && drawer?.classList.contains('open')) {
    setCartOpen(false);
    return;
  }

  if (event.key !== 'Tab' || !drawer?.classList.contains('open')) return;
  const focusable = Array.from(drawer.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'));
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

render();