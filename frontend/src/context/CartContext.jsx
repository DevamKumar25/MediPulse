import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import api from '../api/axios';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('nirog_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Server-validated coupon snapshot only (code + rates from POST /coupons/apply)
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponApplying, setCouponApplying] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('nirog_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.product._id === product._id);
      if (existing) {
        return prevItems.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevItems, { product, quantity }];
    });
    toast.success(`${product.name.slice(0, 25)}... added to cart!`);
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product._id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.product._id !== productId));
    toast('Item removed from cart', { icon: '🗑️' });
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
    localStorage.removeItem('nirog_cart');
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = cartItems.reduce((acc, item) => {
    return acc + (item.product.price || 0) * item.quantity;
  }, 0);

  const mrpTotal = cartItems.reduce((acc, item) => {
    const itemMrp = item.product.mrp || Math.round(item.product.price * 1.25);
    return acc + itemMrp * item.quantity;
  }, 0);

  const regularDiscount = Math.max(0, mrpTotal - subtotal);

  const isMember = Boolean(user?.isMember);
  const memberDiscount = isMember ? Math.round(subtotal * 0.05) : 0;

  // Preview discount from server rates — final charge is recomputed on the server at checkout
  let couponDiscount = 0;
  if (appliedCoupon && subtotal >= (appliedCoupon.minOrderValue || 0)) {
    const rawDisc = Math.round((subtotal * (appliedCoupon.discountPercent || 0)) / 100);
    couponDiscount =
      appliedCoupon.maxDiscount != null
        ? Math.min(rawDisc, appliedCoupon.maxDiscount)
        : rawDisc;
  }

  const deliveryFee = 0;
  const finalTotal = Math.max(0, subtotal - memberDiscount - couponDiscount + deliveryFee);

  /**
   * Validates the code with the backend. Accepts a string code or an object with `.code`.
   * Never trusts client-invented discountPercent.
   */
  const applyCoupon = async (codeOrCoupon) => {
    const code =
      typeof codeOrCoupon === 'string'
        ? codeOrCoupon.trim()
        : String(codeOrCoupon?.code || '').trim();

    if (!code) {
      toast.error('Please enter a coupon code');
      return false;
    }

    if (!user) {
      toast.error('Please log in to apply a coupon');
      return false;
    }

    if (cartItems.length === 0) {
      toast.error('Add items to your cart before applying a coupon');
      return false;
    }

    setCouponApplying(true);
    try {
      const res = await api.post('/coupons/apply', {
        code,
        orderAmount: subtotal
      });

      if (!res.data?.success) {
        toast.error(res.data?.message || 'Could not apply coupon');
        return false;
      }

      const data = res.data.data;
      setAppliedCoupon({
        code: data.code,
        discountPercent: data.discountPercent,
        discountAmount: data.discountAmount,
        maxDiscount: data.maxDiscount,
        minOrderValue: data.minOrderValue
      });
      toast.success(`Coupon ${data.code} applied — you save ₹${data.discountAmount}`);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code');
      return false;
    } finally {
      setCouponApplying(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    toast('Coupon removed', { icon: '🏷️' });
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        addToCart,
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
        deliveryFee,
        total: finalTotal,
        isCartOpen,
        setIsCartOpen
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
