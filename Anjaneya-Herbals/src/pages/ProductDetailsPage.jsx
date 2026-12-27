import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Check, ChevronRight, Heart, Leaf, Minus, PackageCheck,
  Plus, Share2, ShieldCheck, ShoppingBag, Star, Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { productsApi, wishlistApi } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import ProductReviews from '../components/ProductReviews';
import ProductImageGallery from '../components/ProductImageGallery';
import DeliveryEstimate from '../components/DeliveryEstimate';
import Footer from '../components/Footer';
import SimilarProducts from '../components/SimilarProducts';
import RecentlyViewed from '../components/RecentlyViewed';
import { LeafSprig, JourneyThread } from '../components/Apothecary';
import { rememberProduct } from '../utils/recentlyViewed';

const fallbackImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='720' height='900'%3E%3Crect width='100%25' height='100%25' fill='%23eef2e7'/%3E%3Cpath d='M370 215c100 41 121 146 22 222-72-75-82-154-22-222Zm-12 231c-44-78-112-101-185-65 32 90 101 115 185 65Z' fill='%239CAF88'/%3E%3Ctext x='50%25' y='72%25' text-anchor='middle' font-family='Arial' font-size='34' fill='%23315b45'%3EAnjaneya Herbals%3C/text%3E%3C/svg%3E";

