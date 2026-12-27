import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Trash2, Plus, Minus, ChevronRight,
  Package, Shield, Truck, ArrowLeft, CreditCard,
  Tag, X, AlertCircle, CheckCircle, Loader2,
  Heart, IndianRupee, Truck as TruckIcon, Clock,
  ShieldCheck, RefreshCw, Percent, Lock, ArrowRight,
  ShoppingCart, Home, Tag as TagIcon, ArrowUp
} from 'lucide-react';
import Toast from '../components/Toast';
import { useCart } from '../contexts/CartContext';
import { couponApi } from '../services/api';

const SUGGESTED_COUPONS = [
  { code: 'WELCOME10', label: '10% off your order' },
  { code: 'HERBAL20', label: '20% off above ₹500' },
];

const CartPage = () => {
  const navigate = useNavigate();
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
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full text-center px-4"
      >
        <div className="w-24 h-24 mx-auto bg-gradient-to-br from-green-50 to-yellow-50 rounded-full flex items-center justify-center mb-4">
          <ShoppingBag size={48} className="text-brand-moss" />
        </div>
        <h2 className="text-2xl font-bold text-brand-moss mb-2">Your cart is empty</h2>
        <p className="text-brand-earth/75 mb-6">
          Looks like you haven't added any items to your cart yet
        </p>
        <div className="space-y-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/')}
            className="w-full py-3 bg-brand-moss hover:bg-brand-terracotta transition-colors text-white font-medium rounded-xl shadow-md"
          >
            <Home size={20} className="inline mr-2 -mt-1" />
            Continue Shopping
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/category/best-sellers')}
            className="w-full py-3 border border-brand-moss text-brand-moss font-medium rounded-xl hover:bg-brand-sand/70"
          >
            View Best Sellers
          </motion.button>
        </div>
      </motion.div>
    </div>
  );

  if (cartItems.length === 0 && savingForLater.length === 0) {
    return <EmptyCart />;
  }

  return (
    <>
      <div className="min-h-screen bg-brand-sand/50 pt-4 pb-24">
        {/* Mobile Header */}
        <div className="bg-white shadow-sm px-4 py-3 mb-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 rounded-lg hover:bg-brand-sand/70"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-bold text-brand-moss">Shopping Cart</h1>
            <div className="w-10"></div>
          </div>
          <p className="text-sm text-brand-earth/75 text-center mt-1">
            {cartItems.length} item{cartItems.length !== 1 ? 's' : ''} • 
            <span className="font-medium text-brand-moss ml-2">
              ₹{calculateTotal().toLocaleString()}
            </span>
          </p>
        </div>

        {/* Main Content */}
        <div className="px-4">
          {/* Cart Items */}
          <div className="space-y-3 mb-6">
            {cartItems.map((item, index) => {
              const itemId = item.id || item.productId;
              const productId = item.productId;
              const productName = item.productName || item.name || 'Product';
              const productImage = item.productImageUrl || item.imageUrl || 'https://via.placeholder.com/100x100?text=No+Image';
              const productPrice = item.productPrice || item.price || 0;
              const maxStock = item.maxStock || 50;

              return (
                <div key={itemId} className="bg-white rounded-xl shadow-sm p-3">
                  <div className="flex gap-3">
                    {/* Product Image */}
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-brand-sand/70 flex-shrink-0">
                      <img
                        src={productImage}
                        alt={productName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1">
                      <Link
                        to={`/product/${productId}`}
                        className="font-medium text-brand-moss line-clamp-2 text-sm"
                      >
                        {productName}
                      </Link>
                      
                      <div className="mt-1">
                        <span className="text-base font-bold text-brand-moss">
                          ₹{productPrice.toLocaleString()}
                        </span>
                        {item.originalPrice && item.originalPrice > productPrice && (
                          <span className="text-xs text-brand-earth/60 line-through ml-2">
                            ₹{item.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>

                      {/* Stock Status */}
                      <div className="mt-2">
                        {maxStock - item.quantity > 10 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-brand-sand text-brand-moss text-xs rounded-full">
                            <CheckCircle size={10} />
                            In Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                            <AlertCircle size={10} />
                            Only {maxStock - item.quantity} left
                          </span>
                        )}
                      </div>

                      {/* Quantity Controls */}
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center border border-brand-sage/40 rounded-lg overflow-hidden">
                          <button
                            onClick={() => handleUpdateQuantity(itemId, item.quantity - 1)}
                            disabled={updating === itemId || item.quantity <= 1}
                            className="px-3 py-1 bg-brand-sand/50 text-brand-earth disabled:opacity-50"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="px-3 py-1 min-w-[30px] text-center font-medium">
                            {updating === itemId ? (
                              <Loader2 size={14} className="animate-spin mx-auto" />
                            ) : (
                              item.quantity
                            )}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(itemId, item.quantity + 1)}
                            disabled={updating === itemId || item.quantity >= maxStock}
                            className="px-3 py-1 bg-brand-sand/50 text-brand-earth disabled:opacity-50"
                          >
                            <Plus size={16} />
                          </button>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => saveForLater(item)}
                            className="p-1.5 text-brand-earth/60 hover:text-brand-moss hover:bg-brand-sand/70 rounded-lg"
                          >
                            <Heart size={16} />
                          </button>
                          <button
                            onClick={() => handleRemoveItem(itemId)}
                            disabled={updating === itemId}
                            className="p-1.5 text-brand-earth/60 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Item Total */}
                      <div className="mt-3 pt-3 border-t border-brand-sage/20 text-right">
                        <span className="text-sm font-bold text-brand-moss">
                          ₹{(productPrice * item.quantity).toLocaleString()}
                        </span>
                        <span className="text-xs text-brand-earth/75 ml-2">
                          ({item.quantity} × ₹{productPrice})
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Delivery Options */}
          <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
            <h3 className="font-bold text-brand-moss mb-3 flex items-center gap-2">
              <TruckIcon size={18} className="text-brand-moss" />
              Delivery Options
            </h3>
            <div className="space-y-2">
              <label className="flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:border-green-300">
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryOption === 'standard'}
                    onChange={() => setDeliveryOption('standard')}
                    className="w-4 h-4 text-brand-moss"
                  />
                  <div>
                    <p className="font-medium text-brand-moss text-sm">Standard Delivery</p>
                    <p className="text-xs text-brand-earth/75">Tomorrow, 10 AM - 8 PM</p>
                  </div>
                </div>
                <span className={`text-sm font-medium ${calculateSubtotal() > 999 ? 'text-brand-moss' : ''}`}>
                  {calculateSubtotal() > 999 ? 'FREE' : '₹49'}
                </span>
              </label>

              <label className="flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:border-blue-300">
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryOption === 'express'}
                    onChange={() => setDeliveryOption('express')}
                    className="w-4 h-4 text-brand-moss"
                  />
                  <div>
                    <p className="font-medium text-brand-moss text-sm">Express Delivery</p>
                    <p className="text-xs text-brand-earth/75">Within 2 hours</p>
                  </div>
                </div>
                <span className="text-sm font-bold">₹99</span>
              </label>
            </div>
          </div>

          {/* Coupon Section */}
          <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-brand-moss flex items-center gap-2">
                <TagIcon size={18} className="text-brand-moss" />
                Apply Coupon
              </h3>
              {appliedCoupon ? (
                <button
                  onClick={() => setAppliedCoupon(null)}
                  className="text-xs text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              ) : (
                <button
                  onClick={() => setShowCouponInput(!showCouponInput)}
                  className="text-xs text-brand-moss hover:text-brand-moss"
                >
                  {showCouponInput ? 'Cancel' : 'Apply'}
                </button>
              )}
            </div>

            {appliedCoupon ? (
              <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-brand-moss text-sm">{appliedCoupon.code} applied</p>
                    <p className="text-xs text-brand-moss">
                      You save ₹{calculateDiscount().toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            ) : showCouponInput ? (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {SUGGESTED_COUPONS.map((coupon) => (
                    <button key={coupon.code} type="button" onClick={() => setCouponCode(coupon.code)} className="rounded-lg border border-dashed border-green-300 bg-brand-sand/70 p-2 text-left">
                      <span className="block text-xs font-bold text-green-800">{coupon.code}</span>
                      <span className="block text-[10px] text-brand-moss">{coupon.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && applyCoupon()}
                    className="flex-1 px-3 py-2 border border-brand-sage/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-sage/50 text-sm uppercase"
                  />
                  <button
                    onClick={applyCoupon}
                    disabled={couponLoading || !couponCode.trim()}
                    className="px-3 py-2 bg-brand-moss text-white rounded-lg hover:bg-brand-terracotta text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    {couponLoading ? <Loader2 size={14} className="animate-spin" /> : null}
                    Apply
                  </button>
                </div>
                <p className="text-xs text-brand-earth/75">
                  Enter a valid coupon code to get a discount
                </p>
              </div>
            ) : (
              <button
                onClick={() => setShowCouponInput(true)}
                className="w-full py-2.5 border-2 border-dashed border-brand-sage/40 text-brand-earth/75 rounded-lg hover:border-brand-moss hover:text-brand-moss text-sm"
              >
                + Add coupon code
              </button>
            )}
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
            <h3 className="font-bold text-brand-moss mb-4">Order Summary</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-brand-earth/75">Subtotal</span>
                <span className="font-medium">₹{calculateSubtotal().toLocaleString()}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-brand-earth/75">Delivery</span>
                <span className={`font-medium ${getDeliveryCharge() === 0 ? 'text-brand-moss' : ''}`}>
                  {getDeliveryCharge() === 0 ? 'FREE' : `₹${getDeliveryCharge()}`}
                </span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between">
                  <span className="text-brand-earth/75">Discount</span>
                  <span className="font-medium text-brand-moss">
                    -₹{calculateDiscount().toLocaleString()}
                  </span>
                </div>
              )}

              <div className="border-t pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total Amount</span>
                  <span className="text-brand-moss">₹{calculateTotal().toLocaleString()}</span>
                </div>
                <p className="text-xs text-brand-earth/75 mt-1">Inclusive of all taxes</p>
              </div>
            </div>
          </div>

          {/* Saved for Later */}
          {savingForLater.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
              <h3 className="font-bold text-brand-moss mb-3">Saved for Later</h3>
              <div className="space-y-3">
                {savingForLater.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 p-2 bg-brand-sand/50 rounded-lg">
                    <img
                      src={item.productImageUrl || item.imageUrl}
                      alt={item.productName || item.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-brand-moss text-sm line-clamp-1">
                        {item.productName || item.name}
                      </p>
                      <p className="text-xs text-brand-earth/75">₹{item.productPrice || item.price}</p>
                    </div>
                    <button
                      onClick={() => moveToCart(item, index)}
                      className="px-3 py-1.5 bg-brand-moss text-white rounded-lg hover:bg-brand-terracotta text-xs font-medium"
                    >
                      Move to Cart
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Continue Shopping */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-bold text-brand-moss mb-3">Continue Shopping</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => navigate('/category/herbal-supplements')}
                className="py-2 border border-brand-sage/40 text-brand-earth rounded-lg hover:border-brand-moss hover:text-brand-moss hover:bg-brand-sand/70 text-sm"
              >
                Herbal Supplements
              </button>
              <button
                onClick={() => navigate('/category/dry-fruits')}
                className="py-2 border border-brand-sage/40 text-brand-earth rounded-lg hover:border-brand-moss hover:text-brand-moss hover:bg-brand-sand/70 text-sm"
              >
                Dry Fruits
              </button>
              <button
                onClick={() => navigate('/category/ayurvedic')}
                className="py-2 border border-brand-sage/40 text-brand-earth rounded-lg hover:border-brand-moss hover:text-brand-moss hover:bg-brand-sand/70 text-sm"
              >
                Ayurvedic
              </button>
              <button
                onClick={() => navigate('/category/spices')}
                className="py-2 border border-brand-sage/40 text-brand-earth rounded-lg hover:border-brand-moss hover:text-brand-moss hover:bg-brand-sand/70 text-sm"
              >
                Premium Spices
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Checkout Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-2xl z-40">
          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-brand-moss">
                    ₹{calculateTotal().toLocaleString()}
                  </span>
                  {calculateSubtotal() <= 999 && (
                    <span className="text-xs text-brand-earth/60">
                      + ₹{getDeliveryCharge()} delivery
                    </span>
                  )}
                </div>
                <p className="text-xs text-brand-moss">
                  {cartItems.length} item{cartItems.length !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={proceedToCheckout}
                className="px-6 py-3 bg-brand-moss hover:bg-brand-terracotta transition-colors text-white font-bold rounded-xl shadow-lg text-sm"
              >
                Checkout
              </button>
            </div>
            
            {/* Trust Badges */}
            <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-brand-sage/20">
              <div className="flex items-center gap-1 text-xs text-brand-earth/75">
                <ShieldCheck size={12} className="text-brand-moss" />
                <span>Secure</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-brand-earth/75">
                <Clock size={12} className="text-brand-moss" />
                <span>30-day Return</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-brand-earth/75">
                <Truck size={12} className="text-purple-600" />
                <span>Free Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Back to Top Button */}
        {window.scrollY > 300 && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-20 right-4 w-12 h-12 bg-brand-moss text-white rounded-full shadow-lg flex items-center justify-center z-30"
          >
            <ArrowUp size={20} />
          </button>
        )}
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:block min-h-screen bg-brand-cream grain pt-20">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Cart Items */}
            <div className="lg:col-span-2 space-y-6">
              {/* Cart Items */}
              <div className="bg-white rounded-2xl shadow-sm border border-brand-sage/30">
                <div className="p-6 border-b border-brand-sage/30 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-brand-moss rounded-lg flex items-center justify-center">
                        <ShoppingBag size={20} className="text-white" />
                      </div>
                      <div>
                        <h2 className="font-bold text-brand-moss">Your Cart Items</h2>
                        <p className="text-sm text-brand-earth/60">Manage your products</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 px-4 py-2 text-brand-earth/75 hover:text-brand-moss hover:bg-brand-sand/70 rounded-lg"
                      >
                        <ArrowLeft size={18} />
                        Continue Shopping
                      </button>
                      {cartItems.length > 0 && (
                        <button
                          onClick={handleClearCart}
                          className="px-4 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
                        >
                          Clear Cart
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-brand-sage/20">
                  {cartItems.map((item) => (
                    <div key={item.id} className="p-6">
                      <div className="flex gap-6">
                        <div className="w-32 h-32 rounded-xl overflow-hidden bg-brand-sand/70 flex-shrink-0">
                          <img
                            src={item.productImageUrl || item.imageUrl}
                            alt={item.productName || item.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <Link
                                to={`/product/${item.productId}`}
                                className="text-xl font-semibold text-brand-moss hover:text-brand-moss"
                              >
                                {item.productName || item.name}
                              </Link>
                              <div className="mt-2">
                                <span className="text-2xl font-bold text-brand-moss">
                                  ₹{(item.productPrice || item.price).toLocaleString()}
                                </span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-4">
                              <div className="flex items-center border-2 border-brand-sage/30 rounded-xl overflow-hidden">
                                <button
                                  onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                  disabled={updating === item.id || item.quantity <= 1}
                                  className="px-4 py-2 bg-brand-sand/50 hover:bg-brand-sand/70 text-brand-earth disabled:opacity-50"
                                >
                                  <Minus size={18} />
                                </button>
                                <span className="px-4 py-2 min-w-[50px] text-center font-medium">
                                  {updating === item.id ? (
                                    <Loader2 size={16} className="animate-spin mx-auto" />
                                  ) : (
                                    item.quantity
                                  )}
                                </span>
                                <button
                                  onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                  disabled={updating === item.id || item.quantity >= (item.maxStock || 50)}
                                  className="px-4 py-2 bg-brand-sand/50 hover:bg-brand-sand/70 text-brand-earth disabled:opacity-50"
                                >
                                  <Plus size={18} />
                                </button>
                              </div>

                              <div className="flex gap-2">
                                <button
                                  onClick={() => saveForLater(item)}
                                  className="p-2 text-brand-earth/60 hover:text-brand-moss hover:bg-brand-sand/70 rounded-lg"
                                >
                                  <Heart size={18} />
                                </button>
                                <button
                                  onClick={() => handleRemoveItem(item.id)}
                                  className="p-2 text-brand-earth/60 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-6 pt-6 border-t border-brand-sage/20 flex justify-between items-center">
                            <div className="text-sm text-brand-earth/75">
                              {item.quantity} × ₹{item.productPrice || item.price} = 
                              <span className="font-bold text-brand-moss ml-2">
                                ₹{(item.productPrice * item.quantity).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                <div className="surface-card rounded-2xl p-5">
                  <div className="mb-3 flex items-center gap-2 font-bold text-brand-moss"><TagIcon size={18} className="text-brand-moss" /> Apply coupon</div>
                  {!appliedCoupon ? (
                    <>
                      <div className="mb-3 grid grid-cols-2 gap-2">
                        {SUGGESTED_COUPONS.map((coupon) => (
                          <button key={coupon.code} type="button" onClick={() => setCouponCode(coupon.code)} className="rounded-xl border border-dashed border-green-300 bg-brand-sand/70 p-2 text-left">
                            <span className="block text-xs font-bold text-green-800">{coupon.code}</span>
                            <span className="block text-[10px] text-brand-moss">{coupon.label}</span>
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input value={couponCode} onChange={(event) => setCouponCode(event.target.value.toUpperCase())} onKeyDown={(event) => event.key === 'Enter' && applyCoupon()} placeholder="Coupon code" className="min-w-0 flex-1 rounded-xl border border-brand-sage/40 px-3 py-2 text-sm uppercase focus:border-brand-moss focus:outline-none" />
                        <button onClick={applyCoupon} disabled={!couponCode.trim() || couponLoading} className="rounded-xl bg-brand-moss px-4 text-sm font-semibold text-white disabled:opacity-50">Apply</button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between rounded-xl bg-brand-sand/70 p-3 text-sm text-green-800"><span><strong>{appliedCoupon.code}</strong> applied</span><button onClick={() => setAppliedCoupon(null)} className="text-red-600">Remove</button></div>
                  )}
                </div>
                {/* Order Summary Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-brand-sage/30 p-6">
                  <h3 className="font-bold text-brand-moss mb-6 text-lg">Order Summary</h3>
                  
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between">
                      <span className="text-brand-earth/75">Subtotal</span>
                      <span className="font-medium">₹{calculateSubtotal().toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-brand-earth/75">Delivery</span>
                      <span className={`font-medium ${getDeliveryCharge() === 0 ? 'text-brand-moss' : ''}`}>
                        {getDeliveryCharge() === 0 ? 'FREE' : `₹${getDeliveryCharge()}`}
                      </span>
                    </div>

                    {appliedCoupon && (
                      <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-brand-moss">{appliedCoupon.code} applied</p>
                            <p className="text-sm text-brand-moss">
                              You save ₹{calculateDiscount().toLocaleString('en-IN')}
                            </p>
                          </div>
                          <button
                            onClick={() => setAppliedCoupon(null)}
                            className="text-brand-earth/45 hover:text-brand-earth/75"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="border-t pt-4 mb-6">
                    <div className="flex justify-between text-xl font-bold">
                      <span>Total Amount</span>
                      <span className="text-brand-moss">₹{calculateTotal().toLocaleString()}</span>
                    </div>
                  </div>

                  <button
                    onClick={proceedToCheckout}
                    className="w-full py-4 bg-brand-moss hover:bg-brand-terracotta transition-colors text-white font-bold rounded-xl shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
                  >
                    <Lock size={20} />
                    Proceed to Checkout
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <Toast message={toastMessage} onClose={() => setShowToast(false)} />
        )}
      </AnimatePresence>
    </>
  );
};

export default CartPage;
