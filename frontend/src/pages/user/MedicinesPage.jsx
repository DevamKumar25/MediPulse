import React, { useState, useEffect } from 'react';
import {
  Search,
  Upload,
  PhoneCall,
  Sparkles,
  Percent,
  ShieldCheck,
  CheckCircle,
  Truck,
  Plus,
  ArrowRight,
  TrendingDown,
  Info,
  Pill,
  Leaf,
  Activity,
  HeartPulse
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { CardSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const MedicinesPage = ({ defaultCategory }) => {
  const { addToCart } = useCart();
  const { user, joinMembership } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(defaultCategory || 'All');

  // Modal states
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [joiningMember, setJoiningMember] = useState(false);

  // Prescription upload state
  const [rxFile, setRxFile] = useState(null);
  const [rxNotes, setRxNotes] = useState('');
  const [uploadingRx, setUploadingRx] = useState(false);

  const categories = [
    'All',
    'Health Supplements',
    'Personal Care',
    'Ayurvedic Products',
    'Health Devices',
    'Medicines'
  ];

  useEffect(() => {
    if (defaultCategory) {
      setSelectedCategory(defaultCategory);
    }
  }, [defaultCategory]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (selectedCategory && selectedCategory !== 'All') {
          params.category = selectedCategory;
        }
        if (search.trim()) {
          params.search = search.trim();
        }
        const res = await api.get('/products', { params });
        if (res.data.success) {
          setProducts(res.data.data.products);
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory, search]);

  const handleRxSubmit = async (e) => {
    e.preventDefault();
    if (!rxFile) {
      toast.error('Please select an image or PDF of your prescription');
      return;
    }

    setUploadingRx(true);
    const formData = new FormData();
    formData.append('prescription', rxFile);
    formData.append('notes', rxNotes);

    try {
      const res = await api.post('/orders/upload-prescription', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        toast.success('Prescription uploaded successfully! Our pharmacist will contact you.');
        setIsRxModalOpen(false);
        setRxFile(null);
        setRxNotes('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload prescription');
    } finally {
      setUploadingRx(false);
    }
  };

  const handleJoinMembership = async () => {
    setJoiningMember(true);
    await joinMembership();
    setJoiningMember(false);
    setIsMemberModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Medicine Shop
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Order certified medicines, Ayurvedic remedies & wellness essentials
          </p>
        </div>

        <div className="w-full sm:w-80">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            placeholder="Search medicines, salts, brands..."
          />
        </div>
      </div>

      {/* Top Promotional & Prescription Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Order with Prescription */}
        <div className="rounded-2xl p-4 bg-gradient-to-br from-teal-50 to-teal-100/60 border border-teal-200/80 flex flex-col justify-between shadow-soft">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-white text-teal-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-teal-200 mb-2.5 shadow-sm">
              <Upload className="w-3 h-3 text-teal-600" />
              <span>Doctor's Prescription</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              Order with Prescription
            </h3>
            <p className="text-xs text-slate-600 mt-1 mb-4 leading-relaxed">
              Upload prescription and our registered pharmacists will dispense it.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              icon={Upload}
              onClick={() => setIsRxModalOpen(true)}
              className="flex-1"
            >
              Upload
            </Button>
            <a
              href="tel:+919311291653"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-600 bg-white hover:bg-teal-50 text-teal-700 text-xs font-bold transition-all shadow-sm"
              title="Call pharmacist directly"
            >
              <PhoneCall className="w-3.5 h-3.5 text-teal-600" />
              <span>Call Us</span>
            </a>
          </div>
        </div>

        {/* Card 2: 18% OFF & Free Delivery */}
        <div className="rounded-2xl p-4 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 flex flex-col justify-between shadow-soft">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-white text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200 mb-2.5 shadow-sm">
              <Percent className="w-3 h-3 text-emerald-600" />
              <span>Flat 18% OFF + Free Delivery</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              Order Medicine — Save More
            </h3>
            <p className="text-xs text-slate-600 mt-1 mb-4 leading-relaxed">
              Up to 18% OFF on all prescription & OTC healthcare essentials.
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setSelectedCategory('Medicines')}
            icon={ArrowRight}
            iconPosition="right"
          >
            Order Now
          </Button>
        </div>

        {/* Card 3: Join Nirog Care */}
        <div className="rounded-2xl p-4 bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200/80 flex flex-col justify-between shadow-soft">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-white text-accent-orange text-[10px] font-bold px-2.5 py-1 rounded-full border border-orange-200 mb-2.5 shadow-sm">
              <Sparkles className="w-3 h-3 text-accent-orange" />
              <span>Exclusive Member Club</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              Join Nirog Care
            </h3>
            <p className="text-xs text-slate-600 mt-1 mb-4 leading-relaxed">
              Unlock an extra 5% discount, priority appointment slots & zero delivery fee.
            </p>
          </div>

          {user?.isMember ? (
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100/70 p-2 rounded-xl">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>You are an active Pro Member</span>
            </div>
          ) : (
            <Button
              variant="accent"
              size="sm"
              onClick={() => setIsMemberModalOpen(true)}
              icon={Sparkles}
            >
              Join Nirog Care
            </Button>
          )}
        </div>
      </div>

      {/* Trust Badges Strip */}
      <div className="p-3.5 bg-white rounded-2xl shadow-soft border border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <span className="font-semibold">100% Genuine Products</span>
        </div>
        <div className="flex items-center gap-2">
          <Percent className="w-4 h-4 text-accent-orange" />
          <span className="font-semibold">Best Prices & Offers</span>
        </div>
        <div className="flex items-center gap-2">
          <Truck className="w-4 h-4 text-teal-600" />
          <span className="font-semibold">Fast & Safe Delivery</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-bold text-teal-700">Branded & Generic – Compare & Save</span>
        </div>
      </div>

      {/* Category Pills Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Shop by Category
          </h3>
          <span className="text-xs text-slate-400">
            {products.length} {products.length === 1 ? 'item' : 'items'} found
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 select-none ${
                selectedCategory === cat
                  ? 'bg-teal-600 text-white shadow-sm shadow-teal-700/20'
                  : 'bg-white text-slate-600 hover:text-teal-700 hover:bg-slate-50 border border-slate-200/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No products found"
          description="Try clearing search filters or selecting a different category."
          actionLabel="Show All Products"
          onAction={() => {
            setSelectedCategory('All');
            setSearch('');
          }}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => {
            const hasGeneric = Boolean(product.generic?.name && product.generic?.price);
            const savings = hasGeneric ? product.price - product.generic.price : 0;

            return (
              <Card
                key={product._id}
                hover
                className="flex flex-col justify-between p-3.5 group"
                onClick={() => setSelectedProduct(product)}
              >
                <div>
                  {/* Thumbnail & Badges */}
                  <div className="relative w-full h-36 bg-slate-50 rounded-xl overflow-hidden mb-3 border border-slate-100 flex items-center justify-center">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {product.discountPercent > 0 && (
                      <span className="absolute top-2 left-2 bg-accent-orange text-white text-[10px] font-extrabold px-2 py-0.5 rounded-lg shadow-sm">
                        {product.discountPercent}% OFF
                      </span>
                    )}
                    {product.prescriptionRequired && (
                      <span className="absolute top-2 right-2 bg-slate-900/80 text-white text-[9px] font-bold px-1.5 py-0.5 rounded backdrop-blur-xs">
                        Rx
                      </span>
                    )}
                  </div>

                  {/* Brand & Name */}
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide block">
                    {product.brand}
                  </span>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-2 mt-0.5 leading-snug">
                    {product.name}
                  </h4>

                  {/* Generic Alternative Savings Chip */}
                  {hasGeneric && savings > 0 && (
                    <div className="mt-2 p-1.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-[10px] text-emerald-800 flex items-center gap-1 font-semibold">
                      <TrendingDown className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span className="truncate">Generic saves ₹{savings}</span>
                    </div>
                  )}
                </div>

                {/* Price and Add to Cart */}
                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-bold text-teal-800">₹{product.price}</span>
                      {product.mrp > product.price && (
                        <span className="text-[10px] text-slate-400 line-through">₹{product.mrp}</span>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    className="p-2 h-8 w-8 !rounded-xl"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product, 1);
                    }}
                    title="Add to cart"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Product Detail & Generic Compare Modal */}
      {selectedProduct && (
        <Modal
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
          title={selectedProduct.name}
          subtitle={`By ${selectedProduct.brand} • ${selectedProduct.category}`}
          maxWidth="max-w-xl"
        >
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-32 h-32 rounded-2xl object-cover border border-slate-100 bg-slate-50 shrink-0"
              />

              <div className="flex-1 space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-teal-800">₹{selectedProduct.price}</span>
                  {selectedProduct.mrp > selectedProduct.price && (
                    <span className="text-sm text-slate-400 line-through">MRP ₹{selectedProduct.mrp}</span>
                  )}
                  <span className="bg-orange-100 text-accent-orange text-xs font-bold px-2 py-0.5 rounded-full">
                    {selectedProduct.discountPercent}% OFF
                  </span>
                </div>

                {selectedProduct.salt && (
                  <p className="text-xs text-slate-500">
                    <strong className="text-slate-700">Active Salt:</strong> {selectedProduct.salt}
                  </p>
                )}

                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedProduct.description}
                </p>
              </div>
            </div>

            {/* Branded vs Generic Comparison Box */}
            {selectedProduct.generic?.name && (
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-2xl border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Compare & Save with Certified Generic Alternative</span>
                  </div>
                  <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                    Save {Math.round(((selectedProduct.price - selectedProduct.generic.price) / selectedProduct.price) * 100)}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                  <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100">
                    <span className="text-[10px] text-slate-400 block font-medium">Branded Brand</span>
                    <span className="font-bold text-slate-800 block truncate">{selectedProduct.name}</span>
                    <span className="text-sm font-extrabold text-slate-800 mt-1 block">₹{selectedProduct.price}</span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border-2 border-emerald-500 shadow-sm">
                    <span className="text-[10px] text-emerald-600 block font-bold">Generic Equivalent</span>
                    <span className="font-bold text-emerald-950 block truncate">{selectedProduct.generic.name}</span>
                    <span className="text-sm font-extrabold text-emerald-700 mt-1 block">₹{selectedProduct.generic.price}</span>
                  </div>
                </div>

                <p className="text-[11px] text-emerald-800 pt-1">
                  Same active pharmaceutical ingredient, therapeutic purity, and bio-equivalence verified by pharmacy regulatory standards.
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex gap-2">
              <Button
                variant="primary"
                className="flex-1"
                onClick={() => {
                  addToCart(selectedProduct, 1);
                  setSelectedProduct(null);
                }}
              >
                Add Branded to Cart (₹{selectedProduct.price})
              </Button>

              {selectedProduct.generic?.name && (
                <Button
                  variant="outline"
                  className="flex-1 border-emerald-600 text-emerald-700 hover:bg-emerald-50"
                  onClick={() => {
                    const genericProductCopy = {
                      ...selectedProduct,
                      _id: selectedProduct._id + '-generic',
                      originalProductId: selectedProduct._id,
                      isGeneric: true,
                      name: selectedProduct.generic.name,
                      price: selectedProduct.generic.price,
                      mrp: selectedProduct.price
                    };
                    addToCart(genericProductCopy, 1);
                    setSelectedProduct(null);
                  }}
                >
                  Add Generic Alternative (₹{selectedProduct.generic.price})
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Prescription Upload Modal */}
      {isRxModalOpen && (
        <Modal
          isOpen={isRxModalOpen}
          onClose={() => setIsRxModalOpen(false)}
          title="Upload Doctor's Prescription"
          subtitle="Our licensed pharmacists will verify and prepare your medicines"
        >
          <form onSubmit={handleRxSubmit} className="space-y-4">
            <div className="p-6 border-2 border-dashed border-teal-300 rounded-2xl bg-teal-50/40 text-center hover:bg-teal-50 transition-colors">
              <Upload className="w-8 h-8 text-teal-600 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-800">
                {rxFile ? rxFile.name : 'Click to select or drag prescription image / PDF'}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">PNG, JPG, or PDF up to 10MB</p>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                id="rx-upload-input"
                onChange={(e) => setRxFile(e.target.files[0])}
              />
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => document.getElementById('rx-upload-input').click()}
              >
                Browse File
              </Button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Special Instructions or Notes (Optional)</label>
              <textarea
                rows={3}
                placeholder="Mention any specific brands or dosages if needed..."
                value={rxNotes}
                onChange={(e) => setRxNotes(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 text-sm p-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
              <span>Need help right now?</span>
              <a href="tel:+919311291653" className="font-bold text-teal-700 hover:underline">
                Call +91 93112 91653
              </a>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="secondary"
                className="w-1/3"
                onClick={() => setIsRxModalOpen(false)}
                disabled={uploadingRx}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                className="w-2/3"
                loading={uploadingRx}
              >
                Submit Prescription Order
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Nirog Care Membership Modal */}
      {isMemberModalOpen && (
        <Modal
          isOpen={isMemberModalOpen}
          onClose={() => setIsMemberModalOpen(false)}
          title="Join Nirog Care Pro Club"
          subtitle="Exclusive deals & member benefits for you and your family"
        >
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 space-y-3">
              <div className="flex items-center gap-2 text-accent-orange font-bold text-sm">
                <Sparkles className="w-5 h-5 text-accent-orange" />
                <span>What you get with Pro Membership:</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Additional 5% Discount</strong> on every medicine and wellness order</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Zero Delivery Charges</strong> on all orders with no minimum spend</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Priority Doctor Booking</strong> and express home collection slots</span>
                </li>
              </ul>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <span className="font-semibold text-slate-700">Membership Fee:</span>
              <span className="text-emerald-700 font-bold">FREE PROMOTIONAL ACCESS (Limited Time)</span>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="secondary"
                className="w-1/3"
                onClick={() => setIsMemberModalOpen(false)}
                disabled={joiningMember}
              >
                Maybe Later
              </Button>
              <Button
                variant="accent"
                className="w-2/3"
                onClick={handleJoinMembership}
                loading={joiningMember}
              >
                Activate Membership Now
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MedicinesPage;
