import React, { useState, useEffect } from 'react';
import { Tag, Copy, Check, Percent, Sparkles } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const OffersPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState('');
  const { applyCoupon, setIsCartOpen } = useCart();

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await api.get('/coupons');
        if (res.data.success) {
          setCoupons(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load coupons:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCoupons();
  }, []);

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Coupon code ${code} copied!`);
    setTimeout(() => setCopiedCode(''), 3000);
  };

  const handleApply = async (coupon) => {
    // Pass code only — CartContext validates against POST /api/coupons/apply
    const ok = await applyCoupon(coupon.code);
    if (ok) setIsCartOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Tag className="w-6 h-6 text-accent-orange" />
          Exclusive Offers & Coupons
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Save extra on genuine medicines, lab health checkups & Ayurvedic products
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {coupons.map((coupon) => (
          <Card key={coupon._id} className="p-5 flex flex-col justify-between border-dashed border-2 border-teal-300 bg-gradient-to-r from-teal-50/40 via-white to-orange-50/40">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-extrabold text-teal-800">
                  {coupon.discountPercent}% OFF
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-white px-2 py-0.5 rounded-full border border-slate-200">
                  Active
                </span>
              </div>

              <p className="text-xs font-semibold text-slate-700">
                {coupon.description}
              </p>

              <div className="text-[11px] text-slate-500 space-y-0.5">
                <p>• Minimum order: <strong>₹{coupon.minOrderValue}</strong></p>
                <p>• Maximum savings: <strong>₹{coupon.maxDiscount || 500}</strong></p>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-200/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-300 font-mono font-bold text-xs text-slate-800">
                <span>{coupon.code}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(coupon.code)}
                  className="text-slate-400 hover:text-teal-700 transition-colors"
                  title="Copy code"
                >
                  {copiedCode === coupon.code ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => handleApply(coupon)}
              >
                Apply Coupon
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default OffersPage;
