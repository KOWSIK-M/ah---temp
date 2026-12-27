import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard, Wallet, Smartphone, MapPin, Check, AlertCircle, Package,
  ArrowLeft, Home, Trash2, Loader2, Plus, X, ChevronDown, ChevronUp,
  ShieldCheck, ArrowRight, Leaf,
} from "lucide-react";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { ordersApi, addressApi, paymentApi } from "../services/api";
import Toast from "../components/Toast";
import { LeafSprig, JourneyThread, PacketLabelHead, FallingLeaves } from "../components/Apothecary";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload  = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

const CheckoutPage = () => {
  const [step, setStep] = useState(1);
  const { cartItems, refreshCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [addresses, setAddresses] = useState([]);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);
  const [showOrderSummary, setShowOrderSummary] = useState(false);
  const [inlineError, setInlineError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const items = cartItems || [];
  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState('');
  const [pendingOrderId, setPendingOrderId] = useState(null);
  const couponCode = location.state?.couponCode || null;
  useEffect(() => {
    let active = true;
    setQuote(null);
    if (!items.length || pendingOrderId || orderComplete) return;
    ordersApi.quote({ couponCode, paymentMethod: paymentMethod === 'cod' ? 'COD' : 'RAZORPAY' })
      .then(data => { if (active) { setQuote(data); setQuoteError(''); } })
      .catch(error => { if (active) setQuoteError(error.message); });
    return () => { active = false; };
  }, [cartItems, couponCode, paymentMethod, pendingOrderId, orderComplete]);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    addressType: "home",
  });
  const [addressErrors, setAddressErrors] = useState({});

  const updateAddressField = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
    setAddressErrors((current) => ({ ...current, [field]: undefined }));
  };

  const addressInputClass = (field) =>
    `input-field ${addressErrors[field] ? 'field-invalid' : ''}`;

  const AddressError = ({ field }) => addressErrors[field]
    ? <p className="field-error" role="alert">{addressErrors[field]}</p>
    : null;

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
      }));
    }
    loadSavedAddresses();
  }, [user]);

  const loadSavedAddresses = async () => {
    try {
      const saved = await addressApi.getAll();
      setAddresses(saved);
      if (saved.length > 0) {
        const defaultAddr = saved.find((addr) => addr.isDefault) || saved[0];
        setSelectedAddress(defaultAddr);
      }
    } catch (error) {
      console.error("Failed to load addresses:", error);
    }
  };

  const showToastMessage = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const calculateSubtotal = () => Number(quote?.subtotal ?? items.reduce((sum, item) => sum + Number(item.productPrice ?? item.price ?? 0) * item.quantity, 0));
  const calculateTotal = () => Number(quote?.totalAmount ?? 0);

  const validateAddressForm = () => {
    const labels = { firstName: 'First name', lastName: 'Last name', email: 'Email', phone: 'Phone', address: 'Address', city: 'City', state: 'State', pincode: 'Pincode' };
    const nextErrors = {};
    Object.entries(labels).forEach(([field, label]) => {
      if (!formData[field]?.trim()) nextErrors[field] = `${label} is required`;
    });
    if (formData.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) nextErrors.email = 'Enter a valid email address';
    if (formData.phone?.trim() && !/^\d{10}$/.test(formData.phone)) nextErrors.phone = 'Enter a valid 10-digit phone number';
    if (formData.pincode?.trim() && !/^\d{6}$/.test(formData.pincode)) nextErrors.pincode = 'Enter a valid 6-digit pincode';
    setAddressErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAddressSubmit = async () => {
    if (!validateAddressForm()) return;

    setLoading(true);
    try {
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        addressLine1: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        addressType: formData.addressType,
        isDefault: addresses.length === 0,
      };

      const newAddress = await addressApi.create(payload);
      setAddresses([...addresses, newAddress]);
      setSelectedAddress(newAddress);
      setIsAddingNewAddress(false);
      showToastMessage("✅ Address saved successfully");
      setStep(2);
    } catch (error) {
      console.error(error);
      showToastMessage("Failed to save address");
    } finally {
      setLoading(false);
    }
  };

  const deleteAddress = async (addressId) => {
    if (!window.confirm("Delete this address?")) return;
    try {
      await addressApi.delete(addressId);
      const updated = addresses.filter((addr) => addr.id !== addressId);
      setAddresses(updated);
      if (selectedAddress?.id === addressId) {
        setSelectedAddress(updated[0] || null);
      }
      showToastMessage("🗑️ Address deleted");
    } catch (error) {
      showToastMessage("Failed to delete address");
    }
  };

  const paymentError = (message) => {
    setInlineError(message);
    showToastMessage(message);
  };

  const handlePayment = async () => {
    setInlineError("");
    if (!selectedAddress) {
      paymentError("Please select a shipping address");
      return;
    }

    if (!quote && !pendingOrderId) {
      paymentError(quoteError || 'Please wait for the server to confirm your total.');
      return;
    }
    // ── Cash on Delivery ────────────────────────────────────────────
    if (paymentMethod === "cod") {
      setLoading(true);
      try {
        const couponCode = location.state?.couponCode || null;
        const orderData = await ordersApi.create({
          shippingAddressId: selectedAddress.id,
          paymentMethod: "cod",
          expectedTotal: quote?.totalAmount,
          ...(couponCode ? { couponCode } : {}),
        });
        await refreshCart();
        setOrderDetails(orderData);
        setOrderComplete(true);
        setStep(3);
      } catch (error) {
        paymentError(error.message || "Order failed. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }

    // ── Razorpay (card / upi) ───────────────────────────────────────
    setLoading(true);
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      paymentError("Payment gateway unavailable. Please try again.");
      setLoading(false);
      return;
    }

    try {
      const rzpOrderData = await paymentApi.createRazorpayOrder(pendingOrderId ? { orderId: pendingOrderId } : {
        shippingAddressId: selectedAddress.id, couponCode: location.state?.couponCode || null, expectedTotal: quote?.totalAmount,
      });
      setPendingOrderId(rzpOrderData.orderId);
      // Keep submission disabled while the payment window is open.

      const couponCode = location.state?.couponCode || null;

      const options = {
        key:         rzpOrderData.keyId,
        amount:      rzpOrderData.amount,
        currency:    rzpOrderData.currency,
        name:        "Anjaneya Herbals",
        description: "Ayurvedic Products Order",
        order_id:    rzpOrderData.razorpayOrderId,
        prefill: {
          name:    `${selectedAddress.firstName ?? ""} ${selectedAddress.lastName ?? ""}`.trim(),
          email:   user?.email ?? "",
          contact: selectedAddress.phone ?? "",
        },
        theme:   { color: "#10b981" },
        modal: { ondismiss: async () => {
          await refreshCart();
          navigate('/orders');
        } },

        handler: async (response) => {
          setLoading(true);
          try {
            const orderData = await paymentApi.verifyRazorpayPayment({
              razorpayOrderId:  response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              shippingAddressId: selectedAddress.id,
              ...(couponCode ? { couponCode } : {}),
            });
            await refreshCart();
            setOrderDetails(orderData);
            setOrderComplete(true);
            setStep(3);
          } catch (err) {
            paymentError(err.message || "Payment verification failed. Contact support.");
          } finally {
            setLoading(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        paymentError("Payment failed: " + (resp.error?.description ?? "Unknown error"));
      });
      rzp.open();
    } catch (error) {
      paymentError(error.message || "Failed to initialise payment");
      setLoading(false);
    }
  };

  if (items.length === 0 && !orderComplete) {
    return (
      <div className="grain flex min-h-screen items-center justify-center bg-brand-cream px-4 pb-16 pt-[76px] sm:pt-24">
        <div className="letter-paper w-full max-w-md rounded-3xl px-6 py-10 text-center sm:px-10">
          <LeafSprig className="mx-auto h-12 w-12 text-brand-moss" />
          <p className="eyebrow mt-5">A letter from the apothecary</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-brand-moss">
            Your basket is still empty
          </h2>
          <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-brand-earth/75">
            Namaste. Add a powder or two first — single-herb powders, most
            between ₹50 and ₹160, ground at our own factory in Vijayawada.
          </p>
          <button onClick={() => navigate("/")} className="btn-primary mt-7 w-full sm:w-auto">
            <Package size={18} aria-hidden="true" /> Continue shopping
          </button>
          <p className="hand-note mt-6 text-base">— the Anjaneya Herbals family, since 2003</p>
        </div>
      </div>
    );
  }

  const paymentMethods = [
    {
      id: "upi",
      name: "UPI / QR — pay now",
      icon: <Smartphone size={22} aria-hidden="true" />,
      description: "Pay now via Razorpay — UPI, QR, cards & netbanking. GPay, PhonePe, Paytm & more.",
      badge: "Instant",
    },
    {
      id: "card",
      name: "Credit / Debit Card — pay now",
      icon: <CreditCard size={22} aria-hidden="true" />,
      description: "Pay now via Razorpay. Visa, Mastercard, RuPay.",
      badge: null,
    },
    {
      id: "cod",
      name: "Cash on Delivery",
      icon: <Wallet size={22} aria-hidden="true" />,
      description: "Pay in cash when it reaches your door — nothing to pay online.",
      badge: null,
    },
  ];

  const addressTypes = [
    { id: "home", label: "Home", icon: <Home size={18} aria-hidden="true" /> },
    { id: "work", label: "Work", icon: <Home size={18} aria-hidden="true" /> },
    { id: "other", label: "Other", icon: <MapPin size={18} aria-hidden="true" /> },
  ];

  const journeySteps = [
    { label: "Your door", sub: "where it travels" },
    { label: "Your offering", sub: "how you pay" },
    { label: "With blessings", sub: "confirmed" },
  ];

  const stepTitles = {
    1: "Where shall we send it?",
    2: "How would you like to pay?",
    3: "With blessings, it's yours",
  };

  const gatewayTrouble = /razorpay|gateway|key|unavailable/i.test(inlineError);

  const errorAlert = (inlineError || quoteError) && step !== 3 ? (
    <div className="alert-letter" role="alert">
      <AlertCircle size={22} className="mt-0.5 shrink-0 text-brand-terracotta" aria-hidden="true" />
      <div className="min-w-0 text-base">
        <p className="font-serif text-lg font-semibold text-brand-moss">
          A small hiccup — nothing is lost
        </p>
        <p className="mt-1 break-words">{inlineError || quoteError}</p>
        {gatewayTrouble && paymentMethod !== "cod" && (
          <>
            <p className="mt-2">
              Cash on Delivery works right now — choose it below and we'll
              get your order ready for you.
            </p>
            <button
              type="button"
              onClick={() => { setPaymentMethod("cod"); setInlineError(""); }}
              className="btn-accent mt-3"
            >
              <Wallet size={18} aria-hidden="true" /> Choose Cash on Delivery
            </button>
          </>
        )}
      </div>
    </div>
  ) : null;

  const orderSummary = (
    <div className="label-receipt px-5 pb-6 pt-8 sm:px-6">
      <PacketLabelHead />
      <p className="label-caption mt-3">Your order · packed by hand</p>
      <div className="label-rule mt-3" />

      <ul className="divide-y divide-dashed divide-brand-earth/20">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <span className="packet-stage block h-12 w-12 shrink-0 overflow-hidden rounded-lg">
              <img
                src={item.productImageUrl || item.imageUrl || "/placeholder.jpg"}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base font-semibold text-brand-moss">
                {item.productName || item.name}
              </span>
              <span className="label-caption mt-0.5 block normal-case tracking-normal">
                {item.quantity} × ₹{(item.productPrice || item.price || 0).toLocaleString()}
              </span>
            </span>
            <span className="shrink-0 text-base font-bold text-brand-earth">
              ₹{((item.productPrice || item.price || 0) * item.quantity).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>

      <div className="label-rule-dashed" />
      <dl className="space-y-2.5 pt-4 text-base text-brand-earth/85">
        <div className="flex items-baseline justify-between gap-3">
          <dt>Subtotal</dt>
          <dd className="font-semibold">₹{calculateSubtotal().toLocaleString()}</dd>
        </div>
        {quote?.discount > 0 && (
          <div className="flex items-baseline justify-between gap-3 text-brand-moss">
            <dt>Discount{couponCode ? ` (${couponCode})` : ""}</dt>
            <dd className="font-semibold">-₹{location.state.discount.toLocaleString()}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-3">
          <dt>Delivery</dt>
          <dd className="font-semibold">
            {Number(quote?.shippingCharges ?? 0) === 0 ? "FREE" : `₹${quote.shippingCharges}`}
          </dd>
        </div>
        {paymentMethod === "cod" && (
          <div className="flex items-baseline justify-between gap-3">
            <dt>Cash on Delivery charge</dt>
            <dd className="font-semibold">₹{quote?.codCharges ?? 29}</dd>
          </div>
        )}
      </dl>

      <div className="label-rule mt-4" />
      <div className="flex items-baseline justify-between gap-3 pt-4">
        <span className="label-caption">Total to pay</span>
        <span className="font-serif text-3xl font-semibold text-brand-moss">
          ₹{calculateTotal().toLocaleString()}
        </span>
      </div>
      {!quote && !quoteError && (
        <p className="mt-1 text-right text-sm text-brand-earth/60">
          Confirming your total with our counter…
        </p>
      )}
      {quoteError && (
        <p className="mt-2 text-sm font-medium leading-relaxed text-brand-terracotta" role="alert">
          We couldn't confirm the total just now: {quoteError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <span className="stamp stamp-moss">Packed by hand · Vijayawada</span>
        <span className="stamp stamp-terracotta">Since 2003</span>
      </div>
      <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-brand-earth/70">
        <ShieldCheck size={17} className="mt-0.5 shrink-0 text-brand-moss" aria-hidden="true" />
        Wholesale roots, retail warmth — ground at our own factory in
        Vijayawada, for every age in the family.
      </p>
    </div>
  );

  const fieldLabel = "label-caption mb-2 block";

  return (
    <div className="grain min-h-screen bg-brand-cream pb-32 pt-[76px] text-brand-earth sm:pt-24 lg:pb-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <header className="mx-auto max-w-3xl text-center">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-base font-bold text-brand-earth/75 transition-colors hover:text-brand-moss"
            >
              <ArrowLeft size={19} aria-hidden="true" /> Back to cart
            </button>
            <span className="stamp stamp-moss hidden sm:inline-flex">Since 2003 · Vijayawada</span>
          </div>
          <p className="eyebrow mt-4">A letter from the apothecary</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] text-brand-moss sm:text-5xl">
            {stepTitles[step]}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-brand-earth/75 sm:text-lg">
            {step === 1 && "Tell us your door, and the herbs will find their way home."}
            {step === 2 && "Pay now online, or in cash at your door — whichever is easier for you."}
            {step === 3 && "Your order is confirmed. We will pack it by hand in Vijayawada."}
          </p>
          <JourneyThread
            steps={journeySteps}
            current={step === 3 ? 4 : step}
            className="mx-auto mt-8 max-w-xl"
          />
        </header>

        <div className={`mt-10 grid items-start gap-8 ${step === 3 ? "" : "lg:grid-cols-[minmax(0,1fr)_380px]"}`}>
          {/* Summary — one block; collapsible on small screens, always open on desktop */}
          {step !== 3 && (
            <aside className="order-1 lg:order-2 lg:sticky lg:top-28">
              <button
                type="button"
                onClick={() => setShowOrderSummary(!showOrderSummary)}
                aria-expanded={showOrderSummary}
                className="surface-card flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl px-5 py-3 text-left lg:hidden"
              >
                <span>
                  <span className="label-caption block">Your order · {items.length} item{items.length === 1 ? "" : "s"}</span>
                  <span className="font-serif text-xl font-semibold text-brand-moss">
                    ₹{calculateTotal().toLocaleString()}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-base font-bold text-brand-moss">
                  {showOrderSummary ? "Hide" : "See details"}
                  {showOrderSummary ? <ChevronUp size={19} aria-hidden="true" /> : <ChevronDown size={19} aria-hidden="true" />}
                </span>
              </button>
              <div className={`${showOrderSummary ? "mt-4 block" : "hidden"} lg:mt-0 lg:block`}>
                {orderSummary}
              </div>
            </aside>
          )}

          <main className="order-2 min-w-0 lg:order-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* ── Step 1 · Address ─────────────────────────────── */}
                {step === 1 && (
                  <section aria-label="Delivery address" className="space-y-6">
                    {addresses.length > 0 && (
                      <div>
                        <h2 className="font-serif text-2xl font-semibold text-brand-moss">
                          Your saved doors
                        </h2>
                        <p className="mt-1 text-base text-brand-earth/70">
                          Tap one address to choose where this order travels.
                        </p>
                        <div className="mt-4 space-y-3" role="radiogroup" aria-label="Saved addresses">
                          {addresses.map((address) => {
                            const selected = selectedAddress?.id === address.id;
                            return (
                              <label
                                key={address.id}
                                htmlFor={`saved-address-${address.id}`}
                                className={`option-bar cursor-pointer items-start ${selected ? "option-bar-active" : ""}`}
                              >
                                <input
                                  id={`saved-address-${address.id}`}
                                  type="radio"
                                  name="savedAddress"
                                  checked={selected}
                                  onChange={() => setSelectedAddress(address)}
                                  className="sr-only"
                                />
                                <span className="option-radio mt-0.5" aria-hidden="true">
                                  {selected && <Check size={15} strokeWidth={3} />}
                                </span>
                                <span className="min-w-0 flex-1 text-base leading-relaxed">
                                  <span className="flex flex-wrap items-center gap-2">
                                    <span className="font-serif text-lg font-semibold capitalize text-brand-moss">
                                      {address.addressType}
                                    </span>
                                    {address.isDefault && (
                                      <span className="stamp stamp-terracotta">Default</span>
                                    )}
                                    {selected && <span className="stamp stamp-moss">Chosen</span>}
                                  </span>
                                  <span className="mt-1 block font-semibold text-brand-earth">
                                    {address.firstName} {address.lastName}
                                  </span>
                                  <span className="block text-brand-earth/75">{address.phone}</span>
                                  <span className="block text-brand-earth/75">
                                    {address.addressLine1 || address.address}
                                  </span>
                                  <span className="block text-brand-earth/75">
                                    {address.city}, {address.state} - {address.pincode}
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Delete ${address.addressType} address`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    deleteAddress(address.id);
                                  }}
                                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-brand-earth/45 transition-colors hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 size={19} aria-hidden="true" />
                                </button>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="letter-paper rounded-3xl px-5 py-6 sm:px-8 sm:py-8">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="label-caption">Write to us</p>
                          <h2 className="mt-1.5 font-serif text-2xl font-semibold text-brand-moss">
                            {addresses.length === 0 ? "Your delivery address" : "Add a new address"}
                          </h2>
                        </div>
                        {addresses.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setIsAddingNewAddress(!isAddingNewAddress)}
                            className="btn-outline min-h-11 px-5"
                          >
                            {isAddingNewAddress ? <X size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
                            {isAddingNewAddress ? "Cancel" : "New address"}
                          </button>
                        )}
                      </div>

                      {(isAddingNewAddress || addresses.length === 0) ? (
                        <div className="mt-6 space-y-5">
                          <div>
                            <span className={fieldLabel} id="address-type-label">Address type</span>
                            <div className="grid grid-cols-3 gap-2.5" role="group" aria-labelledby="address-type-label">
                              {addressTypes.map((type) => (
                                <button
                                  key={type.id}
                                  type="button"
                                  aria-pressed={formData.addressType === type.id}
                                  onClick={() => setFormData({ ...formData, addressType: type.id })}
                                  className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-base font-bold transition-all ${
                                    formData.addressType === type.id
                                      ? "border-brand-moss bg-brand-moss text-brand-cream"
                                      : "border-brand-sage/45 bg-white/80 text-brand-earth hover:border-brand-moss"
                                  }`}
                                >
                                  {type.icon}
                                  {type.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid gap-5 min-[420px]:grid-cols-2">
                            <div>
                              <label htmlFor="checkout-firstName" className={fieldLabel}>First name *</label>
                              <input id="checkout-firstName" type="text" autoComplete="given-name"
                                value={formData.firstName}
                                onChange={(e) => updateAddressField('firstName', e.target.value)}
                                className={`${addressInputClass('firstName')} text-base`} required />
                              <AddressError field="firstName" />
                            </div>
                            <div>
                              <label htmlFor="checkout-lastName" className={fieldLabel}>Last name *</label>
                              <input id="checkout-lastName" type="text" autoComplete="family-name"
                                value={formData.lastName}
                                onChange={(e) => updateAddressField('lastName', e.target.value)}
                                className={`${addressInputClass('lastName')} text-base`} required />
                              <AddressError field="lastName" />
                            </div>
                          </div>

                          <div className="grid gap-5 min-[420px]:grid-cols-2">
                            <div>
                              <label htmlFor="checkout-email" className={fieldLabel}>Email *</label>
                              <input id="checkout-email" type="email" autoComplete="email"
                                value={formData.email}
                                onChange={(e) => updateAddressField('email', e.target.value)}
                                className={`${addressInputClass('email')} text-base`} required />
                              <AddressError field="email" />
                            </div>
                            <div>
                              <label htmlFor="checkout-phone" className={fieldLabel}>Phone (10 digits) *</label>
                              <input id="checkout-phone" type="tel" inputMode="numeric" autoComplete="tel"
                                value={formData.phone}
                                onChange={(e) => updateAddressField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                                className={`${addressInputClass('phone')} text-base`} required />
                              <AddressError field="phone" />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="checkout-address" className={fieldLabel}>Full address *</label>
                            <textarea id="checkout-address" autoComplete="street-address"
                              value={formData.address}
                              onChange={(e) => updateAddressField('address', e.target.value)}
                              className={`${addressInputClass('address')} text-base`} rows="2" required />
                            <AddressError field="address" />
                          </div>

                          <div className="grid gap-5 min-[420px]:grid-cols-3">
                            <div>
                              <label htmlFor="checkout-city" className={fieldLabel}>City *</label>
                              <input id="checkout-city" type="text" autoComplete="address-level2"
                                value={formData.city}
                                onChange={(e) => updateAddressField('city', e.target.value)}
                                className={`${addressInputClass('city')} text-base`} required />
                              <AddressError field="city" />
                            </div>
                            <div>
                              <label htmlFor="checkout-state" className={fieldLabel}>State *</label>
                              <input id="checkout-state" type="text" autoComplete="address-level1"
                                value={formData.state}
                                onChange={(e) => updateAddressField('state', e.target.value)}
                                className={`${addressInputClass('state')} text-base`} required />
                              <AddressError field="state" />
                            </div>
                            <div>
                              <label htmlFor="checkout-pincode" className={fieldLabel}>Pincode *</label>
                              <input id="checkout-pincode" type="text" inputMode="numeric" autoComplete="postal-code"
                                value={formData.pincode}
                                onChange={(e) => updateAddressField('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                                className={`${addressInputClass('pincode')} text-base`} required />
                              <AddressError field="pincode" />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleAddressSubmit}
                            disabled={loading}
                            className="btn-primary w-full text-base"
                          >
                            {loading ? (
                              <><Loader2 size={19} className="animate-spin" aria-hidden="true" /> Saving your address…</>
                            ) : (
                              <>Save address &amp; continue <ArrowRight size={19} aria-hidden="true" /></>
                            )}
                          </button>
                        </div>
                      ) : (
                        selectedAddress && (
                          <div className="mt-5">
                            <p className="text-base leading-relaxed text-brand-earth/80">
                              We will send this order to your{" "}
                              <strong className="capitalize text-brand-moss">{selectedAddress.addressType}</strong>{" "}
                              address in {selectedAddress.city}. You can choose a
                              different saved address above, or add a new one.
                            </p>
                            <button
                              type="button"
                              onClick={() => setStep(2)}
                              className="btn-primary mt-5 hidden w-full text-base lg:inline-flex"
                            >
                              Continue to payment <ArrowRight size={19} aria-hidden="true" />
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  </section>
                )}

                {/* ── Step 2 · Payment (ONE responsive group) ──────── */}
                {step === 2 && (
                  <section aria-label="Payment method" className="space-y-5">
                    {errorAlert}

                    {selectedAddress && (
                      <p className="flex items-start gap-2.5 text-base leading-relaxed text-brand-earth/80">
                        <MapPin size={20} className="mt-0.5 shrink-0 text-brand-terracotta" aria-hidden="true" />
                        <span>
                          Travelling to{" "}
                          <strong className="text-brand-moss">
                            {selectedAddress.firstName} {selectedAddress.lastName}
                          </strong>
                          , {selectedAddress.city} - {selectedAddress.pincode}.{" "}
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="font-bold text-brand-terracotta underline decoration-dotted underline-offset-4"
                          >
                            Change address
                          </button>
                        </span>
                      </p>
                    )}

                    <fieldset>
                      <legend className="font-serif text-2xl font-semibold text-brand-moss">
                        Choose one way to pay
                      </legend>
                      <p className="mt-1 text-base text-brand-earth/70">
                        Tap a card to select it. Cash on Delivery needs no
                        online payment at all.
                      </p>
                      <div className="mt-4 space-y-3">
                        {paymentMethods.map((method) => {
                          const selected = paymentMethod === method.id;
                          return (
                            <label
                              key={method.id}
                              htmlFor={`payment-${method.id}`}
                              className={`option-bar cursor-pointer items-start sm:items-center ${selected ? "option-bar-active" : ""}`}
                            >
                              <input
                                id={`payment-${method.id}`}
                                type="radio"
                                name="paymentMethod"
                                value={method.id}
                                checked={selected}
                                onChange={() => { setPaymentMethod(method.id); setInlineError(""); }}
                                className="sr-only"
                              />
                              <span className="option-radio mt-1 sm:mt-0" aria-hidden="true">
                                {selected && <Check size={15} strokeWidth={3} />}
                              </span>
                              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${
                                selected ? "bg-brand-moss text-brand-cream" : "bg-brand-sand/80 text-brand-moss"
                              }`}>
                                {method.icon}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex flex-wrap items-center gap-2">
                                  <span className="font-serif text-lg font-semibold leading-snug text-brand-moss sm:text-xl">
                                    {method.name}
                                  </span>
                                  {method.badge && <span className="stamp stamp-terracotta">{method.badge}</span>}
                                </span>
                                <span className="mt-1 block text-base leading-relaxed text-brand-earth/75">
                                  {method.description}
                                  {method.id === "cod" && quote?.codCharges != null && (
                                    <> A Cash on Delivery charge of ₹{quote.codCharges} is included in your total.</>
                                  )}
                                </span>
                              </span>
                              {selected && (
                                <span className="stamp stamp-moss stamp-in shrink-0 self-center">Chosen</span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {paymentMethod === "cod" && (
                      <div className="alert-letter" role="note">
                        <Wallet size={22} className="mt-0.5 shrink-0 text-brand-terracotta" aria-hidden="true" />
                        <p className="text-base leading-relaxed">
                          <strong className="font-serif text-lg text-brand-moss">Cash on Delivery.</strong>{" "}
                          Please keep{" "}
                          <strong>₹{calculateTotal().toLocaleString()}</strong>{" "}
                          ready when your parcel reaches your door
                          {quote?.codCharges != null && (
                            <> — this includes the ₹{quote.codCharges} Cash on Delivery charge</>
                          )}
                          . Exact change helps our delivery partner.
                        </p>
                      </div>
                    )}

                    <div className="hidden gap-3 pt-1 lg:flex">
                      <button type="button" onClick={() => setStep(1)} className="btn-outline flex-1 text-base">
                        <ArrowLeft size={19} aria-hidden="true" /> Back to address
                      </button>
                      <button
                        type="button"
                        onClick={handlePayment}
                        disabled={loading || !selectedAddress}
                        className="btn-accent flex-[2] text-base"
                      >
                        {loading ? (
                          <><Loader2 size={19} className="animate-spin" aria-hidden="true" /> Processing…</>
                        ) : paymentMethod === "cod" ? (
                          <>Place order · pay ₹{calculateTotal().toLocaleString()} at your door</>
                        ) : (
                          <>Pay ₹{calculateTotal().toLocaleString()} now</>
                        )}
                      </button>
                    </div>
                    <p className="flex items-center gap-2 text-sm leading-relaxed text-brand-earth/65">
                      <Leaf size={16} className="shrink-0 text-brand-sage" aria-hidden="true" />
                      Single-herb powders, most ₹50–160 — Ayurveda for daily
                      life, from children to grandparents.
                    </p>
                  </section>
                )}

                {/* ── Step 3 · Thank-you letter ────────────────────── */}
                {step === 3 && orderDetails && (
                  <section aria-label="Order confirmed" className="relative mx-auto max-w-2xl">
                    <div className="letter-paper relative overflow-hidden rounded-3xl px-5 py-10 text-center sm:px-12 sm:py-14">
                      <FallingLeaves />
                      <div className="relative">
                        <LeafSprig className="mx-auto h-14 w-14 text-brand-moss" />
                        <p className="eyebrow mt-5">Order confirmed</p>
                        <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight text-brand-moss sm:text-5xl">
                          Namaste, and thank you
                        </h2>
                        <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-brand-earth/80 sm:text-lg">
                          Your order has been placed successfully. Since 2003
                          our family has supplied raw herbs, powders and oils
                          from our factory in Vijayawada — the source behind
                          many wellness brands, now delivered across India.
                          We will pack yours by hand and send it to your door.
                        </p>
                        <span className="stamp stamp-terracotta stamp-in mt-6 text-xs">
                          Packed with care
                        </span>

                        <dl className="mx-auto mt-8 grid max-w-lg gap-4 text-left min-[420px]:grid-cols-3">
                          <div className="rounded-2xl border border-brand-sage/35 bg-white/70 px-4 py-3.5">
                            <dt className="label-caption">Order ID</dt>
                            <dd className="mt-1.5 break-words font-serif text-lg font-semibold text-brand-moss">
                              {orderDetails.id}
                            </dd>
                          </div>
                          <div className="rounded-2xl border border-brand-sage/35 bg-white/70 px-4 py-3.5">
                            <dt className="label-caption">
                              {paymentMethod === "cod" ? "To pay at your door" : "Amount paid"}
                            </dt>
                            <dd className="mt-1.5 font-serif text-lg font-semibold text-brand-moss">
                              ₹{Number(orderDetails.payment?.amount || calculateTotal()).toLocaleString()}
                            </dd>
                          </div>
                          <div className="rounded-2xl border border-brand-sage/35 bg-white/70 px-4 py-3.5">
                            <dt className="label-caption">Payment method</dt>
                            <dd className="mt-1.5 font-serif text-lg font-semibold capitalize text-brand-moss">
                              {orderDetails.payment?.method || paymentMethod}
                            </dd>
                          </div>
                        </dl>

                        <p className="hand-note mx-auto mt-9 max-w-md text-lg leading-relaxed sm:text-xl">
                          “May these herbs serve your family well, every day.”
                        </p>
                        <p className="hand-note mt-2 text-base sm:text-lg">
                          — With gratitude, the Anjaneya Herbals family, Vijayawada
                        </p>

                        <div className="mx-auto mt-9 flex max-w-lg flex-col gap-3 min-[420px]:flex-row">
                          <button
                            type="button"
                            onClick={() => navigate("/")}
                            className="btn-outline flex-1 text-base"
                          >
                            Continue shopping
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/orders/${orderDetails.id}`)}
                            className="btn-primary flex-1 text-base"
                          >
                            View order details <ArrowRight size={19} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Sticky mobile pay bar — the only mobile CTA for continue/pay */}
      {(step === 1 || step === 2) && !orderComplete &&
        !(step === 1 && (isAddingNewAddress || addresses.length === 0)) && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-earth/15 bg-brand-cream/95 shadow-[0_-14px_36px_-20px_rgb(51_36_26/0.55)] backdrop-blur lg:hidden">
          <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
            <div className="min-w-0 shrink-0">
              <p className="label-caption">Total to pay</p>
              <p className="font-serif text-2xl font-semibold leading-tight text-brand-moss">
                ₹{calculateTotal().toLocaleString()}
              </p>
              <p className="text-sm text-brand-earth/65">
                {items.length} item{items.length === 1 ? "" : "s"}
                {step === 2 && paymentMethod === "cod" ? " · cash at your door" : ""}
              </p>
            </div>
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                aria-label="Back to address"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-brand-moss/35 text-brand-moss"
              >
                <ArrowLeft size={20} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={step === 1 ? () => setStep(2) : handlePayment}
              disabled={step === 1 ? !selectedAddress : loading || !selectedAddress}
              className="btn-accent min-h-14 flex-1 px-4 text-base"
            >
              {step === 1 ? (
                <>Continue to payment <ArrowRight size={19} aria-hidden="true" /></>
              ) : loading ? (
                <><Loader2 size={19} className="animate-spin" aria-hidden="true" /> Processing…</>
              ) : paymentMethod === "cod" ? (
                <>Place order · ₹{calculateTotal().toLocaleString()}</>
              ) : (
                <>Pay ₹{calculateTotal().toLocaleString()} now</>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <Toast message={toastMessage} onClose={() => setShowToast(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default CheckoutPage;
