import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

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

  const [appliedCoupon, setAppliedCoupon] = useState(null);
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

  // Calculations
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = cartItems.reduce((acc, item) => {
    return acc + (item.product.price || 0) * item.quantity;
  }, 0);

  const mrpTotal = cartItems.reduce((acc, item) => {
    const itemMrp = item.product.mrp || Math.round(item.product.price * 1.25);
    return acc + itemMrp * item.quantity;
  }, 0);

  const regularDiscount = Math.max(0, mrpTotal - subtotal);

  // Extra 5% savings for Nirog Care members
  const isMember = Boolean(user?.isMember);
  const memberDiscount = isMember ? Math.round(subtotal * 0.05) : 0;

  // Coupon discount
  let couponDiscount = 0;
  if (appliedCoupon) {
    const rawDisc = Math.round((subtotal * appliedCoupon.discountPercent) / 100);
    couponDiscount = appliedCoupon.maxDiscount ? Math.min(rawDisc, appliedCoupon.maxDiscount) : rawDisc;
  }

  const deliveryFee = 0; // FREE Delivery across all orders!
  const finalTotal = Math.max(0, subtotal - memberDiscount - couponDiscount + deliveryFee);

  const applyCoupon = (coupon) => {
    if (subtotal < (coupon.minOrderValue || 0)) {
      toast.error(`Minimum order value of ₹${coupon.minOrderValue} required for this coupon`);
      return false;
    }
    setAppliedCoupon(coupon);
    toast.success(`Coupon ${coupon.code} applied successfully!`);
    return true;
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
