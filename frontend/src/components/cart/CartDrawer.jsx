import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Tag, ShieldCheck, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../common/Button';
import Input from '../common/Input';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const CartDrawer = () => {
  const {
    cartItems,
    cartCount,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    mrpTotal,
    regularDiscount,
    memberDiscount,
    isMember,
    appliedCoupon,
    couponDiscount,
    couponApplying,
    applyCoupon,
    removeCoupon,
    total,
    isCartOpen,
    setIsCartOpen
  } = useCart();

  const { user } = useAuth();
  const [couponCode, setCouponCode] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Checkout address state
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '+91 93112 91653',
    street: 'B-42, Defence Colony',
    city: user?.city || 'New Delhi',
    pincode: '110024'
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');

  if (!isCartOpen) return null;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim() || couponApplying) return;
    const ok = await applyCoupon(couponCode);
    if (ok) setCouponCode('');
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!address.fullName || !address.street || !address.pincode) {
      toast.error('Please complete all delivery address fields');
      return;
    }

    setSubmitting(true);
    try {
      const itemsPayload = cartItems.map((item) => {
        const rawId = item.product._id || '';
        const cleanProductId = rawId.endsWith('-generic') ? rawId.replace('-generic', '') : rawId;
        return {
          product: cleanProductId,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          image: item.product.image,
          isGeneric: Boolean(item.product.isGeneric || rawId.endsWith('-generic'))
        };
      });

      // Only the coupon CODE is sent — server recomputes discount from DB
      const res = await api.post('/orders', {
        items: itemsPayload,
        address,
        paymentMethod,
        ...(appliedCoupon?.code ? { couponCode: appliedCoupon.code } : {})
      });

      if (res.data.success) {
        const charged = res.data.data?.totals?.total;
        const saved = res.data.data?.totals?.couponDiscount || 0;
        toast.success(
          saved > 0
            ? `Order placed! Coupon saved ₹${saved}. Charged ₹${charged}.`
            : 'Order placed successfully! Delivery tracking initiated.'
        );
        clearCart();
        setIsCheckingOut(false);
        setIsCartOpen(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="fixed inset-0"
        onClick={() => {
          setIsCartOpen(false);
          setIsCheckingOut(false);
        }}
      />

      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-slide-left">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-teal-600" />
            <h3 className="font-bold text-slate-800 text-base">
              {isCheckingOut ? 'Delivery & Payment' : `Your Cart (${cartCount})`}
            </h3>
          </div>
          <button
            onClick={() => {
              setIsCartOpen(false);
              setIsCheckingOut(false);
            }}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
                <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
              </div>
              <h4 className="text-base font-bold text-slate-800">Your cart is empty</h4>
              <p className="text-xs text-slate-500 mt-1 mb-6 max-w-xs">
                Explore our pharmacy, health supplements, and Ayurvedic products to find what you need.
              </p>
              <Button variant="primary" size="sm" onClick={() => setIsCartOpen(false)}>
                Start Shopping
              </Button>
            </div>
          ) : !isCheckingOut ? (
            /* Items List & Summary */
            <div className="space-y-4">
              <div className="divide-y divide-slate-100">
                {cartItems.map(({ product, quantity }) => (
                  <div key={product._id} className="py-3.5 flex gap-3 items-center">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-100 shrink-0 bg-slate-50"
                    />
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-semibold text-slate-800 truncate">{product.name}</h5>
                      <span className="text-[10px] text-slate-400 block mb-1">{product.brand}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-teal-700">₹{product.price}</span>
                        {product.mrp > product.price && (
                          <span className="text-[11px] text-slate-400 line-through">₹{product.mrp}</span>
                        )}
                      </div>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                      <button
                        onClick={() => updateQuantity(product._id, quantity - 1)}
                        className="p-1.5 hover:bg-slate-200 text-slate-600 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-slate-800">{quantity}</span>
                      <button
                        onClick={() => updateQuantity(product._id, quantity + 1)}
                        className="p-1.5 hover:bg-slate-200 text-slate-600 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(product._id)}
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Coupon Form */}
              <div className="pt-2 border-t border-slate-100">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-teal-50 border border-teal-200">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-teal-600" />
                      <div>
                        <span className="text-xs font-bold text-teal-800">{appliedCoupon.code}</span>
                        <span className="text-[10px] text-teal-600 block">Saved ₹{couponDiscount}</span>
                      </div>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-xs font-semibold text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <Input
                      placeholder="Enter promo coupon (e.g. NIROG18)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      containerClassName="flex-1"
                      className="py-1.5 text-xs"
                      disabled={couponApplying}
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      disabled={couponApplying || !couponCode.trim()}
                    >
                      {couponApplying ? 'Checking…' : 'Apply'}
                    </Button>
                  </form>
                )}
              </div>

              {/* Quick coupons — codes only; rates come from POST /coupons/apply */}
              {!appliedCoupon && (
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  <span className="text-slate-400 py-0.5">Popular:</span>
                  <button
                    type="button"
                    disabled={couponApplying}
                    onClick={() => applyCoupon('NIROG18')}
                    className="bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 px-2 py-0.5 rounded-lg border border-slate-200 disabled:opacity-50"
                  >
                    NIROG18
                  </button>
                  <button
                    type="button"
                    disabled={couponApplying}
                    onClick={() => applyCoupon('HEALTHCARE50')}
                    className="bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 px-2 py-0.5 rounded-lg border border-slate-200 disabled:opacity-50"
                  >
                    HEALTHCARE50
                  </button>
                </div>
              )}

              {/* Price Breakdown Bill */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/60 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Total MRP</span>
                  <span className="line-through">₹{mrpTotal}</span>
                </div>
                <div className="flex justify-between text-teal-700 font-medium">
                  <span>Retail Discount</span>
                  <span>- ₹{regularDiscount}</span>
                </div>

                {isMember && memberDiscount > 0 && (
                  <div className="flex justify-between text-amber-700 font-semibold bg-amber-50/80 p-1.5 rounded-lg border border-amber-200/60">
                    <span>Pro Member 5% Extra Savings</span>
                    <span>- ₹{memberDiscount}</span>
                  </div>
                )}

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-teal-700 font-semibold">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>- ₹{couponDiscount}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charges</span>
                  <span className="text-emerald-600 font-bold">FREE</span>
                </div>

                <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-bold text-slate-900">
                  <span>To Pay</span>
                  <span className="text-base text-teal-700">₹{total}</span>
                </div>
              </div>

              {/* Trust Badge */}
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-teal-50/50 border border-teal-100 text-teal-800 text-[11px]">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                <span>100% Genuine Medicines • Sealed Pack • Direct from Licensed Pharmacies</span>
              </div>
            </div>
          ) : (
            /* Checkout Form */
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  Delivery Address
                </h4>
                <div className="space-y-3">
                  <Input
                    label="Full Name"
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    required
                  />
                  <Input
                    label="Phone Number"
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    required
                  />
                  <Input
                    label="Street / Flat / Colony"
                    value={address.street}
                    onChange={(e) => setAddress({ ...address, street: e.target.value })}
                    required
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      label="City"
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      required
                    />
                    <Input
                      label="Pincode"
                      value={address.pincode}
                      onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  Payment Method
                </h4>
                <div className="space-y-2">
                  <label
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === 'COD'
                        ? 'border-teal-500 bg-teal-50/50 font-semibold text-teal-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                        className="text-teal-600 focus:ring-teal-500"
                      />
                      <span className="text-xs">Cash on Delivery (COD)</span>
                    </div>
                    <span className="text-[10px] text-teal-700 bg-teal-100 px-2 py-0.5 rounded-full">
                      Pay at doorstep
                    </span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === 'Online Mock'
                        ? 'border-teal-500 bg-teal-50/50 font-semibold text-teal-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'Online Mock'}
                        onChange={() => setPaymentMethod('Online Mock')}
                        className="text-teal-600 focus:ring-teal-500"
                      />
                      <span className="text-xs">UPI / Card / NetBanking (Mock Instant)</span>
                    </div>
                    <span className="text-[10px] text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Instant Confirmation
                    </span>
                  </label>
                </div>
              </div>

              <div className="p-3 bg-teal-50 rounded-xl border border-teal-200 text-xs flex justify-between font-bold text-slate-900">
                <span>Final Payable Amount:</span>
                <span className="text-teal-700 text-sm">₹{total}</span>
              </div>
            </form>
          )}
        </div>

        {/* Footer Actions */}
        {cartItems.length > 0 && (
          <div className="p-4 border-t border-slate-100 bg-white flex gap-2">
            {isCheckingOut ? (
              <>
                <Button
                  variant="secondary"
                  className="w-1/3"
                  onClick={() => setIsCheckingOut(false)}
                  disabled={submitting}
                >
                  Back
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  form="checkout-form"
                  className="w-2/3"
                  loading={submitting}
                >
                  Confirm Order (₹{total})
                </Button>
              </>
            ) : (
              <Button
                variant="primary"
                className="w-full"
                onClick={() => setIsCheckingOut(true)}
                icon={ArrowRight}
                iconPosition="right"
              >
                Proceed to Checkout • ₹{total}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