export default function ProductDetailsPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);
  const [openSection, setOpenSection] = useState('details');
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowStickyBar(window.scrollY > 640);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setQuantity(1);
    setOpenSection('details');
    productsApi.getById(productId)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [productId]);

  useEffect(() => {
    if (!isAuthenticated) return;
    wishlistApi.getAll()
      .then((items) => setWishlisted(items.some((item) => String(item.id) === String(productId))))
      .catch(() => setWishlisted(false));
  }, [isAuthenticated, productId]);

  useEffect(() => {
    if (product) rememberProduct(product);
  }, [product]);

  const images = useMemo(() => {
    if (!product) return [];
    const availableImages = [product.imageUrl, ...(product.additionalImages || [])].filter(Boolean);
    return availableImages.length ? availableImages : [fallbackImage];
  }, [product]);

  const price = Number(product?.price || 0);
  const oldPrice = Number(product?.oldPrice || 0);
  const discount = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const stock = Number(product?.stock || 0);

  const addItem = async (goToCheckout = false) => {
    if (!product || stock === 0 || adding) return;
    setAdding(true);
    try {
      await addToCart(product.id, quantity, {
        name: product.name,
        price,
        imageUrl: images[0],
        maxStock: stock,
      });
      toast.success(`${quantity} item${quantity > 1 ? 's' : ''} added to cart`, { id: `detail-cart-${product.id}` });
      if (goToCheckout) navigate('/checkout');
    } catch (error) {
      toast.error(error.message || 'Could not add this product', { id: `detail-cart-${product.id}` });
    } finally {
      setAdding(false);
    }
  };

  const toggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/product/${productId}` } });
      return;
    }
    try {
      if (wishlisted) await wishlistApi.remove(product.id);
      else await wishlistApi.add(product.id);
      setWishlisted((value) => !value);
      toast.success(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist', { id: `wishlist-${product.id}` });
    } catch (error) {
      toast.error(error.message || 'Could not update wishlist', { id: `wishlist-${product.id}` });
    }
  };

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: product.name, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Product link copied', { id: 'share-product' });
      }
    } catch (error) {
      if (error?.name !== 'AbortError') toast.error('Could not share this product', { id: 'share-product' });
    }
  };

  if (loading) return (
    <main className="botanical-section min-h-screen pt-24 pb-16">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-white/80" />
        <div className="space-y-4 pt-6">{[70, 95, 45, 100, 100].map((width, i) => <div key={i} className="h-7 animate-pulse rounded bg-white/80" style={{ width: `${width}%` }} />)}</div>
      </div>
    </main>
  );

  if (!product) return (
    <main className="botanical-section flex min-h-screen items-center justify-center px-5 pt-24">
      <div className="letter-paper max-w-md rounded-[6px] p-8 text-center">
        <LeafSprig className="mx-auto h-16 w-16 text-brand-moss" />
        <h1 className="mt-4 font-serif text-3xl text-brand-moss">Product unavailable</h1>
        <p className="hand-note my-4 text-lg">This packet may have moved off the shelf.</p>
        <Link to="/products" className="btn-primary inline-flex">Browse products</Link>
      </div>
    </main>
  );

  const packSize = product.weight ? `${product.weight}${product.unit ? ` ${product.unit}` : ''}` : null;
  const mrp = oldPrice > price ? oldPrice : price;
  const labelFacts = [
    packSize && ['Net weight', packSize],
    price > 0 && ['MRP (incl. of all taxes)', `₹${mrp.toLocaleString('en-IN')}`],
    ['Mfg. Lic. No.', 'A-1511/Ayur'],
    ['Best before', '24 months'],
  ].filter(Boolean);
  const hasRitualText = Boolean(product.usage || product.benefits || product.ingredients);
  const descriptionText = product.description && product.description !== product.shortDescription
    ? product.description
    : null;

  const scrollToReviews = () => {
    setOpenSection('reviews');
    document.getElementById('product-information')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  };

  return (
    <main className="botanical-section min-h-screen pt-[76px] sm:pt-24 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="mb-2 flex min-w-0 items-center gap-1.5 overflow-hidden py-1 text-sm text-brand-earth/60" aria-label="Breadcrumb">
          <button onClick={() => navigate(-1)} className="flex min-h-11 flex-shrink-0 items-center gap-1 px-1 font-semibold hover:text-brand-moss"><ArrowLeft size={16} aria-hidden="true" /> Back</button>
          <ChevronRight size={14} className="flex-shrink-0" aria-hidden="true" />
          <Link to="/products" className="flex min-h-11 flex-shrink-0 items-center px-1 hover:text-brand-moss">Products</Link>
          <ChevronRight size={14} className="flex-shrink-0" aria-hidden="true" />
          <span className="truncate text-brand-black">{product.name}</span>
        </nav>

        <section className="grid min-w-0 gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:gap-y-0">
          {/* Header — first on mobile, top of right column on desktop */}
          <div className="min-w-0 lg:col-start-2 lg:row-start-1 lg:pt-2">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="eyebrow">{product.categoryName || 'Anjaneya Herbals'}</p>
                <h1 className="mt-2 break-words font-serif text-[2rem] font-medium leading-[1.08] text-brand-moss sm:text-4xl lg:text-[2.75rem]">{product.name}</h1>
                {product.shortDescription && (
                  <p className="mt-2.5 text-[15px] leading-relaxed text-brand-earth/70">{product.shortDescription}</p>
                )}
              </div>
              <div className="flex flex-shrink-0 gap-1.5">
                <button onClick={toggleWishlist} aria-label="Save to wishlist" aria-pressed={wishlisted} className={`grid h-11 w-11 place-items-center rounded-full transition-colors ${wishlisted ? 'bg-red-50 text-red-500' : 'bg-white/80 text-brand-moss ring-1 ring-brand-sage/30 hover:bg-brand-sand'}`}><Heart size={19} className={wishlisted ? 'fill-current' : ''} aria-hidden="true" /></button>
                <button onClick={share} aria-label="Share product" className="grid h-11 w-11 place-items-center rounded-full bg-white/80 text-brand-moss ring-1 ring-brand-sage/30 transition-colors hover:bg-brand-sand"><Share2 size={19} aria-hidden="true" /></button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-serif text-4xl font-semibold leading-none text-brand-moss">₹{price.toLocaleString('en-IN')}</span>
              {oldPrice > price && <span className="text-base text-brand-earth/45 line-through">₹{oldPrice.toLocaleString('en-IN')}</span>}
              {discount > 0 && <span className="text-sm font-bold text-brand-terracotta">Save ₹{(oldPrice - price).toLocaleString('en-IN')} ({discount}%)</span>}
              {packSize && <span className="text-sm text-brand-earth/60">· {packSize}</span>}
            </div>
            <p className="mt-1.5 text-xs text-brand-earth/55">MRP incl. of all taxes · {stock > 0 ? 'In stock' : 'Out of stock'}</p>

            {(product.reviewCount || 0) > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="inline-flex items-center gap-1 rounded-lg bg-brand-moss px-2 py-1 font-bold text-brand-cream">{Number(product.rating || 0).toFixed(1)} <Star size={13} className="fill-current" aria-hidden="true" /></span>
                <button onClick={scrollToReviews} className="min-h-11 px-1 text-brand-earth/70 underline-offset-4 hover:underline">{product.reviewCount} customer review{product.reviewCount === 1 ? '' : 's'}</button>
              </div>
            )}
          </div>

          {/* Gallery — single frame, sand stage */}
          <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <ProductImageGallery key={product.id} images={images} productName={product.name} discount={discount} />
            <p className="mt-3 hidden items-center gap-1.5 text-[13px] text-brand-earth/60 lg:flex">
              <Leaf size={14} className="shrink-0 text-brand-sage" aria-hidden="true" />
              Ground at our own factory in Vijayawada · Since 2003
            </p>
          </div>

          {/* Buy box — after the image on mobile */}
          <div className="min-w-0 lg:col-start-2 lg:row-start-2">
            {descriptionText && (
              <p className="break-words text-[15px] leading-7 text-brand-earth/80">{descriptionText}</p>
            )}
            {!descriptionText && !product.shortDescription && product.description && (
              <p className="break-words text-[15px] leading-7 text-brand-earth/80">{product.description}</p>
            )}

            <div className="mt-5">
              <p className="label-caption mb-2">How many packets?</p>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-[52px] items-center overflow-hidden rounded-full border border-brand-sage/50 bg-white" aria-label="Quantity">
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1 || adding} className="grid h-full w-12 place-items-center text-brand-moss transition-colors hover:bg-brand-sand/70 disabled:opacity-30" aria-label="Decrease quantity"><Minus size={18} aria-hidden="true" /></button>
                  <span className="w-10 text-center text-lg font-bold tabular-nums" aria-live="polite">{quantity}</span>
                  <button onClick={() => setQuantity((q) => Math.min(stock || 1, q + 1))} disabled={quantity >= stock || adding} className="grid h-full w-12 place-items-center text-brand-moss transition-colors hover:bg-brand-sand/70 disabled:opacity-30" aria-label="Increase quantity"><Plus size={18} aria-hidden="true" /></button>
                </div>
                <button onClick={() => addItem(false)} disabled={adding || stock === 0} className="btn-primary min-h-[52px] min-w-[150px] flex-1 text-base">
                  <ShoppingBag size={18} aria-hidden="true" /> {adding ? 'Adding…' : stock === 0 ? 'Out of stock' : 'Add to cart'}
                </button>
                <button onClick={() => addItem(true)} disabled={adding || stock === 0} className="btn-outline min-h-[52px] w-full text-base sm:w-auto">Buy now</button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-brand-earth/70">
              <span className="inline-flex items-center gap-1.5"><Leaf size={15} className="text-brand-moss" aria-hidden="true" /> Our own factory, Vijayawada</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck size={15} className="text-brand-moss" aria-hidden="true" /> Secure checkout</span>
              <span className="inline-flex items-center gap-1.5"><Truck size={15} className="text-brand-moss" aria-hidden="true" /> Delivery calculated at checkout</span>
            </div>

            {/* Label facts, compact */}
            <dl className="mt-6 border-t border-brand-moss/15">
              {labelFacts.map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-4 border-b border-brand-moss/10 py-2.5">
                  <dt className="text-[13px] text-brand-earth/60">{label}</dt>
                  <dd className="text-right text-[15px] font-semibold text-brand-moss">{value}</dd>
                </div>
              ))}
            </dl>

            <DeliveryEstimate />
          </div>
        </section>

        {/* The ritual — a letter, in plain words */}
        <section id="product-information" className="scroll-mt-28 mt-10 min-w-0">
          <div className="letter-paper rounded-2xl px-4 py-6 sm:px-7 sm:py-7">
            <div className="flex items-center gap-3">
              <LeafSprig className="h-10 w-10 shrink-0 text-brand-moss" />
              <div>
                <p className="eyebrow">A letter from the apothecary</p>
                <h2 className="mt-1 font-serif text-3xl font-medium leading-tight text-brand-moss">The ritual</h2>
              </div>
            </div>
            <p className="hand-note mt-3 max-w-xl text-lg leading-relaxed">
              Ayurveda for daily life — what this packet is, what is inside it, and how to use it, in plain words.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="tablist" aria-label="Product information">
              {[['details', 'Product details'], ['ingredients', 'Ingredients'], ['usage', 'How to use'], ['reviews', 'Reviews']].map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={openSection === id}
                  onClick={() => setOpenSection(id)}
                  className={`min-h-12 rounded-full px-4 py-2.5 text-sm font-bold transition-colors sm:flex-shrink-0 ${openSection === id ? 'bg-brand-moss text-brand-cream' : 'border border-brand-moss/25 bg-white/70 text-brand-moss hover:border-brand-moss'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-6 min-w-0 break-words text-base leading-8 text-brand-earth/85">
              {openSection === 'details' && (
                <>
                  <h3 className="font-serif text-2xl font-medium text-brand-moss">About this product</h3>
                  <p className="mt-2">{product.description || product.shortDescription || 'See the product package for details.'}</p>
                  {product.benefits && (
                    <>
                      <div className="my-5 flex items-center gap-3" aria-hidden="true">
                        <span className="label-rule-dashed flex-1" />
                        <LeafSprig className="h-6 w-6 text-brand-sage" />
                        <span className="label-rule-dashed flex-1" />
                      </div>
                      <p className="label-caption">Product information</p>
                      <p className="mt-1.5">{product.benefits}</p>
                    </>
                  )}
                </>
              )}
              {openSection === 'ingredients' && (
                <>
                  <h3 className="font-serif text-2xl font-medium text-brand-moss">Ingredients</h3>
                  <p className="mt-2">{product.ingredients || 'Please refer to the package label for the complete ingredient list.'}</p>
                  <p className="hand-note mt-4 text-lg">One herb. Nothing hidden.</p>
                </>
              )}
              {openSection === 'usage' && (
                <>
                  <h3 className="font-serif text-2xl font-medium text-brand-moss">How to use</h3>
                  <p className="mt-2">{product.usage || 'Follow the directions printed on the package.'}</p>
                  <div className="alert-letter mt-5">
                    <PackageCheck className="mt-0.5 flex-shrink-0 text-brand-terracotta" size={21} aria-hidden="true" />
                    <p>Check the package label and stop use if irritation occurs. Product information is not medical advice.</p>
                  </div>
                </>
              )}
              {openSection === 'reviews' && <ProductReviews productId={product.id} />}
            </div>

            {!hasRitualText && openSection !== 'reviews' && (
              <div className="mt-6 border-t border-dashed border-brand-earth/25 pt-6">
                <p className="hand-note text-center text-xl">One herb. Nothing hidden.</p>
                <JourneyThread
                  className="mx-auto mt-5 max-w-lg"
                  current={1}
                  steps={[
                    { label: 'Ground at our factory', sub: 'in Vijayawada' },
                    { label: 'Packed by hand', sub: 'at the apothecary' },
                    { label: 'Your door', sub: 'ready for the ritual' },
                  ]}
                />
              </div>
            )}
          </div>
        </section>

        <SimilarProducts productId={product.id} categoryId={product.categoryId} />
        <RecentlyViewed currentProductId={product.id} />

        {/* Story strip — the herb's journey home */}
        <section aria-label="From our factory to your door" className="surface-card mt-8 rounded-3xl px-5 py-7 text-center sm:px-10">
          <p className="eyebrow">Since 2003 · Raw herbs from our factory</p>
          <h2 className="mx-auto mt-3 max-w-xl font-serif text-3xl font-medium leading-tight text-brand-moss">
            From our factory floor to your family's shelf
          </h2>
          <JourneyThread
            className="mx-auto mt-7 max-w-2xl"
            current={2}
            steps={[
              { label: 'Ground at our factory', sub: 'our own powders, made by us' },
              { label: 'Packed by hand', sub: 'wholesale roots, retail warmth' },
              { label: 'Your door', sub: 'for every age in the family' },
            ]}
          />
          <p className="hand-note mx-auto mt-7 max-w-md text-lg leading-relaxed">
            The source behind the brands — raw products, powders and oils from Vijayawada, delivered across India. Thank you for keeping Ayurveda part of daily life.
          </p>
          <p className="label-caption mt-4">AH Anjaneya Herbals · Mfg. Lic. No. A-1511/Ayur</p>
        </section>
      </div>

      {/* Sticky mobile buy bar — z above the Ask-AI pill (z-50) */}
      <div aria-hidden={!showStickyBar} className={`fixed inset-x-0 bottom-0 z-[60] border-t border-brand-sage/30 bg-brand-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl transition-transform duration-300 lg:hidden ${showStickyBar ? 'translate-y-0' : 'pointer-events-none translate-y-full'}`}>
        <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4">
          <div className="min-w-0 shrink-0">
            <p className="font-serif text-xl font-semibold leading-none text-brand-moss">₹{price.toLocaleString('en-IN')}</p>
            <p className="mt-1 max-w-[6.5rem] truncate text-[11px] text-brand-earth/60">
              {packSize ? `${packSize} · ` : ''}{stock > 0 ? 'In stock' : 'Out of stock'}
            </p>
          </div>
          <button onClick={() => addItem(false)} disabled={adding || stock === 0} tabIndex={showStickyBar ? 0 : -1} className="btn-primary min-h-11 flex-1 px-3 text-sm sm:text-base">
            <ShoppingBag size={17} aria-hidden="true" /> {adding ? 'Adding…' : stock === 0 ? 'Out of stock' : 'Add to cart'}
          </button>
          <button onClick={() => addItem(true)} disabled={adding || stock === 0} tabIndex={showStickyBar ? 0 : -1} className="btn-outline min-h-11 shrink-0 px-4 text-sm sm:text-base">
            Buy now
          </button>
        </div>
      </div>
      <Footer />
    </main>
  );
}
