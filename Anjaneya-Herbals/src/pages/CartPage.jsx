import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Check, Heart, Loader2, Minus, Plus,
  Tag as TagIcon, Trash2, Truck as TruckIcon, X,
  AlertCircle, CheckCircle,
} from 'lucide-react';
import Toast from '../components/Toast';
import { LeafSprig, JourneyThread, PacketLabelHead } from '../components/Apothecary';
import { useCart } from '../contexts/CartContext';
import { couponApi } from '../services/api';

const SUGGESTED_COUPONS = [
  { code: 'WELCOME10', label: '10% off your order' },
  { code: 'HERBAL20', label: '20% off above ₹500' },
];

const BROWSE_CATEGORIES = [
  { slug: 'health-wellness', label: 'Health & Wellness' },
  { slug: 'hair-care', label: 'Hair Care' },
  { slug: 'face-care', label: 'Face Care' },
  { slug: 'body-care', label: 'Body Care' },
  { slug: 'spices', label: 'Spices' },
  { slug: 'dry-fruits', label: 'Dry Fruits' },
];

const CartPage = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const { cartItems, loading: cartLoading, updateQuantity, removeFromCart, clearCart, getCartTotal, refreshCart } = useCart();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [deliveryOption, setDeliveryOption] = useState('standard');
  const [savingForLater, setSavingForLater] = useState([]);
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    refreshCart();
  }, []);

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    setUpdating(itemId);
    try {
      await updateQuantity(itemId, newQuantity);
      showToastMessage('Quantity updated');
    } catch (error) {
      showToastMessage('Failed to update quantity');
    } finally {
      setUpdating(null);
    }
  };

  const handleRemoveItem = async (itemId) => {
    setUpdating(itemId);
    try {
      await removeFromCart(itemId);
      showToastMessage('Item removed from cart');
    } catch (error) {
      showToastMessage('Failed to remove item');
    } finally {
      setUpdating(null);
    }
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      try {
        await clearCart();
        showToastMessage('Cart cleared');
      } catch (error) {
        showToastMessage('Failed to clear cart');
      }
    }
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    const subtotal = calculateSubtotal();
    setCouponLoading(true);
    try {
      const result = await couponApi.validate(couponCode.trim(), subtotal);
      if (result.valid) {
        setAppliedCoupon({
          code: result.couponCode,
          discountAmount: result.discountAmount,  // actual ₹ off
          discountType: result.discountType,
          discountValue: result.discountValue,
        });
        showToastMessage(`🎉 Coupon applied! You save ₹${Number(result.discountAmount).toFixed(2)}`);
        setCouponCode('');
        setShowCouponInput(false);
      } else {
        showToastMessage(`❌ ${result.message || 'Invalid coupon code'}`);
      }
    } catch (err) {
      showToastMessage('❌ Could not validate coupon. Please try again.');
    } finally {
      setCouponLoading(false);
    }
  };

  const showToastMessage = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => {
      const price = item.productPrice || item.price || 0;
      return sum + (price * item.quantity);
    }, 0);
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    // Use the server-computed discount amount directly
    return Number(appliedCoupon.discountAmount) || 0;
  };

  const getDeliveryCharge = () => {
    const subtotal = calculateSubtotal();
    if (subtotal > 999) return 0;
    return deliveryOption === 'express' ? 99 : 49;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount();
    const delivery = getDeliveryCharge();
    return subtotal - discount + delivery;
  };

  const saveForLater = (item) => {
    setSavingForLater([...savingForLater, item]);
    handleRemoveItem(item.id || item.productId);
    showToastMessage('💝 Item saved for later');
  };

  const moveToCart = (item, index) => {
    const updatedSaved = [...savingForLater];
    updatedSaved.splice(index, 1);
    setSavingForLater(updatedSaved);
    showToastMessage('📦 Moved to cart');
  };

  const proceedToCheckout = () => {
    if (cartItems.length === 0) {
      showToastMessage('Your cart is empty');
      return;
    }
    navigate('/checkout', {
      state: {
        cartItems,
        subtotal: calculateSubtotal(),
        discount: calculateDiscount(),
        appliedCoupon: appliedCoupon,
        couponCode: appliedCoupon?.code || null,
        deliveryCharge: getDeliveryCharge(),
        total: calculateTotal()
      }
    });
  };

  const EmptyCart = () => (
    <main className="botanical-section flex min-h-screen items-center justify-center px-4 pb-28 pt-24">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="letter-paper w-full max-w-md rounded-[6px] px-6 py-10 text-center sm:px-10"
      >
        <LeafSprig className="mx-auto h-20 w-20 text-brand-moss" strokeWidth={1.2} />
        <p className="eyebrow mt-5">A letter from the apothecary</p>
        <h1 className="mt-3 font-serif text-3xl font-medium leading-tight text-brand-moss sm:text-4xl">
          The mortar is empty — for now.
        </h1>
        <p className="hand-note mx-auto mt-4 max-w-xs text-lg leading-relaxed">
          Nothing gathered yet. The shelf holds 72 single-herb powders, ground at our own factory in Vijayawada since 2003 — for every age in the family.
        </p>
        <button onClick={() => navigate('/products')} className="btn-primary mt-7 w-full">
          Browse the shelf <ArrowRight size={17} aria-hidden="true" />
        </button>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {BROWSE_CATEGORIES.slice(0, 3).map(({ slug, label }) => (
            <Link key={slug} to={`/category/${slug}`} className="chip">{label}</Link>
          ))}
        </div>
        <p className="label-caption mt-8">Mfg. Lic. No. A-1511/Ayur · Vijayawada</p>
      </motion.div>
    </main>
  );

  if (cartItems.length === 0 && savingForLater.length === 0) {
    return <EmptyCart />;
  }

  const itemCount = cartItems.length;

  return (
    <>
      <main className="botanical-section min-h-screen pb-36 pt-20 sm:pt-24 lg:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Editorial header */}
          <header className="mx-auto max-w-3xl text-center">
            <div className="flex items-center justify-between">
              <button
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="grid h-11 w-11 place-items-center rounded-full border border-brand-sage/40 bg-white/70 text-brand-moss transition-colors hover:border-brand-moss"
              >
                <ArrowLeft size={19} aria-hidden="true" />
              </button>
              <p className="eyebrow">Anjaneya Herbals · Vijayawada · Since 2003</p>
              <span className="h-11 w-11" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.05] text-brand-moss sm:text-5xl">
              Your basket
            </h1>
            <p className="hand-note mt-3 text-lg sm:text-xl">
              gathered from the apothecary shelf — wholesale roots, retail warmth
            </p>
            <p className="label-caption mt-4">
              {itemCount} item{itemCount !== 1 ? 's' : ''} · ₹{calculateTotal().toLocaleString('en-IN')} in all
            </p>
            <JourneyThread
              className="mx-auto mt-7 max-w-md"
              current={1}
              steps={[
                { label: 'Your basket', sub: 'gathered here' },
                { label: 'Checkout', sub: 'confirm the details' },
                { label: 'Your door', sub: 'ground at our factory, packed by hand' },
              ]}
            />
          </header>

          <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
            {/* Line items */}
            <section aria-label="Basket items" className="min-w-0 lg:col-start-1 lg:row-start-1">
              <div className="mb-4 flex items-end justify-between gap-3">
                <h2 className="font-serif text-2xl font-medium text-brand-moss">In the basket</h2>
                {itemCount > 0 && (
                  <button
                    onClick={handleClearCart}
                    className="min-h-11 shrink-0 px-2 text-sm font-bold text-brand-terracotta underline-offset-4 hover:underline"
                  >
                    Clear basket
                  </button>
                )}
              </div>

              {itemCount === 0 && (
                <div className="letter-paper rounded-[6px] px-6 py-8 text-center">
                  <LeafSprig className="mx-auto h-12 w-12 text-brand-moss" />
                  <p className="hand-note mt-3 text-lg">The basket is empty — your saved packets wait below.</p>
                </div>
              )}

              <div className="space-y-4">
                <AnimatePresence initial={false}>
                  {cartItems.map((item) => {
                    const itemId = item.id || item.productId;
                    const productId = item.productId;
                    const productName = item.productName || item.name || 'Product';
                    const productImage = item.productImageUrl || item.imageUrl || 'https://via.placeholder.com/100x100?text=No+Image';
                    const productPrice = item.productPrice || item.price || 0;
                    const maxStock = item.maxStock || 50;
                    const caption = [
                      item.categoryName,
                      item.weight ? `${item.weight}${item.unit ? ` ${item.unit}` : ''}` : null,
                    ].filter(Boolean).join(' · ');

                    return (
                      <motion.article
                        key={itemId}
                        layout={!reduceMotion}
                        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -28, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="surface-card overflow-hidden rounded-3xl"
                      >
                        <div className="flex gap-4 p-4 sm:gap-6 sm:p-5">
                          <Link
                            to={`/product/${productId}`}
                            className="packet-stage block h-28 w-24 shrink-0 overflow-hidden rounded-2xl sm:h-36 sm:w-32"
                            aria-label={`View ${productName}`}
                          >
                            <img src={productImage} alt={productName} className="h-full w-full object-cover" />
                          </Link>

                          <div className="min-w-0 flex-1">
                            {caption && <p className="label-caption">{caption}</p>}
                            <Link
                              to={`/product/${productId}`}
                              className="mt-1 block font-serif text-xl font-medium leading-snug text-brand-moss line-clamp-2 hover:text-brand-terracotta sm:text-2xl"
                            >
                              {productName}
                            </Link>
                            <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
                              <span className="font-serif text-lg font-semibold text-brand-moss">
                                ₹{productPrice.toLocaleString('en-IN')}
                              </span>
                              {item.originalPrice && item.originalPrice > productPrice && (
                                <span className="text-sm text-brand-earth/50 line-through">
                                  ₹{item.originalPrice.toLocaleString('en-IN')}
                                </span>
                              )}
                              <span className="label-caption">each</span>
                            </p>
                            <p className="mt-2">
                              {maxStock - item.quantity > 10 ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-brand-sand/80 px-2.5 py-1 text-xs font-bold text-brand-moss">
                                  <CheckCircle size={11} aria-hidden="true" /> In stock
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#FBEEE3] px-2.5 py-1 text-xs font-bold text-brand-terracotta">
                                  <AlertCircle size={11} aria-hidden="true" /> Only {maxStock - item.quantity} left
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-dashed border-brand-earth/20 px-4 py-3 sm:px-5">
                          <div className="flex items-center overflow-hidden rounded-full border border-brand-sage/50 bg-white" aria-label={`Quantity for ${productName}`}>
                            <button
                              onClick={() => handleUpdateQuantity(itemId, item.quantity - 1)}
                              disabled={updating === itemId || item.quantity <= 1}
                              aria-label="Decrease quantity"
                              className="grid h-11 w-11 place-items-center text-brand-moss transition-colors hover:bg-brand-sand/70 disabled:opacity-35"
                            >
                              <Minus size={16} aria-hidden="true" />
                            </button>
                            <span className="w-9 text-center font-bold tabular-nums" aria-live="polite">
                              {updating === itemId
                                ? <Loader2 size={15} className="mx-auto animate-spin" aria-hidden="true" />
                                : item.quantity}
                            </span>
                            <button
                              onClick={() => handleUpdateQuantity(itemId, item.quantity + 1)}
                              disabled={updating === itemId || item.quantity >= maxStock}
                              aria-label="Increase quantity"
                              className="grid h-11 w-11 place-items-center text-brand-moss transition-colors hover:bg-brand-sand/70 disabled:opacity-35"
                            >
                              <Plus size={16} aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            onClick={() => saveForLater(item)}
                            className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-bold text-brand-earth/65 transition-colors hover:text-brand-moss"
                          >
                            <Heart size={16} aria-hidden="true" /> Save for later
                          </button>
                          <button
                            onClick={() => handleRemoveItem(itemId)}
                            disabled={updating === itemId}
                            className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-bold text-brand-earth/65 transition-colors hover:text-brand-terracotta disabled:opacity-50"
                          >
                            <Trash2 size={16} aria-hidden="true" /> Remove
                          </button>

                          <p className="ml-auto text-right">
                            <span className="label-caption block">{item.quantity} × ₹{productPrice.toLocaleString('en-IN')}</span>
                            <span className="font-serif text-xl font-semibold text-brand-moss">
                              ₹{(productPrice * item.quantity).toLocaleString('en-IN')}
                            </span>
                          </p>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            </section>

            {/* Coupon + packet-label summary */}
            <aside className="min-w-0 space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-24">
              <section aria-label="Coupon" className="surface-card rounded-3xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 font-serif text-xl font-medium text-brand-moss">
                    <TagIcon size={18} className="text-brand-terracotta" aria-hidden="true" /> A little kindness
                  </h2>
                  {appliedCoupon ? (
                    <button onClick={() => setAppliedCoupon(null)} className="min-h-11 px-2 text-sm font-bold text-brand-terracotta">
                      Remove
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowCouponInput(!showCouponInput)}
                      className="min-h-11 px-2 text-sm font-bold text-brand-moss underline-offset-4 hover:underline"
                    >
                      {showCouponInput ? 'Cancel' : 'Apply coupon'}
                    </button>
                  )}
                </div>

                {appliedCoupon ? (
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-brand-moss/40 bg-brand-sand/60 px-4 py-3">
                    <div>
                      <p className="font-bold text-brand-moss">{appliedCoupon.code} applied</p>
                      <p className="text-sm text-brand-earth/70">
                        You save ₹{calculateDiscount().toLocaleString('en-IN')}
                      </p>
                    </div>
                    <span className="stamp stamp-moss">Saved</span>
                  </div>
                ) : showCouponInput ? (
                  <div className="mt-3 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      {SUGGESTED_COUPONS.map((coupon) => (
                        <button
                          key={coupon.code}
                          type="button"
                          onClick={() => setCouponCode(coupon.code)}
                          className="min-h-11 rounded-xl border border-dashed border-brand-moss/40 bg-brand-sand/60 p-2.5 text-left transition-colors hover:border-brand-moss"
                        >
                          <span className="block text-xs font-extrabold tracking-wider text-brand-moss">{coupon.code}</span>
                          <span className="mt-0.5 block text-[11px] text-brand-earth/65">{coupon.label}</span>
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter coupon code"
                        aria-label="Coupon code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        onKeyDown={(e) => e.key === 'Enter' && applyCoupon()}
                        className="input-field min-w-0 flex-1 uppercase"
                      />
                      <button
                        onClick={applyCoupon}
                        disabled={couponLoading || !couponCode.trim()}
                        className="btn-primary shrink-0 px-5"
                      >
                        {couponLoading && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
                        Apply
                      </button>
                    </div>
                    <p className="text-xs text-brand-earth/60">Enter a valid coupon code to get a discount.</p>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowCouponInput(true)}
                    className="mt-3 min-h-11 w-full rounded-2xl border-2 border-dashed border-brand-sage/50 px-4 py-3 text-sm font-bold text-brand-earth/65 transition-colors hover:border-brand-moss hover:text-brand-moss"
                  >
                    + Add a coupon code
                  </button>
                )}
              </section>

              <section aria-label="Order summary" className="label-receipt px-5 pb-6 pt-7 sm:px-6">
                <PacketLabelHead title="Order summary" />
                <div className="label-rule mt-4" />
                <dl className="mt-4 space-y-3 text-[15px]">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-brand-earth/70">Subtotal</dt>
                    <dd className="font-bold tabular-nums">₹{calculateSubtotal().toLocaleString('en-IN')}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-brand-earth/70">Delivery</dt>
                    <dd className={`font-bold tabular-nums ${getDeliveryCharge() === 0 ? 'text-brand-moss' : ''}`}>
                      {getDeliveryCharge() === 0 ? 'FREE' : `₹${getDeliveryCharge().toLocaleString('en-IN')}`}
                    </dd>
                  </div>
                  {appliedCoupon && (
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-brand-earth/70">Discount · {appliedCoupon.code}</dt>
                      <dd className="font-bold tabular-nums text-brand-moss">
                        −₹{calculateDiscount().toLocaleString('en-IN')}
                      </dd>
                    </div>
                  )}
                </dl>
                <div className="label-rule-dashed mt-4 pt-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-serif text-lg text-brand-moss">Total amount</span>
                    <span className="font-serif text-3xl font-semibold text-brand-moss">
                      ₹{calculateTotal().toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="label-caption mt-1 text-right">Inclusive of all taxes</p>
                </div>

                <p className="hand-note mt-5 text-[15px] leading-relaxed">
                  Shipping is confirmed at checkout, once we know where the parcel is headed.
                </p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="stamp stamp-terracotta stamp-in">Factory-made · Since 2003</span>
                  <LeafSprig className="h-8 w-8 shrink-0 text-brand-sage" />
                </div>

                <button onClick={proceedToCheckout} className="btn-primary mt-6 w-full text-base">
                  Proceed to checkout <ArrowRight size={18} aria-hidden="true" />
                </button>
                <Link
                  to="/products"
                  className="mt-2 flex min-h-11 items-center justify-center text-sm font-bold text-brand-moss underline-offset-4 hover:underline"
                >
                  Continue shopping
                </Link>
              </section>
            </aside>

            {/* Delivery, saved, keep browsing */}
            <div className="min-w-0 space-y-6 lg:col-start-1 lg:row-start-2">
              <section aria-label="Delivery options" className="surface-card rounded-3xl p-5">
                <h2 className="flex items-center gap-2 font-serif text-xl font-medium text-brand-moss">
                  <TruckIcon size={19} className="text-brand-terracotta" aria-hidden="true" /> How it travels
                </h2>
                <p className="hand-note mt-1 text-[15px]">from our factory in Vijayawada to your door</p>
                <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Delivery option">
                  {[
                    {
                      value: 'standard',
                      title: 'Standard delivery',
                      sub: 'The usual way home',
                      price: calculateSubtotal() > 999 ? 'FREE' : '₹49',
                    },
                    {
                      value: 'express',
                      title: 'Express delivery',
                      sub: 'Sent on its way sooner',
                      price: '₹99',
                    },
                  ].map((option) => {
                    const active = deliveryOption === option.value;
                    return (
                      <label key={option.value} className={`option-bar cursor-pointer ${active ? 'option-bar-active' : ''}`}>
                        <input
                          type="radio"
                          name="delivery"
                          checked={active}
                          onChange={() => setDeliveryOption(option.value)}
                          className="sr-only"
                        />
                        <span className="option-radio" aria-hidden="true">
                          {active && <Check size={14} strokeWidth={3} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-serif text-lg font-medium leading-tight text-brand-moss">{option.title}</span>
                          <span className="mt-0.5 block text-xs text-brand-earth/60">{option.sub}</span>
                        </span>
                        <span className={`font-serif text-lg font-semibold ${option.price === 'FREE' ? 'text-brand-moss' : 'text-brand-earth'}`}>
                          {option.price}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>

              {savingForLater.length > 0 && (
                <section aria-label="Saved for later" className="surface-card rounded-3xl p-5">
                  <h2 className="font-serif text-xl font-medium text-brand-moss">Saved for later</h2>
                  <p className="hand-note mt-1 text-[15px]">kept on the side shelf, for another day</p>
                  <div className="mt-4 space-y-3">
                    {savingForLater.map((item, index) => (
                      <div key={index} className="flex items-center gap-3 rounded-2xl bg-brand-sand/50 p-3">
                        <span className="packet-stage block h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                          <img
                            src={item.productImageUrl || item.imageUrl}
                            alt={item.productName || item.name}
                            className="h-full w-full object-cover"
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-serif text-base font-medium text-brand-moss">
                            {item.productName || item.name}
                          </p>
                          <p className="text-sm text-brand-earth/65">₹{(item.productPrice || item.price)?.toLocaleString('en-IN')}</p>
                        </div>
                        <button onClick={() => moveToCart(item, index)} className="btn-outline shrink-0 px-4 py-2 text-xs">
                          Move to basket
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section aria-label="Continue shopping" className="surface-card rounded-3xl p-5">
                <h2 className="font-serif text-xl font-medium text-brand-moss">Back to the shelf</h2>
                <p className="hand-note mt-1 text-[15px]">six shelves, seventy-two powders — Ayurveda for daily life</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {BROWSE_CATEGORIES.map(({ slug, label }) => (
                    <button key={slug} onClick={() => navigate(`/category/${slug}`)} className="chip">
                      {label}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      {/* Sticky mobile checkout bar — z above the Ask-AI pill (z-50) */}
      <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-brand-sage/30 bg-brand-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-4 px-4 py-3">
          <div className="min-w-0 shrink-0">
            <p className="font-serif text-2xl font-semibold leading-none text-brand-moss">
              ₹{calculateTotal().toLocaleString('en-IN')}
            </p>
            <p className="label-caption mt-1.5">
              {itemCount} item{itemCount !== 1 ? 's' : ''} · incl. taxes
            </p>
          </div>
          <button onClick={proceedToCheckout} className="btn-primary min-h-12 flex-1 text-base">
            Checkout <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showToast && (
          <Toast message={toastMessage} onClose={() => setShowToast(false)} />
        )}
      </AnimatePresence>
    </>
  );
};

export default CartPage;
