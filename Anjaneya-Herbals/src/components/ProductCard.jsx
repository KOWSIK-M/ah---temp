import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../hooks/useWishlist';
import toast from 'react-hot-toast';

const fallbackImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='560'%3E%3Crect width='100%25' height='100%25' fill='%23EAE0C8'/%3E%3Cpath d='M245 145c68 28 82 99 15 151-49-51-56-105-15-151Zm-8 157c-30-53-76-69-126-44 22 61 69 78 126 44Z' fill='%237E9B7A'/%3E%3Ctext x='50%25' y='72%25' text-anchor='middle' font-family='Georgia' font-size='24' fill='%2317382B'%3EAnjaneya Herbals%3C/text%3E%3C/svg%3E";

export default function ProductCard({ product, priority = false, showLike = false }) {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { likedIds, toggle } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [liking, setLiking] = useState(false);
  const liked = likedIds.has(String(product.id));

  const handleLike = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (liking) return;
    if (!isAuthenticated) {
      toast('Login to save favourites', { id: 'wishlist-login', icon: '🤍' });
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    setLiking(true);
    try {
      const nowLiked = await toggle(product.id);
      toast.success(nowLiked ? 'Saved to favourites' : 'Removed from favourites', { id: `wishlist-${product.id}` });
    } catch (error) {
      toast.error(error.message || 'Could not update favourites', { id: `wishlist-${product.id}` });
    } finally {
      setLiking(false);
    }
  };
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const oldPrice = Number(product.oldPrice || 0);
  const price = Number(product.price || 0);
  const discount = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const reviews = product.reviews || product.reviewCount || 0;
  const category = product.category || product.categoryName || 'Herbal Care';

  const handleAdd = async (event) => {
    event.preventDefault();
    if (adding || product.stock === 0) return;
    setAdding(true);
    try {
      await addToCart(product.id, 1, {
        name: product.name,
        price,
        imageUrl: product.image || product.imageUrl,
        maxStock: product.stock,
      });
      setAdded(true);
      toast.success('Added to cart', { id: `cart-${product.id}` });
      setTimeout(() => setAdded(false), 1800);
    } catch (error) {
      toast.error(error.message || 'Could not add this item', { id: `cart-${product.id}` });
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group surface-card flex h-full min-w-0 flex-col overflow-hidden rounded-[1.35rem] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_54px_-22px_rgba(23,56,43,0.38)] sm:rounded-[1.6rem]">
      <div className="relative">
      <Link
        to={`/product/${product.id}`}
        aria-label={`${product.name}, ₹${price.toLocaleString('en-IN')}`}
        className="packet-stage relative block aspect-[6/7] overflow-hidden sm:aspect-[4/5]"
      >
        <img
          src={product.image || product.imageUrl || fallbackImage}
          alt={`${product.name} packet`}
          width="480"
          height="560"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className="h-full w-full object-cover object-[50%_38%] transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackImage; }}
        />
        <div className="absolute left-2 top-2 z-10 flex flex-col items-start gap-1.5 sm:left-3 sm:top-3">
          {discount > 0 && <span className="rounded-full bg-brand-terracotta px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-white shadow-md sm:text-xs">{discount}% OFF</span>}
          {product.featured && <span className="rounded-full bg-brand-moss/92 px-2.5 py-1 text-[10px] font-bold tracking-wide text-brand-cream">Bestseller</span>}
        </div>
        {product.stock === 0 && (
          <span className="absolute inset-x-3 bottom-3 z-10 rounded-full bg-white/95 py-2 text-center text-xs font-bold text-red-700 shadow">Out of stock</span>
        )}
      </Link>
      {showLike && (
        <button
          type="button"
          onClick={handleLike}
          aria-label={liked ? `Remove ${product.name} from favourites` : `Save ${product.name} to favourites`}
          aria-pressed={liked}
          className={`absolute right-2 top-2 z-20 grid h-11 w-11 place-items-center rounded-full shadow-md backdrop-blur transition-all duration-200 active:scale-90 sm:right-3 sm:top-3 ${liked ? 'bg-brand-terracotta text-white' : 'bg-brand-cream/92 text-brand-moss hover:bg-brand-cream hover:text-brand-terracotta'}`}
        >
          <Heart size={20} className={liked ? 'fill-current scale-110 transition-transform' : 'transition-transform'} aria-hidden="true" />
        </button>
      )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="mb-1 truncate text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-terracotta sm:text-[11px]">
          {category}
        </p>
        <Link to={`/product/${product.id}`} className="min-w-0">
          <h3 className="line-clamp-2 min-h-[2.45rem] font-serif text-[15px] font-semibold leading-snug text-brand-moss transition-colors group-hover:text-brand-terracotta sm:min-h-[2.7rem] sm:text-lg">
            {product.name}
          </h3>
        </Link>

        {reviews > 0 && (
          <div className="mt-1.5 flex items-center gap-1.5 text-xs">
            <span className="inline-flex items-center gap-1 rounded-md bg-brand-moss px-1.5 py-0.5 font-bold text-brand-cream">
              {Number(product.rating || 0).toFixed(1)} <Star size={11} className="fill-current" aria-hidden="true" />
            </span>
            <span className="truncate text-brand-earth/55">{reviews} review{reviews === 1 ? '' : 's'}</span>
          </div>
        )}

        <div className="mt-auto pt-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[17px] font-extrabold tracking-tight text-brand-moss sm:text-xl">₹{price.toLocaleString('en-IN')}</span>
            {oldPrice > price && <span className="text-xs text-brand-earth/45 line-through">₹{oldPrice.toLocaleString('en-IN')}</span>}
            {(product.weight || product.unit) && (
              <span className="ml-auto rounded-full bg-brand-sand px-2 py-0.5 text-[10px] font-bold text-brand-earth/70">
                {product.weight} {product.unit}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={adding || product.stock === 0}
            aria-label={product.stock === 0 ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
            className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-moss px-3 text-[13px] font-bold text-brand-cream transition-all duration-300 hover:bg-brand-terracotta active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            {added ? <Check size={16} aria-hidden="true" /> : <ShoppingCart size={16} aria-hidden="true" />}
            <span>{added ? 'Added ✓' : adding ? 'Adding…' : product.stock === 0 ? 'Unavailable' : 'Add to cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
