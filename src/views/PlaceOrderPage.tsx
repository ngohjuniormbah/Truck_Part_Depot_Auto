import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Package, Search, ShoppingBag } from 'lucide-react';
import { CartItem, NavPage, Product, TruckBrand } from '../types';

interface PlaceOrderPageProps {
  products: Product[];
  isLoading: boolean;
  cartItems: CartItem[];
  onAddToCart: (product: Product, quantity?: number) => void;
  onNavigate: (page: NavPage) => void;
}

const brandOptions: TruckBrand[] = ['All', 'Dodge / Ram', 'Ford', 'GMC'];

export const PlaceOrderPage: React.FC<PlaceOrderPageProps> = ({
  products,
  isLoading,
  cartItems,
  onAddToCart,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<TruckBrand>('All');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesBrand = selectedBrand === 'All' || product.brand === selectedBrand;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.model.toLowerCase().includes(query) ||
        product.engine.toLowerCase().includes(query) ||
        product.oemNumber.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesBrand && matchesQuery;
    });
  }, [products, searchQuery, selectedBrand]);

  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cartItems.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const handleAddPart = (product: Product) => {
    onAddToCart(product, quantities[product.id] || 1);
    setRecentlyAddedId(product.id);
  };

  return (
    <div className="min-h-screen bg-white py-10 text-neutral-900 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
          <section className="space-y-7">
            <div className="max-w-3xl space-y-3">
              <span className="block text-xs font-bold uppercase tracking-wider text-neutral-500">
                Truck Parts Depot Auto
              </span>
              <h1 className="text-3xl font-black leading-tight tracking-tight text-neutral-950 sm:text-5xl">
                Place Your Order
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                Search the catalog for the parts you need. Add each part to your order, then continue to checkout to enter your delivery and payment details.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
              <label htmlFor="place-order-search" className="block text-xs font-bold text-neutral-800">
                Find a part
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-neutral-300 bg-white px-3.5 py-3 focus-within:border-neutral-600">
                <Search className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden="true" />
                <input
                  id="place-order-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search part name, SKU, OEM number, engine..."
                  className="w-full bg-transparent text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-2" aria-label="Filter parts by truck brand">
                {brandOptions.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    aria-pressed={selectedBrand === brand}
                    onClick={() => setSelectedBrand(brand)}
                    className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedBrand === brand
                        ? 'bg-neutral-950 text-white'
                        : 'bg-white text-neutral-600 ring-1 ring-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    {brand === 'All' ? 'All Brands' : brand}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-end justify-between gap-4 border-b border-neutral-200 pb-3">
              <div>
                <h2 className="text-xl font-black tracking-tight text-neutral-950">
                  {searchQuery.trim() ? 'Matching Parts' : 'Available Parts'}
                </h2>
                <p className="mt-1 text-xs text-neutral-500" aria-live="polite">
                  {isLoading ? 'Loading the parts catalog…' : filteredProducts.length + (filteredProducts.length === 1 ? ' part found' : ' parts found')}
                </p>
              </div>
            </div>

            {isLoading ? (
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-10 text-center text-sm text-neutral-500">
                Loading available parts…
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-8 text-center">
                <Package className="mx-auto h-8 w-8 text-neutral-400" aria-hidden="true" />
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-neutral-900">
                    {searchQuery.trim() ? 'No parts match that search' : 'No parts are available right now'}
                  </h3>
                  <p className="mx-auto max-w-lg text-sm text-neutral-600">
                    Try another part name, OEM number, SKU, or engine. If the part is not listed, our team can help identify it.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-neutral-950 px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-neutral-800 cursor-pointer"
                >
                  Contact a Depot Specialist
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => {
                  const quantity = quantities[product.id] || 1;
                  const wasAdded = recentlyAddedId === product.id;
                  return (
                    <article
                      key={product.id}
                      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
                    >
                      <div className="flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-neutral-200 bg-neutral-100">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-9 w-9 text-neutral-400" aria-hidden="true" />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                          {product.brand} <span aria-hidden="true">•</span> {product.model}
                        </p>
                        <h3 className="mt-1 min-h-10 text-sm font-bold leading-snug text-neutral-950">
                          {product.name}
                        </h3>
                        <p className="mt-2 text-[11px] text-neutral-600">
                          {product.engine} <span aria-hidden="true">•</span> OEM {product.oemNumber}
                        </p>
                        <p className="mt-3 text-lg font-black text-neutral-950">
                          {'$' + product.price.toLocaleString()}
                        </p>
                        <div className="mt-4 flex items-center gap-3">
                          <label className="sr-only" htmlFor={'quantity-' + product.id}>
                            Quantity for {product.name}
                          </label>
                          <input
                            id={'quantity-' + product.id}
                            type="number"
                            min={1}
                            step={1}
                            value={quantity}
                            onChange={(event) => {
                              const nextQuantity = Math.max(1, Math.floor(Number(event.target.value) || 1));
                              setQuantities((current) => ({ ...current, [product.id]: nextQuantity }));
                            }}
                            className="h-11 w-16 rounded-lg border border-neutral-300 bg-white px-2 text-center text-sm font-semibold text-neutral-950 focus:border-neutral-700 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddPart(product)}
                            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-neutral-950 px-3 text-[11px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-neutral-800 cursor-pointer"
                          >
                            {wasAdded ? (
                              <>
                                <Check className="h-4 w-4" aria-hidden="true" />
                                Added to Order
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                                Add to Order
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <aside className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-black text-neutral-950">Your Order</h2>
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-neutral-600 ring-1 ring-neutral-200">
                {itemCount} {itemCount === 1 ? 'part' : 'parts'}
              </span>
            </div>

            {cartItems.length === 0 ? (
              <p className="rounded-xl border border-dashed border-neutral-300 bg-white p-4 text-sm leading-relaxed text-neutral-500">
                Your order is empty. Search the catalog and add the parts you want.
              </p>
            ) : (
              <div className="max-h-80 divide-y divide-neutral-200 overflow-y-auto rounded-xl border border-neutral-200 bg-white px-4">
                {cartItems.map((item) => (
                  <div key={item.product.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-snug text-neutral-900">{item.product.name}</p>
                      <p className="mt-1 text-xs text-neutral-500">
                        Qty {item.quantity} <span aria-hidden="true">•</span> {item.product.brand}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-neutral-900">
                      {'$' + (item.product.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-neutral-200 pt-4 text-sm">
              <span className="font-medium text-neutral-600">Parts subtotal</span>
              <span className="font-black text-neutral-950">{'$' + subtotal.toLocaleString()}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-neutral-500">
              Shipping, tax, and any core deposit will be shown at checkout.
            </p>
            <button
              type="button"
              disabled={cartItems.length === 0}
              onClick={() => onNavigate('checkout')}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-neutral-950 px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500 cursor-pointer"
            >
              Continue to Checkout
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
};
