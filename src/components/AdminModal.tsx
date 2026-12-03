import React, { useState, useEffect } from 'react';
import { X, Search, RefreshCw, ShoppingCart, Users, Scissors, DollarSign, ChevronDown, ChevronUp } from 'lucide-react';
import { Order, Customer, CustomRequest, DashboardStats } from '../types';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'customers' | 'custom_requests'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customRequests, setCustomRequests] = useState<CustomRequest[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [resOrders, resCust, resReq, resStats] = await Promise.all([
        fetch('/api/orders').then((r) => r.json()),
        fetch('/api/customers').then((r) => r.json()),
        fetch('/api/custom-requests').then((r) => r.json()),
        fetch('/api/stats').then((r) => r.json()),
      ]);

      if (resOrders.orders) setOrders(resOrders.orders);
      if (resCust.customers) setCustomers(resCust.customers);
      if (resReq.requests) setCustomRequests(resReq.requests);
      if (resStats.stats) setStats(resStats.stats);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  const handleUpdateOrderStatus = async (id: string, newStatus: string) => {
    try {
      await fetch(`/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
      );
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleUpdateCustomStatus = async (id: string, newStatus: string) => {
    try {
      await fetch(`/api/custom-requests/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      setCustomRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  if (!isOpen) return null;

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      `${o.order_number} ${o.customer_name} ${o.customer_phone} ${o.city}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'All' || o.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const filteredCustomers = customers.filter((c) =>
    `${c.name} ${c.phone} ${c.email} ${c.city}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const filteredRequests = customRequests.filter((r) =>
    `${r.request_number} ${r.customer_name} ${r.phone} ${r.colour}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 text-white">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={onClose} />
      
      <div className="relative z-10 flex h-[92vh] w-full max-w-6xl flex-col rounded-xl border border-white/25 bg-[#683854] shadow-2xl overflow-hidden text-white">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/15 bg-[#4a2239] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="font-serif text-2xl font-semibold tracking-wide text-white">ELORIA Store Backend</span>
            <span className="rounded bg-[#683854] border border-white/25 px-2.5 py-0.5 text-xs uppercase tracking-wider font-semibold text-white">
              SQLite Database
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              disabled={isLoading}
              className="flex items-center gap-1.5 rounded bg-[#582d46] border border-white/25 px-3 py-1.5 text-xs text-white hover:bg-white/20 transition disabled:opacity-50"
            >
              <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
              Refresh
            </button>
            <button
              onClick={onClose}
              className="rounded p-1 text-white hover:bg-white/15"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-2 gap-4 border-b border-white/15 bg-[#582d46] p-4 sm:grid-cols-4">
          <div className="rounded-lg border border-white/20 bg-[#4d253d] p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-white/85">
              <span className="text-xs uppercase font-medium">Orders</span>
              <ShoppingCart size={16} className="text-white" />
            </div>
            <p className="mt-2 font-serif text-2xl font-bold text-white">
              {stats?.totalOrders ?? orders.length}
            </p>
          </div>

          <div className="rounded-lg border border-white/20 bg-[#4d253d] p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-white/85">
              <span className="text-xs uppercase font-medium">Revenue</span>
              <DollarSign size={16} className="text-white" />
            </div>
            <p className="mt-2 font-serif text-2xl font-bold text-white">
              Rs. {(stats?.totalRevenue ?? orders.reduce((s, o) => s + o.total_amount, 0)).toLocaleString('en-PK')}
            </p>
          </div>

          <div className="rounded-lg border border-white/20 bg-[#4d253d] p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-white/85">
              <span className="text-xs uppercase font-medium">Customers</span>
              <Users size={16} className="text-white" />
            </div>
            <p className="mt-2 font-serif text-2xl font-bold text-white">
              {stats?.totalCustomers ?? customers.length}
            </p>
          </div>

          <div className="rounded-lg border border-white/20 bg-[#4d253d] p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-white/85">
              <span className="text-xs uppercase font-medium">Custom Inquiries</span>
              <Scissors size={16} className="text-white" />
            </div>
            <p className="mt-2 font-serif text-2xl font-bold text-white">
              {stats?.totalCustomRequests ?? customRequests.length}
            </p>
          </div>
        </div>

        {/* Navigation Tabs & Search */}
        <div className="flex flex-col gap-3 border-b border-white/15 px-6 py-3 sm:flex-row sm:items-center sm:justify-between bg-[#5c2f4a]">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('orders')}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                activeTab === 'orders'
                  ? 'bg-[#451d35] border border-white/35 text-white shadow-xs'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              Orders ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('customers')}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                activeTab === 'customers'
                  ? 'bg-[#451d35] border border-white/35 text-white shadow-xs'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              Customer Database ({customers.length})
            </button>
            <button
              onClick={() => setActiveTab('custom_requests')}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                activeTab === 'custom_requests'
                  ? 'bg-[#451d35] border border-white/35 text-white shadow-xs'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              Custom Stitching Requests ({customRequests.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded border border-white/25 bg-[#4d253d] px-3 py-1.5 text-sm">
              <Search size={15} className="text-white" />
              <input
                type="text"
                placeholder="Search database..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-40 sm:w-56 bg-transparent outline-none text-xs text-white placeholder:text-white/60"
              />
            </div>

            {activeTab === 'orders' && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded border border-white/25 bg-[#4d253d] px-2 py-1.5 text-xs text-white outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="In Stitching">In Stitching</option>
                <option value="Dispatched">Dispatched</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            )}
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#683854]">
          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="py-16 text-center text-white/85">
                  <p className="font-serif text-xl text-white">No orders found.</p>
                  <p className="mt-1 text-xs">Customer orders will appear here as soon as they are placed.</p>
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const isExpanded = expandedOrderId === order.id;
                  return (
                    <div
                      key={order.id}
                      className="rounded-lg border border-white/20 bg-[#582d46] p-5 shadow-xs transition hover:border-white/40"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-base font-bold text-white">
                              {order.order_number}
                            </span>
                            <span className="rounded-full bg-[#451d35] border border-white/25 px-2.5 py-0.5 text-xs font-semibold text-white">
                              {order.status}
                            </span>
                          </div>

                          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/85">
                            <span>
                              <strong>Customer:</strong> {order.customer_name}
                            </span>
                            <span>
                              <strong>Phone:</strong> {order.customer_phone}
                            </span>
                            <span>
                              <strong>City:</strong> {order.city}
                            </span>
                            <span>
                              <strong>Date:</strong> {new Date(order.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="text-xs text-white/80">Total Amount</div>
                            <div className="font-serif text-lg font-bold text-white">
                              Rs. {order.total_amount.toLocaleString('en-PK')}
                            </div>
                          </div>

                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                            className="rounded border border-white/25 bg-[#4d253d] px-2.5 py-1.5 text-xs font-medium text-white outline-none"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="In Stitching">In Stitching</option>
                            <option value="Dispatched">Dispatched</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>

                          <button
                            onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                            className="rounded p-1.5 text-white hover:bg-white/10"
                            aria-label="Expand order details"
                          >
                            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </button>
                        </div>
                      </div>

                      {/* Expanded View */}
                      {isExpanded && (
                        <div className="mt-4 border-t border-white/15 pt-4 text-xs">
                          <div className="grid gap-4 md:grid-cols-2">
                            {/* Items */}
                            <div className="space-y-2">
                              <span className="font-semibold text-white block">
                                Ordered Items ({order.items?.length || 0}):
                              </span>
                              <div className="divide-y divide-white/10 rounded border border-white/15 bg-[#4d253d] p-2">
                                {order.items?.map((it, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between py-1.5"
                                  >
                                    <div className="flex items-center gap-2">
                                      <img
                                        src={it.product.image}
                                        alt={it.product.name}
                                        className="h-9 w-7 object-cover rounded-xs"
                                      />
                                      <div>
                                        <div className="font-medium text-white">
                                          {it.product.name}
                                        </div>
                                        <div className="text-[0.7rem] text-white/80">
                                          Size: {it.size} &middot; Qty: {it.quantity}
                                        </div>
                                      </div>
                                    </div>
                                    <span className="font-semibold text-white">
                                      Rs. {(it.product.price * it.quantity).toLocaleString('en-PK')}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Details */}
                            <div className="space-y-2 rounded border border-white/15 bg-[#4d253d] p-3 text-xs leading-5 text-white">
                              <div>
                                <strong>Delivery Address:</strong> {order.address}, {order.city}
                              </div>
                              <div>
                                <strong>Payment Method:</strong> {order.payment_method.toUpperCase()}
                              </div>
                              {order.customer_email && (
                                <div>
                                  <strong>Email:</strong> {order.customer_email}
                                </div>
                              )}
                              {order.notes && (
                                <div>
                                  <strong>Special Instructions:</strong> {order.notes}
                                </div>
                              )}
                              <div className="pt-2 border-t border-white/15 flex justify-between font-medium">
                                <span>Subtotal: Rs. {order.subtotal?.toLocaleString('en-PK')}</span>
                                <span>Delivery: {order.delivery_fee === 0 ? 'Free' : `Rs. ${order.delivery_fee}`}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* CUSTOMERS TAB */}
          {activeTab === 'customers' && (
            <div className="overflow-x-auto rounded-lg border border-white/20 bg-[#582d46]">
              <table className="w-full text-left text-xs text-white">
                <thead className="border-b border-white/15 bg-[#4a2239] text-white">
                  <tr>
                    <th className="p-3.5 font-semibold">Customer</th>
                    <th className="p-3.5 font-semibold">Phone</th>
                    <th className="p-3.5 font-semibold">City</th>
                    <th className="p-3.5 font-semibold">Address</th>
                    <th className="p-3.5 font-semibold text-center">Orders</th>
                    <th className="p-3.5 font-semibold text-right">Total Spent</th>
                    <th className="p-3.5 font-semibold">Last Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-white/80">
                        No customer records yet.
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((cust) => (
                      <tr key={cust.id} className="hover:bg-white/5">
                        <td className="p-3.5 font-medium text-white">
                          <div>{cust.name}</div>
                          {cust.email && <div className="text-[0.7rem] text-white/80">{cust.email}</div>}
                        </td>
                        <td className="p-3.5 font-mono text-white">{cust.phone}</td>
                        <td className="p-3.5">{cust.city}</td>
                        <td className="p-3.5 max-w-xs truncate text-white/85">{cust.address}</td>
                        <td className="p-3.5 text-center font-bold text-white">{cust.total_orders}</td>
                        <td className="p-3.5 text-right font-serif font-bold text-white">
                          Rs. {cust.total_spent?.toLocaleString('en-PK')}
                        </td>
                        <td className="p-3.5 text-white/85">
                          {new Date(cust.last_order_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* CUSTOM REQUESTS TAB */}
          {activeTab === 'custom_requests' && (
            <div className="space-y-4">
              {filteredRequests.length === 0 ? (
                <div className="py-16 text-center text-white/85">
                  <p className="font-serif text-xl text-white">No custom requests yet.</p>
                  <p className="mt-1 text-xs">Customer requests submitted via &quot;Design Your Own&quot; will be stored here.</p>
                </div>
              ) : (
                filteredRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-lg border border-white/20 bg-[#582d46] p-5 shadow-xs text-white"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-bold text-white">
                            {req.request_number}
                          </span>
                          <span className="rounded-full bg-[#451d35] border border-white/25 px-2.5 py-0.5 text-xs font-semibold text-white">
                            {req.status}
                          </span>
                        </div>
                        <h4 className="mt-1 font-serif text-lg text-white">
                          {req.customer_name} &middot; {req.phone}
                        </h4>
                      </div>

                      <select
                        value={req.status}
                        onChange={(e) => handleUpdateCustomStatus(req.id, e.target.value)}
                        className="rounded border border-white/25 bg-[#4d253d] px-2.5 py-1.5 text-xs font-medium text-white outline-none"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded bg-[#4d253d] border border-white/15 p-3 text-xs sm:grid-cols-4">
                      <div>
                        <strong className="text-white/80 block">Length:</strong>
                        <span className="font-medium text-white">{req.length}</span>
                      </div>
                      <div>
                        <strong className="text-white/80 block">Sleeves:</strong>
                        <span className="font-medium text-white">{req.sleeves}</span>
                      </div>
                      <div>
                        <strong className="text-white/80 block">Size:</strong>
                        <span className="font-medium text-white">{req.size}</span>
                      </div>
                      <div>
                        <strong className="text-white/80 block">Colour:</strong>
                        <span className="font-medium text-white">{req.colour}</span>
                      </div>
                    </div>

                    {req.notes && (
                      <p className="mt-3 text-xs text-white bg-[#4d253d] p-2.5 border border-white/15 rounded">
                        <strong>Notes:</strong> {req.notes}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
