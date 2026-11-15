import React, { useState, useEffect } from 'react';
import { Package, Truck, CheckCircle2, Clock, ArrowRight, FileText, MapPin } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { statsTrigger } = useSocket();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/my');
        if (res.data.success) {
          setOrders(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [statsTrigger]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Package className="w-6 h-6 text-teal-600" />
          Medicine & Pharmacy Orders
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Track packages, delivery status & uploaded prescription orders
        </p>
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No Orders Placed Yet"
          description="Browse our medicine catalogue, compare branded and generic medicines, and order online with free doorstep delivery."
          actionLabel="Shop Medicines"
          onAction={() => (window.location.href = '/app/medicines')}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order._id} className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900">
                      Order #{order.orderNo}
                    </span>
                    <Badge status={order.status} size="sm" />
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">
                      {order.paymentMethod}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Placed on {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-base font-extrabold text-teal-800 block">
                    ₹{order.totals?.total || 0}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-bold">Free Doorstep Delivery</span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs py-1">
                    <div className="flex items-center gap-2.5">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0"
                        />
                      )}
                      <div>
                        <span className="font-bold text-slate-800 block">{item.name}</span>
                        <span className="text-[10px] text-slate-400">Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <span className="font-bold text-slate-900">
                      {item.price > 0 ? `₹${item.price * item.quantity}` : 'To be verified'}
                    </span>
                  </div>
                ))}
              </div>

              {/* Prescription link if prescription order */}
              {order.prescriptionFile && (
                <div className="p-3 bg-teal-50/60 rounded-xl border border-teal-100 flex items-center justify-between text-xs">
                  <span className="text-teal-900 font-semibold flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-teal-600" />
                    Attached Prescription Document
                  </span>
                  <a
                    href={order.prescriptionFile}
                    target="_blank"
                    rel="noreferrer"
                    className="text-teal-700 font-bold hover:underline"
                  >
                    View Prescription
                  </a>
                </div>
              )}

              {/* Delivery Address */}
              <div className="flex items-start gap-2 text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">{order.address?.fullName} ({order.address?.phone})</span>
                  <p className="text-[11px] text-slate-500">
                    {order.address?.street}, {order.address?.city} - {order.address?.pincode}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
