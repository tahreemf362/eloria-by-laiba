import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  ShoppingCart,
  Users,
  Scissors,
  DollarSign,
  Download,
  Package,
  Calendar,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ExternalLink,
  Lock,
  Unlock,
  KeyRound,
  LogOut,
  ShieldCheck,
  Share2,
  Copy,
  Check,
  Upload,
  Smartphone,
  Cloud,
  Camera,
  Trash2,
  Plus,
  Edit3,
  Tag,
  ShoppingBag,
  Ban,
  CheckCircle2,
  RotateCcw,
  X,
} from 'lucide-react';
import { Order, Customer, CustomRequest, DashboardStats, Product } from '../types';
import {
  fetchOrdersFromCloud,
  fetchCustomersFromCloud,
  fetchCustomRequestsFromCloud,
  updateOrderStatusInCloud,
  deleteOrderFromCloud,
  saveOrderToCloud,
  fetchAdminPasswordFromCloud,
  saveAdminPasswordToCloud,
  syncCatalogFromCloud,
  saveProductCatalogToCloud,
  deleteProductCatalogInCloud,
  resetProductCatalogInCloud,
} from '../services/orderService';
import {
  PRODUCTS,
  SHOP_CATEGORIES,
  matchesProductCategory,
  getStoredProducts,
  getCatalogOverrides,
  saveCatalogProductLocal,
  deleteCatalogProductLocal,
  resetCatalogProductLocal,
  compressImageToDataUrl,
} from '../data/products';

interface AdminPageProps {
  navigate: (path: string) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ navigate }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('eloria_admin_session') === 'true';
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const [activeTab, setActiveTab] = useState<'orders' | 'customers' | 'custom_requests' | 'products'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customRequests, setCustomRequests] = useState<CustomRequest[]>([]);
  const [adminProducts, setAdminProducts] = useState<Product[]>(() => getStoredProducts());
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState<string | null>(null);
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<string>('All');

  // Product Add / Edit Modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<string>('Frocks');
  const [formPrice, setFormPrice] = useState('3000');
  const [formOnSale, setFormOnSale] = useState(false);
  const [formOriginalPrice, setFormOriginalPrice] = useState('');
  const [formOutOfStock, setFormOutOfStock] = useState(false);
  const [formBadge, setFormBadge] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImage, setFormImage] = useState('/frock-magenta.jpeg');
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productFormError, setProductFormError] = useState('');

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Sync features
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [pasteDataInput, setPasteDataInput] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Password & Change Password state
  const [currentPasscode, setCurrentPasscode] = useState<string>(() => {
    return localStorage.getItem('eloria_owner_passcode') || 'eloria2026';
  });
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [prevPasswordInput, setPrevPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [passwordChangeError, setPasswordChangeError] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Sync admin password & dynamic catalog from Cloud Firestore on mount
  useEffect(() => {
    fetchAdminPasswordFromCloud()
      .then((cloudPass) => {
        if (cloudPass) {
          setCurrentPasscode(cloudPass);
          localStorage.setItem('eloria_owner_passcode', cloudPass);
        }
      })
      .catch(() => {});

    const refreshCatalog = () => setAdminProducts(getStoredProducts());
    window.addEventListener('eloria-products-updated', refreshCatalog);
    return () => window.removeEventListener('eloria-products-updated', refreshCatalog);
  }, []);

  // Check for auto-import link on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const syncDataRaw = params.get('syncData');
      if (syncDataRaw) {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(syncDataRaw))));
        if (decoded.orders && Array.isArray(decoded.orders)) {
          const localOrders: Order[] = JSON.parse(localStorage.getItem('eloria_local_orders') || '[]');
          const merged = [...localOrders];
          decoded.orders.forEach((o: Order) => {
            if (!merged.some((m) => m.order_number === o.order_number)) {
              merged.push(o);
            }
          });
          localStorage.setItem('eloria_local_orders', JSON.stringify(merged));

          if (decoded.customers) {
            const localCusts: Customer[] = JSON.parse(localStorage.getItem('eloria_local_customers') || '[]');
            const mergedCusts = [...localCusts];
            decoded.customers.forEach((c: Customer) => {
              if (!mergedCusts.some((m) => m.phone === c.phone)) {
                mergedCusts.push(c);
              }
            });
            localStorage.setItem('eloria_local_customers', JSON.stringify(mergedCusts));
          }

          setIsAuthenticated(true);
          sessionStorage.setItem('eloria_admin_session', 'true');
          setSyncNotice(`🎉 Successfully imported ${decoded.orders.length} order(s) from your other device!`);
          window.history.replaceState({}, document.title, window.location.pathname);
          fetchData();
        }
      }
    } catch (err) {
      console.error('Error importing from URL:', err);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput === currentPasscode) {
      setIsAuthenticated(true);
      sessionStorage.setItem('eloria_admin_session', 'true');
      setPasscodeError('');
      fetchData();
    } else {
      setPasscodeError('Incorrect password. Access is restricted to store owner.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChangeError('');

    if (prevPasswordInput !== currentPasscode) {
      setPasswordChangeError('Previous password is incorrect. Please enter your current password.');
      return;
    }

    const trimmedNew = newPasswordInput.trim();
    if (trimmedNew.length < 4) {
      setPasswordChangeError('New password must be at least 4 characters long.');
      return;
    }

    setIsSavingPassword(true);
    try {
      setCurrentPasscode(trimmedNew);
      localStorage.setItem('eloria_owner_passcode', trimmedNew);
      await saveAdminPasswordToCloud(trimmedNew).catch(() => {});

      setPrevPasswordInput('');
      setNewPasswordInput('');
      setIsChangePasswordOpen(false);
      setSyncNotice('🔒 Your new admin password has been saved! Use your new password next time you log in.');
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('eloria_admin_session');
    setPasscodeInput('');
  };

  const fetchData = async () => {
    setIsLoading(true);
    let cloudOrdersList: Order[] = [];
    let cloudCustsList: Customer[] = [];
    let cloudReqsList: CustomRequest[] = [];
    let serverOrders: Order[] = [];
    let serverCustomers: Customer[] = [];
    let serverRequests: CustomRequest[] = [];
    let serverStats: DashboardStats | null = null;

    // 1. Fetch from Cloud Firestore (primary cloud database)
    try {
      const [cOrders, cCusts, cReqs] = await Promise.all([
        fetchOrdersFromCloud(),
        fetchCustomersFromCloud(),
        fetchCustomRequestsFromCloud(),
        syncCatalogFromCloud(),
      ]);
      cloudOrdersList = cOrders || [];
      cloudCustsList = cCusts || [];
      cloudReqsList = cReqs || [];
      setAdminProducts(getStoredProducts());
    } catch (cErr) {
      console.warn('Cloud Firestore fetch notice:', cErr);
    }

    // 2. Fetch from Express server if running
    try {
      const [resOrders, resCust, resReq, resStats] = await Promise.all([
        fetch('/api/orders').then((r) => (r.ok ? r.json() : { orders: [] })).catch(() => ({ orders: [] })),
        fetch('/api/customers').then((r) => (r.ok ? r.json() : { customers: [] })).catch(() => ({ customers: [] })),
        fetch('/api/custom-requests').then((r) => (r.ok ? r.json() : { requests: [] })).catch(() => ({ requests: [] })),
        fetch('/api/stats').then((r) => (r.ok ? r.json() : { stats: null })).catch(() => ({ stats: null })),
      ]);

      if (resOrders?.orders) serverOrders = resOrders.orders;
      if (resCust?.customers) serverCustomers = resCust.customers;
      if (resReq?.requests) serverRequests = resReq.requests;
      if (resStats?.stats) serverStats = resStats.stats;
    } catch (err) {
      console.warn('Local Express API notice:', err);
    }

    // 3. Merge with local storage data and deduplicate
    try {
      const localOrders: Order[] = JSON.parse(localStorage.getItem('eloria_local_orders') || '[]');
      const localCusts: Customer[] = JSON.parse(localStorage.getItem('eloria_local_customers') || '[]');
      const localReqs: CustomRequest[] = JSON.parse(localStorage.getItem('eloria_local_requests') || '[]');

      const combinedOrders = [...cloudOrdersList];

      serverOrders.forEach((so) => {
        if (!combinedOrders.some((co) => co.order_number === so.order_number)) {
          combinedOrders.push(so);
        }
      });

      localOrders.forEach((lo) => {
        if (!combinedOrders.some((co) => co.order_number === lo.order_number)) {
          combinedOrders.push(lo);
          saveOrderToCloud(lo).catch(() => {});
        }
      });

      const combinedCusts = [...cloudCustsList];
      [...serverCustomers, ...localCusts].forEach((c) => {
        if (!combinedCusts.some((cc) => cc.phone === c.phone)) {
          combinedCusts.push(c);
        }
      });

      const combinedReqs = [...cloudReqsList];
      [...serverRequests, ...localReqs].forEach((r) => {
        if (!combinedReqs.some((cr) => cr.request_number === r.request_number)) {
          combinedReqs.push(r);
        }
      });

      setOrders(combinedOrders);
      setCustomers(combinedCusts);
      setCustomRequests(combinedReqs);

      const totalRevenue = combinedOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
      setStats({
        totalOrders: combinedOrders.length,
        totalRevenue: serverStats?.totalRevenue ? Math.max(serverStats.totalRevenue, totalRevenue) : totalRevenue,
        totalCustomers: combinedCusts.length,
        totalCustomRequests: combinedReqs.length,
      });

      localStorage.setItem('eloria_local_orders', JSON.stringify(combinedOrders));
      localStorage.setItem('eloria_local_customers', JSON.stringify(combinedCusts));
      localStorage.setItem('eloria_local_requests', JSON.stringify(combinedReqs));
    } catch (e) {
      console.error('Data combination error:', e);
      setOrders(cloudOrdersList.length ? cloudOrdersList : serverOrders);
      setCustomers(cloudCustsList.length ? cloudCustsList : serverCustomers);
      setCustomRequests(cloudReqsList.length ? cloudReqsList : serverRequests);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const formatCustomerWhatsApp = (rawPhone: string): string => {
    const digits = (rawPhone || '').replace(/[^0-9]/g, '');
    if (digits.startsWith('0092')) return digits.slice(2);
    if (digits.startsWith('92')) return digits;
    if (digits.startsWith('0')) return '92' + digits.slice(1);
    if (digits.length === 10 && digits.startsWith('3')) return '92' + digits;
    return digits;
  };

  const buildConfirmationWhatsAppUrl = (order: Order): string => {
    const waPhone = formatCustomerWhatsApp(order.customer_phone);
    const total = Number(order.total_amount) || 0;
    const halfAdvance = Math.round(total / 2);
    const remainingCod = Math.max(0, total - halfAdvance);
    const itemsList = (order.items || [])
      .map((it) => `• ${it.product.name} (Size: ${it.size}) x${it.quantity} — Rs. ${(it.product.price * it.quantity).toLocaleString('en-PK')}`)
      .join('\n');
    const msg = `Assalam-o-Alaikum ${order.customer_name}! 🌸\n\nYour *half payment advance screenshot (Rs. ${halfAdvance.toLocaleString('en-PK')})* has been verified and your ELORIA by Laiba order *${order.order_number}* is officially *CONFIRMED*! ✅\n\n*Ordered Items:*\n${itemsList}\n\n*Total Order Bill:* Rs. ${total.toLocaleString('en-PK')}\n*Half Payment Advance Paid:* Rs. ${halfAdvance.toLocaleString('en-PK')}\n*Remaining Half on Cash on Delivery (COD):* Rs. ${remainingCod.toLocaleString('en-PK')}\n*Delivery Address:* ${order.address}, ${order.city}\n\nYour order is now being prepared for dispatch. Thank you for shopping with ELORIA by Laiba! 💕`;
    return `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;
  };

  const buildRejectionWhatsAppUrl = (order: Order): string => {
    const waPhone = formatCustomerWhatsApp(order.customer_phone);
    const total = Number(order.total_amount) || 0;
    const halfAdvance = Math.round(total / 2);
    const msg = `Assalam-o-Alaikum ${order.customer_name},\n\nRegarding your ELORIA by Laiba order *${order.order_number}* (Total: Rs. ${total.toLocaleString('en-PK')}): Unfortunately, your order could not be confirmed because we could not verify your *half payment advance screenshot (Rs. ${halfAdvance.toLocaleString('en-PK')})*.\n\nRemember, half payment advance is must to confirm an order. Please send a valid half payment screenshot (Easypaisa 03067854880 or Bank Deposit) so we can verify and confirm your order.`;
    return `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;
  };

  const handleUpdateOrderStatus = async (id: string, newStatus: string) => {
    try {
      await updateOrderStatusInCloud(id, newStatus).catch(() => {});

      await fetch(`/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      }).catch(() => {});

      setOrders((prev) => {
        const updated = prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o));
        try {
          localStorage.setItem('eloria_local_orders', JSON.stringify(updated));
        } catch {}
        return updated;
      });
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleAcceptOrder = async (order: Order) => {
    await handleUpdateOrderStatus(order.id, 'Accepted');
    setSyncNotice(`✅ Order ${order.order_number} ACCEPTED! Sending Order Confirmation message to ${order.customer_name}'s WhatsApp (${order.customer_phone})...`);
    const waUrl = buildConfirmationWhatsAppUrl(order);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleRejectOrder = async (order: Order) => {
    await handleUpdateOrderStatus(order.id, 'Rejected');
    setSyncNotice(`❌ Order ${order.order_number} marked as REJECTED in the database.`);
  };

  const handleDeleteOrder = async (order: Order) => {
    try {
      await deleteOrderFromCloud(order.id).catch(() => {});

      await fetch(`/api/orders/${order.id}`, {
        method: 'DELETE',
      }).catch(() => {});

      setOrders((prev) => {
        const updated = prev.filter(
          (o) => o.id !== order.id && o.order_number !== order.order_number
        );
        try {
          localStorage.setItem('eloria_local_orders', JSON.stringify(updated));
        } catch {}

        const newTotalRevenue = updated.reduce((s, o) => s + (Number(o.total_amount) || 0), 0);
        setStats((prevStats) =>
          prevStats
            ? {
                ...prevStats,
                totalOrders: updated.length,
                totalRevenue: newTotalRevenue,
              }
            : null
        );
        return updated;
      });

      setSyncNotice(`🗑️ Order ${order.order_number} (${order.customer_name}) has been permanently deleted from the database.`);
    } catch (err) {
      console.error('Failed to delete order:', err);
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

  const showCatalogFeedback = (msg: string) => {
    setUploadSuccessMsg(msg);
    setTimeout(() => setUploadSuccessMsg(null), 4500);
  };

  const handleProductPhotoUpload = async (product: Product, file: File) => {
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 900, 0.8);
      const updatedProduct: Product = { ...product, image: compressed };
      saveCatalogProductLocal(updatedProduct);
      await saveProductCatalogToCloud(updatedProduct).catch(() => {});
      setAdminProducts(getStoredProducts());
      showCatalogFeedback(`Photo updated for "${product.name}" and synced live to your store!`);
    } catch (err) {
      console.error('Image compression/upload failed:', err);
      showCatalogFeedback('Could not process that image. Please try another photo.');
    }
  };

  const handleToggleOutOfStock = async (product: Product) => {
    const updatedProduct: Product = {
      ...product,
      outOfStock: !product.outOfStock,
    };
    saveCatalogProductLocal(updatedProduct);
    setAdminProducts(getStoredProducts());
    await saveProductCatalogToCloud(updatedProduct).catch(() => {});
    showCatalogFeedback(
      updatedProduct.outOfStock
        ? `"${product.name}" marked as OUT OF STOCK on your store.`
        : `"${product.name}" is now IN STOCK and available for ordering.`
    );
  };

  const openAddProductModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('Frocks');
    setFormPrice('3000');
    setFormOnSale(false);
    setFormOriginalPrice('');
    setFormOutOfStock(false);
    setFormBadge('New Arrival');
    setFormDescription('');
    setFormImage('/frock-magenta.jpeg');
    setProductFormError('');
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormCategory(
      SHOP_CATEGORIES.find((c) => c !== 'All' && matchesProductCategory(product.category, c)) ||
        product.category ||
        'Frocks'
    );
    setFormPrice(String(product.price));
    setFormOnSale(Boolean(product.onSale));
    setFormOriginalPrice(product.originalPrice ? String(product.originalPrice) : '');
    setFormOutOfStock(Boolean(product.outOfStock));
    setFormBadge(product.badge || '');
    setFormDescription(product.description || '');
    setFormImage(product.image || '/frock-magenta.jpeg');
    setProductFormError('');
    setIsProductModalOpen(true);
  };

  const handleModalImageUpload = async (file: File) => {
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 900, 0.8);
      setFormImage(compressed);
    } catch {
      setProductFormError('Could not process the selected image. Please try another photo.');
    }
  };

  const handleSaveProductForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductFormError('');

    const trimmedName = formName.trim();
    const numericPrice = Number(formPrice);
    const numericOriginal = formOriginalPrice ? Number(formOriginalPrice) : undefined;

    if (!trimmedName) {
      setProductFormError('Please enter an article name.');
      return;
    }
    if (isNaN(numericPrice) || numericPrice <= 0) {
      setProductFormError('Please enter a valid selling price greater than 0.');
      return;
    }
    if (formOnSale && (!numericOriginal || numericOriginal <= numericPrice)) {
      setProductFormError('When Sale is enabled, Original Price must be higher than the Sale Price.');
      return;
    }

    setIsSavingProduct(true);
    try {
      const isNew = !editingProduct;
      const productObj: Product = {
        id: editingProduct ? editingProduct.id : Date.now(),
        name: trimmedName,
        category: formCategory,
        price: numericPrice,
        onSale: formOnSale,
        originalPrice: formOnSale ? numericOriginal : undefined,
        outOfStock: formOutOfStock,
        badge: formBadge.trim() || undefined,
        image: formImage.trim() || '/frock-magenta.jpeg',
        description: formDescription.trim(),
        customisable: editingProduct?.customisable ?? true,
        isCustomAdded: editingProduct ? editingProduct.isCustomAdded : true,
      };

      saveCatalogProductLocal(productObj);
      await saveProductCatalogToCloud(productObj).catch(() => {});
      setAdminProducts(getStoredProducts());
      setIsProductModalOpen(false);
      showCatalogFeedback(
        isNew
          ? `Added new article "${productObj.name}" live to your store!`
          : `Saved changes for "${productObj.name}" live across your store!`
      );
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    const isBase = PRODUCTS.some((p) => p.id === product.id);
    deleteCatalogProductLocal(product.id);
    setAdminProducts(getStoredProducts());
    await deleteProductCatalogInCloud(product.id, isBase).catch(() => {});
    showCatalogFeedback(`Removed "${product.name}" from your live store catalog.`);
  };

  const handleResetProduct = async (productId: number) => {
    resetCatalogProductLocal(productId);
    setAdminProducts(getStoredProducts());
    await resetProductCatalogInCloud(productId).catch(() => {});
    showCatalogFeedback('Restored article to original default details.');
  };

  const exportOrdersCSV = () => {
    if (orders.length === 0) return;
    const headers = [
      'Order Number',
      'Date',
      'Customer Name',
      'Phone',
      'Email',
      'City',
      'Address',
      'Items Ordered',
      'Payment Method',
      'Subtotal',
      'Delivery Fee',
      'Total (PKR)',
      'Status',
      'Notes',
    ];

    const rows = orders.map((o) => {
      const itemsStr = (o.items || [])
        .map((it) => `${it.product.name} (Size: ${it.size}, Qty: ${it.quantity}, Price: ${it.product.price})`)
        .join('; ');
      return [
        `"${o.order_number}"`,
        `"${new Date(o.created_at).toLocaleString()}"`,
        `"${o.customer_name.replace(/"/g, '""')}"`,
        `"${o.customer_phone}"`,
        `"${o.customer_email || ''}"`,
        `"${o.city}"`,
        `"${o.address.replace(/"/g, '""')}"`,
        `"${itemsStr.replace(/"/g, '""')}"`,
        `"${o.payment_method}"`,
        o.subtotal,
        o.delivery_fee,
        o.total_amount,
        `"${o.status}"`,
        `"${(o.notes || '').replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `eloria_orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateSyncLink = () => {
    try {
      const payload = {
        orders,
        customers,
        customRequests,
        exportedAt: new Date().toISOString(),
      };
      const jsonStr = JSON.stringify(payload);
      const encoded = btoa(unescape(encodeURIComponent(jsonStr)));
      const fullUrl = `${window.location.origin}/admin?syncData=${encoded}`;
      navigator.clipboard.writeText(fullUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3500);
    } catch (e) {
      console.error('Failed to generate sync link', e);
    }
  };

  const downloadBackupJSON = () => {
    const payload = {
      orders,
      customers,
      customRequests,
      exportedAt: new Date().toISOString(),
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `eloria_db_backup_${new Date().toISOString().slice(0, 10)}.json`);
    dlAnchorElem.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const ordersToImport = Array.isArray(parsed) ? parsed : parsed.orders;
        if (Array.isArray(ordersToImport)) {
          const localOrders: Order[] = JSON.parse(localStorage.getItem('eloria_local_orders') || '[]');
          const merged = [...localOrders];
          ordersToImport.forEach((o: Order) => {
            if (!merged.some((m) => m.order_number === o.order_number)) merged.push(o);
          });
          localStorage.setItem('eloria_local_orders', JSON.stringify(merged));
          setImportStatus(`Successfully restored ${ordersToImport.length} order(s)!`);
          fetchData();
        } else {
          setImportStatus('Invalid JSON backup format.');
        }
      } catch (err) {
        setImportStatus('Failed to read JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handlePasteImport = () => {
    try {
      const parsed = JSON.parse(pasteDataInput.trim());
      const ordersToImport = Array.isArray(parsed) ? parsed : parsed.orders;
      if (Array.isArray(ordersToImport)) {
        const localOrders: Order[] = JSON.parse(localStorage.getItem('eloria_local_orders') || '[]');
        const merged = [...localOrders];
        ordersToImport.forEach((o: Order) => {
          if (!merged.some((m) => m.order_number === o.order_number)) merged.push(o);
        });
        localStorage.setItem('eloria_local_orders', JSON.stringify(merged));
        setImportStatus(`Successfully imported ${ordersToImport.length} order(s)!`);
        setPasteDataInput('');
        fetchData();
      } else {
        setImportStatus('No orders array found in the pasted data.');
      }
    } catch (e) {
      setImportStatus('Invalid JSON text. Please check and try again.');
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      `${o.order_number} ${o.customer_name} ${o.customer_phone} ${o.city} ${o.address}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'All' || o.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const filteredCustomers = customers.filter((c) =>
    `${c.name} ${c.phone} ${c.email} ${c.city} ${c.address}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const filteredRequests = customRequests.filter((r) =>
    `${r.request_number} ${r.customer_name} ${r.phone} ${r.colour} ${r.notes}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#683854] flex flex-col justify-center items-center px-4 py-12 text-white">
        <div className="w-full max-w-md bg-[#582d46] rounded-2xl border border-white/25 p-8 shadow-xl text-white">
          <div className="text-center">
            <span className="relative inline-block h-12 w-36 overflow-hidden rounded-sm mb-3">
              <img
                src="/eloria-logo.jpg"
                alt="ELORIA by Laiba"
                className="absolute left-1/2 top-1/2 h-auto w-[115%] max-w-none -translate-x-1/2 -translate-y-1/2"
              />
            </span>
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#4a2239] border border-white/25 py-1 px-3 rounded-full w-fit mx-auto mt-2">
              <Lock size={12} /> Store Owner Access Only
            </div>
            <h2 className="mt-4 font-serif text-3xl font-semibold text-white">Private Studio Portal</h2>
            <p className="mt-2 text-xs text-white/85 leading-relaxed">
              This database area is strictly restricted to the store owner. Customers cannot view this section.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">
                Owner Password
              </label>
              <div className="relative flex items-center">
                <input
                  type="password"
                  required
                  placeholder="Enter owner password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  className="w-full h-12 border border-white/25 bg-[#4d253d] rounded-lg px-4 text-sm text-white placeholder:text-white/60 outline-none focus:border-white transition"
                  autoFocus
                />
                <KeyRound size={17} className="absolute right-3.5 text-white/85" />
              </div>
            </div>

            {passcodeError && (
              <p className="text-xs text-white bg-rose-800/80 p-2.5 rounded border border-white/25">
                {passcodeError}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-12 bg-[#451d35] hover:bg-[#38152a] border border-white/30 text-white font-medium text-sm rounded-lg flex items-center justify-center gap-2 transition shadow-xs"
            >
              <Unlock size={16} /> Unlock Customer Database
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/15 flex items-center justify-between text-xs text-white/85">
            <button
              onClick={() => navigate('/')}
              className="hover:text-white flex items-center gap-1"
            >
              <ArrowLeft size={13} /> Back to Store
            </button>
            <span className="text-[0.72rem] text-white/85 flex items-center gap-1">
              <ShieldCheck size={13} className="text-white" /> Protected Admin Area
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#683854] pb-24 text-white">
      {/* Top Banner / Breadcrumb */}
      <div className="bg-[#4a2239] border-b border-white/15 text-white px-6 py-6 shadow-md">
        <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-1 text-xs uppercase tracking-wider text-white/85 hover:text-white transition"
              >
                <ArrowLeft size={14} /> Back to Store
              </button>
              <span className="text-white/40">|</span>
              <span className="inline-flex items-center gap-1.5 rounded bg-emerald-700/80 border border-white/25 px-2.5 py-0.5 text-[0.7rem] uppercase font-bold tracking-wider text-white">
                <Cloud size={12} /> Live Cloud Database (All Devices Synced)
              </span>
            </div>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-white">
              ELORIA Customer &amp; Orders Database
            </h1>
            <p className="mt-1 text-sm text-white/85">
              Private owner portal: view who placed orders, customer delivery addresses, contact numbers, exact ordered items, and prices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              onClick={() => setIsSyncModalOpen(true)}
              className="flex items-center gap-1.5 rounded bg-emerald-700 hover:bg-emerald-800 border border-white/25 px-3.5 py-2.5 text-xs font-semibold text-white transition shadow-xs"
              title="Sync orders between laptop and mobile"
            >
              <Smartphone size={14} />
              <span>Sync with Mobile</span>
            </button>
            <button
              onClick={exportOrdersCSV}
              className="flex items-center gap-2 rounded bg-[#582d46] border border-white/30 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#38152a] transition shadow-xs"
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              onClick={fetchData}
              disabled={isLoading}
              className="flex items-center gap-2 rounded border border-white/30 bg-[#582d46] px-3.5 py-2.5 text-xs font-medium text-white hover:bg-white/15 transition"
            >
              <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} /> Refresh
            </button>
            <button
              onClick={() => {
                setPasswordChangeError('');
                setPrevPasswordInput('');
                setNewPasswordInput('');
                setIsChangePasswordOpen(true);
              }}
              className="flex items-center gap-1.5 rounded border border-white/30 bg-[#582d46] hover:bg-white/15 px-3.5 py-2.5 text-xs font-semibold text-white transition"
              title="Change Admin Password"
            >
              <KeyRound size={14} /> Change Password
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded bg-rose-800/80 hover:bg-rose-800 px-3 py-2.5 text-xs font-medium text-white transition border border-white/25"
              title="Lock database and log out"
            >
              <LogOut size={13} /> Lock
            </button>
          </div>
        </div>
      </div>

      {/* Sync Notice Alert */}
      {syncNotice && (
        <div className="bg-[#4d253d] border-b border-white/25 text-white px-6 py-3 text-xs sm:text-sm font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check size={16} className="text-white" />
            <span>{syncNotice}</span>
          </div>
          <button
            onClick={() => setSyncNotice(null)}
            className="text-white hover:opacity-80 font-bold text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-8">
        {/* Metric Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-white/20 bg-[#582d46] p-5 shadow-xs">
            <div className="flex items-center justify-between text-white/85">
              <span className="text-xs uppercase font-semibold tracking-wider">Total Orders</span>
              <ShoppingCart size={18} className="text-white" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-white">
              {stats?.totalOrders ?? orders.length}
            </p>
            <span className="text-[0.75rem] text-white/80">Stored in database</span>
          </div>

          <div className="rounded-xl border border-white/20 bg-[#582d46] p-5 shadow-xs">
            <div className="flex items-center justify-between text-white/85">
              <span className="text-xs uppercase font-semibold tracking-wider">Revenue</span>
              <DollarSign size={18} className="text-white" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-white">
              Rs. {(stats?.totalRevenue ?? orders.reduce((s, o) => s + o.total_amount, 0)).toLocaleString('en-PK')}
            </p>
            <span className="text-[0.75rem] text-white/80">Order payments total</span>
          </div>

          <div className="rounded-xl border border-white/20 bg-[#582d46] p-5 shadow-xs">
            <div className="flex items-center justify-between text-white/85">
              <span className="text-xs uppercase font-semibold tracking-wider">Unique Customers</span>
              <Users size={18} className="text-white" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-white">
              {stats?.totalCustomers ?? customers.length}
            </p>
            <span className="text-[0.75rem] text-white/80">Customer profiles tracked</span>
          </div>

          <div className="rounded-xl border border-white/20 bg-[#582d46] p-5 shadow-xs">
            <div className="flex items-center justify-between text-white/85">
              <span className="text-xs uppercase font-semibold tracking-wider">Custom Stitching</span>
              <Scissors size={18} className="text-white" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-white">
              {stats?.totalCustomRequests ?? customRequests.length}
            </p>
            <span className="text-[0.75rem] text-white/80">Design-your-own inquiries</span>
          </div>
        </div>

        {/* Tab Selection & Search Filters */}
        <div className="mt-8 rounded-t-xl border-x border-t border-white/20 bg-[#582d46] p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('orders')}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === 'orders'
                  ? 'bg-[#451d35] border border-white/35 text-white shadow-xs'
                  : 'bg-[#683854]/60 text-white/85 hover:bg-[#4d253d]'
              }`}
            >
              Customer Orders ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('customers')}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === 'customers'
                  ? 'bg-[#451d35] border border-white/35 text-white shadow-xs'
                  : 'bg-[#683854]/60 text-white/85 hover:bg-[#4d253d]'
              }`}
            >
              Registered Customers ({customers.length})
            </button>
            <button
              onClick={() => setActiveTab('custom_requests')}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === 'custom_requests'
                  ? 'bg-[#451d35] border border-white/35 text-white shadow-xs'
                  : 'bg-[#683854]/60 text-white/85 hover:bg-[#4d253d]'
              }`}
            >
              Custom Stitching Requests ({customRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition flex items-center gap-1.5 ${
                activeTab === 'products'
                  ? 'bg-[#451d35] border border-white/35 text-white shadow-xs'
                  : 'bg-[#683854]/60 text-white/85 hover:bg-[#4d253d]'
              }`}
            >
              <ShoppingBag size={15} /> Manage Catalog &amp; Prices ({adminProducts.length})
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-white/25 bg-[#4d253d] px-3.5 py-2 text-sm w-full md:w-64">
              <Search size={16} className="text-white shrink-0" />
              <input
                type="text"
                placeholder="Search by name, phone, city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent outline-none text-xs text-white placeholder:text-white/60"
              />
            </div>

            {activeTab === 'orders' && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-white/25 bg-[#4d253d] px-3 py-2 text-xs font-medium text-white outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
                <option value="Confirmed">Confirmed</option>
                <option value="In Stitching">In Stitching</option>
                <option value="Dispatched">Dispatched</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            )}
          </div>
        </div>

        {/* Tab Body */}
        <div className="border border-white/20 bg-[#582d46] rounded-b-xl shadow-xs overflow-hidden">
          {/* TAB 1: ORDERS */}
          {activeTab === 'orders' && (
            <div className="divide-y divide-white/15">
              {filteredOrders.length === 0 ? (
                <div className="py-20 text-center text-white/85">
                  <Package size={44} className="mx-auto text-white/70 mb-3" />
                  <p className="font-serif text-2xl font-semibold text-white">No orders match your search.</p>
                  <p className="mt-1 text-sm text-white/80">
                    Place an order on the storefront to test live database recording!
                  </p>
                  <button
                    onClick={() => navigate('/collections/frocks')}
                    className="mt-5 inline-flex items-center gap-2 bg-[#451d35] border border-white/30 px-5 py-2.5 text-xs font-medium text-white rounded hover:bg-[#38152a]"
                  >
                    Go to Storefront <ExternalLink size={13} />
                  </button>
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const isExpanded = expandedOrderId === order.id;
                  const total = Number(order.total_amount) || 0;
                  const halfAdvance = Math.round(total / 2);
                  const remainingCod = Math.max(0, total - halfAdvance);

                  return (
                    <div key={order.id} className="p-5 sm:p-6 transition hover:bg-white/5">
                      {/* Order Summary Row */}
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="font-mono text-base font-bold text-white bg-[#4d253d] border border-white/25 px-2.5 py-1 rounded">
                              {order.order_number}
                            </span>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold text-white border border-white/25 ${
                                order.status === 'Delivered' || order.status === 'Accepted'
                                  ? 'bg-emerald-700'
                                  : order.status === 'Dispatched'
                                  ? 'bg-blue-700'
                                  : order.status === 'In Stitching'
                                  ? 'bg-purple-700'
                                  : order.status === 'Confirmed'
                                  ? 'bg-amber-700'
                                  : order.status === 'Cancelled' || order.status === 'Rejected'
                                  ? 'bg-rose-700'
                                  : 'bg-[#451d35]'
                              }`}
                            >
                              {order.status}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-white/80">
                              <Calendar size={13} />
                              {new Date(order.created_at).toLocaleString()}
                            </span>
                          </div>

                          {/* Customer Brief */}
                          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-white">
                            <span className="font-semibold text-sm">{order.customer_name}</span>
                            <span className="flex items-center gap-1 text-white/90">
                              <Phone size={13} className="text-white" /> {order.customer_phone}
                            </span>
                            {order.customer_email && (
                              <span className="flex items-center gap-1 text-white/90">
                                <Mail size={13} className="text-white" /> {order.customer_email}
                              </span>
                            )}
                            <span className="flex items-center gap-1 text-white/90">
                              <MapPin size={13} className="text-white" /> {order.city}
                            </span>
                            <span className="flex items-center gap-1 text-white/90">
                              <CreditCard size={13} className="text-white" /> {order.payment_method.toUpperCase()}
                            </span>
                          </div>
                        </div>

                        {/* Order Total & Action */}
                        <div className="flex items-center justify-between sm:justify-end gap-5 border-t border-white/15 lg:border-t-0 pt-3 lg:pt-0">
                          <div className="text-right">
                            <span className="text-xs text-white/80 block">Order Total</span>
                            <strong className="font-serif text-xl sm:text-2xl font-bold text-white">
                              Rs. {order.total_amount.toLocaleString('en-PK')}
                            </strong>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleAcceptOrder(order)}
                              className="inline-flex items-center gap-1 rounded bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition shadow-xs"
                              title="Accept order and send WhatsApp confirmation to customer"
                            >
                              <Check size={14} /> Accept Order
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRejectOrder(order)}
                              className="inline-flex items-center gap-1 rounded bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition shadow-xs"
                              title="Reject order in database"
                            >
                              Reject
                            </button>

                            <select
                              value={order.status}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === 'Accepted') {
                                  handleAcceptOrder(order);
                                } else if (val === 'Rejected') {
                                  handleRejectOrder(order);
                                } else {
                                  handleUpdateOrderStatus(order.id, val);
                                }
                              }}
                              className="rounded border border-white/25 bg-[#4d253d] px-3 py-2 text-xs font-semibold text-white outline-none shadow-xs"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Accepted">Accepted</option>
                              <option value="Rejected">Rejected</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="In Stitching">In Stitching</option>
                              <option value="Dispatched">Dispatched</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>

                            <button
                              onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                              className="flex items-center gap-1 rounded bg-[#4d253d] border border-white/25 px-3 py-2 text-xs font-medium text-white hover:bg-[#38152a] transition"
                            >
                              {isExpanded ? 'Hide' : 'Details'}{' '}
                              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(order)}
                              className="flex items-center gap-1 rounded border border-white/25 bg-rose-700/80 px-2.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition"
                              title="Permanently delete this order"
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Detailed Breakdown */}
                      {isExpanded && (
                        <div className="mt-5 rounded-xl border border-white/20 bg-[#4d253d] p-5 text-xs text-white">
                          <div className="grid gap-6 md:grid-cols-2">
                            {/* Ordered items breakdown */}
                            <div>
                              <h4 className="font-serif text-base font-semibold text-white mb-3">
                                Items Ordered ({order.items?.length || 0}):
                              </h4>
                              <div className="space-y-2.5">
                                {order.items?.map((it, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between rounded-lg border border-white/20 bg-[#582d46] p-3 shadow-xs"
                                  >
                                    <div className="flex items-center gap-3">
                                      <img
                                        src={it.product.image}
                                        alt={it.product.name}
                                        className="h-14 w-11 object-cover rounded border border-white/20"
                                      />
                                      <div>
                                        <p className="font-serif text-sm font-semibold text-white">
                                          {it.product.name}
                                        </p>
                                        <div className="text-[0.72rem] text-white/85 mt-0.5 space-x-2">
                                          <span>Size: <strong>{it.size}</strong></span>
                                          <span>&middot;</span>
                                          <span>Quantity: <strong>{it.quantity}</strong></span>
                                          <span>&middot;</span>
                                          <span>Unit Price: Rs. {it.product.price.toLocaleString('en-PK')}</span>
                                        </div>
                                      </div>
                                    </div>
                                    <strong className="text-sm text-white">
                                      Rs. {(it.product.price * it.quantity).toLocaleString('en-PK')}
                                    </strong>
                                  </div>
                                ))}
                              </div>

                              <div className="mt-4 rounded-lg bg-[#582d46] p-3.5 border border-white/20 space-y-1.5 text-white">
                                <div className="flex justify-between text-white/85">
                                  <span>Subtotal</span>
                                  <span>Rs. {order.subtotal?.toLocaleString('en-PK')}</span>
                                </div>
                                <div className="flex justify-between text-white/85">
                                  <span>Delivery Fee ({order.city})</span>
                                  <span>{order.delivery_fee === 0 ? 'Free' : `Rs. ${order.delivery_fee}`}</span>
                                </div>
                                <div className="flex justify-between font-bold text-sm text-white pt-2 border-t border-white/15">
                                  <span>Grand Total</span>
                                  <span>Rs. {order.total_amount?.toLocaleString('en-PK')}</span>
                                </div>
                                <div className="flex justify-between text-white font-semibold pt-1">
                                  <span>Half Payment Advance (Easypaisa / Bank)</span>
                                  <span>Rs. {halfAdvance.toLocaleString('en-PK')}</span>
                                </div>
                                <div className="flex justify-between text-white font-bold">
                                  <span>Remaining Half on COD</span>
                                  <span>Rs. {remainingCod.toLocaleString('en-PK')}</span>
                                </div>
                              </div>
                            </div>

                            {/* Customer & Delivery details */}
                            <div className="space-y-4">
                              <div className="rounded-lg border border-white/20 bg-[#582d46] p-4 shadow-xs">
                                <h4 className="font-serif text-base font-semibold text-white mb-3">
                                  Delivery &amp; Customer Information:
                                </h4>
                                <div className="space-y-2 leading-relaxed text-white">
                                  <div>
                                    <strong className="text-white/80">Customer Name:</strong>{' '}
                                    <span className="font-medium">{order.customer_name}</span>
                                  </div>
                                  <div>
                                    <strong className="text-white/80">Mobile Phone:</strong>{' '}
                                    <a href={`tel:${order.customer_phone}`} className="font-mono text-white underline">
                                      {order.customer_phone}
                                    </a>
                                  </div>
                                  {order.customer_email && (
                                    <div>
                                      <strong className="text-white/80">Email Address:</strong>{' '}
                                      <a href={`mailto:${order.customer_email}`} className="text-white underline">
                                        {order.customer_email}
                                      </a>
                                    </div>
                                  )}
                                  <div>
                                    <strong className="text-white/80">Destination City:</strong>{' '}
                                    <span className="font-medium">{order.city}</span>
                                  </div>
                                  <div>
                                    <strong className="text-white/80">Full Shipping Address:</strong>
                                    <div className="mt-1 rounded bg-[#4d253d] p-2.5 font-medium border border-white/15 text-white">
                                      {order.address}
                                    </div>
                                  </div>
                                  <div>
                                    <strong className="text-white/80">Payment Choice:</strong>{' '}
                                    <span className="font-medium uppercase">{order.payment_method}</span>
                                  </div>
                                  {order.notes && (
                                    <div>
                                      <strong className="text-white/80">Customer Notes:</strong>
                                      <div className="mt-1 rounded bg-[#4d253d] p-2.5 italic border border-white/15 text-white">
                                        &ldquo;{order.notes}&rdquo;
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleAcceptOrder(order)}
                                  className="inline-flex items-center gap-1.5 rounded bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition shadow-xs"
                                >
                                  <Check size={14} /> Accept &amp; Send Order Confirmed on WhatsApp
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleRejectOrder(order);
                                    window.open(buildRejectionWhatsAppUrl(order), '_blank', 'noopener,noreferrer');
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition shadow-xs"
                                >
                                  Reject &amp; Notify Customer
                                </button>
                                <a
                                  href={buildConfirmationWhatsAppUrl(order)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded bg-[#25D366] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1EBE5D] transition"
                                >
                                  WhatsApp Customer ({order.customer_phone})
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteOrder(order)}
                                  className="inline-flex items-center gap-1.5 rounded border border-white/25 bg-rose-700/80 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition"
                                >
                                  <Trash2 size={14} /> Delete Order
                                </button>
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

          {/* TAB 2: CUSTOMERS DATABASE */}
          {activeTab === 'customers' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-white">
                <thead className="border-b border-white/15 bg-[#4a2239] text-white">
                  <tr>
                    <th className="p-4 font-semibold uppercase tracking-wider">Customer</th>
                    <th className="p-4 font-semibold uppercase tracking-wider">Phone</th>
                    <th className="p-4 font-semibold uppercase tracking-wider">City</th>
                    <th className="p-4 font-semibold uppercase tracking-wider">Address</th>
                    <th className="p-4 font-semibold uppercase tracking-wider text-center">Orders</th>
                    <th className="p-4 font-semibold uppercase tracking-wider text-right">Total Spent</th>
                    <th className="p-4 font-semibold uppercase tracking-wider">Last Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/15">
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-white/80">
                        No customer records yet.
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((cust) => (
                      <tr key={cust.id} className="hover:bg-white/5">
                        <td className="p-4 font-medium text-white">
                          <div className="font-semibold text-sm">{cust.name}</div>
                          {cust.email && <div className="text-[0.7rem] text-white/80">{cust.email}</div>}
                        </td>
                        <td className="p-4 font-mono font-medium text-white">{cust.phone}</td>
                        <td className="p-4 font-medium">{cust.city}</td>
                        <td className="p-4 max-w-sm truncate text-white/85">{cust.address}</td>
                        <td className="p-4 text-center">
                          <span className="rounded-full bg-[#4d253d] border border-white/25 px-2.5 py-1 font-bold text-white">
                            {cust.total_orders}
                          </span>
                        </td>
                        <td className="p-4 text-right font-serif font-bold text-white text-sm">
                          Rs. {cust.total_spent?.toLocaleString('en-PK')}
                        </td>
                        <td className="p-4 text-white/85">
                          {new Date(cust.last_order_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: CUSTOM STITCHING REQUESTS */}
          {activeTab === 'custom_requests' && (
            <div className="divide-y divide-white/15">
              {filteredRequests.length === 0 ? (
                <div className="py-20 text-center text-white/85">
                  <Scissors size={40} className="mx-auto text-white/70 mb-3" />
                  <p className="font-serif text-2xl font-semibold text-white">No custom requests yet.</p>
                  <p className="mt-1 text-sm text-white/80">
                    Requests made in &ldquo;Design Your Own&rdquo; will be listed here with length, sleeves, and measurements.
                  </p>
                </div>
              ) : (
                filteredRequests.map((req) => (
                  <div key={req.id} className="p-5 sm:p-6 transition hover:bg-white/5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-bold text-white bg-[#4d253d] border border-white/25 px-2.5 py-0.5 rounded">
                            {req.request_number}
                          </span>
                          <span className="rounded-full bg-[#451d35] border border-white/25 px-2.5 py-0.5 text-xs font-semibold text-white">
                            {req.status}
                          </span>
                          <span className="text-xs text-white/80">
                            {new Date(req.created_at).toLocaleString()}
                          </span>
                        </div>
                        <h3 className="mt-1 font-serif text-xl font-semibold text-white">
                          {req.customer_name} &middot;{' '}
                          <a href={`tel:${req.phone}`} className="font-mono text-white underline">
                            {req.phone}
                          </a>
                        </h3>
                      </div>

                      <select
                        value={req.status}
                        onChange={(e) => handleUpdateCustomStatus(req.id, e.target.value)}
                        className="rounded border border-white/25 bg-[#4d253d] px-3 py-1.5 text-xs font-semibold text-white outline-none shadow-xs"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-white/20 bg-[#4d253d] p-4 text-xs sm:grid-cols-4">
                      <div>
                        <strong className="text-white/80 block">Length:</strong>
                        <span className="font-medium text-sm text-white">{req.length}</span>
                      </div>
                      <div>
                        <strong className="text-white/80 block">Sleeves:</strong>
                        <span className="font-medium text-sm text-white">{req.sleeves}</span>
                      </div>
                      <div>
                        <strong className="text-white/80 block">Size:</strong>
                        <span className="font-medium text-sm text-white">{req.size}</span>
                      </div>
                      <div>
                        <strong className="text-white/80 block">Colour:</strong>
                        <span className="font-medium text-sm text-white">{req.colour}</span>
                      </div>
                    </div>

                    {req.notes && (
                      <div className="mt-3 text-xs bg-[#4d253d] p-3 border border-white/20 rounded-lg">
                        <strong className="text-white/80 block mb-1">Customer Specifications / Notes:</strong>
                        <p className="text-white">{req.notes}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 4: DYNAMIC STORE CATALOG, PRICES, SALE, STOCK & PHOTOS */}
          {activeTab === 'products' && (
            <div className="p-4 sm:p-6 space-y-6">
              {/* Top Guide & Add Article Action */}
              <div className="rounded-xl border border-white/20 bg-[#4d253d] p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-[#582d46] border border-white/25 p-2.5 text-white shrink-0 mt-0.5">
                    <ShoppingBag size={20} />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-white">
                      Manage Articles, Names, Prices, Sale &amp; Stock
                    </h3>
                    <p className="mt-1 text-xs text-white/85 leading-relaxed max-w-2xl">
                      Click <strong>Edit Article</strong> on any outfit to change its name, photo, price, sale discount, description, or category directly. Use the 1-click stock button to mark outfits <strong>Out of Stock</strong> or back in stock — all updates go live immediately without touching code.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={openAddProductModal}
                  className="shrink-0 h-11 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 border border-white/30 text-white text-xs font-semibold flex items-center justify-center gap-2 transition shadow-sm"
                >
                  <Plus size={16} />
                  <span>Add New Article</span>
                </button>
              </div>

              {/* Category Filter Strip */}
              <div className="flex flex-wrap items-center gap-2">
                {SHOP_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatalogCategoryFilter(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition border ${
                      catalogCategoryFilter === cat
                        ? 'bg-[#451d35] border-white text-white shadow-xs'
                        : 'bg-[#4d253d] border-white/25 text-white/85 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Upload / Update Success Alert */}
              {uploadSuccessMsg && (
                <div className="rounded-lg bg-emerald-700/85 border border-white/25 p-3.5 text-xs text-white font-medium flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Check size={16} className="text-white" />
                    <span>{uploadSuccessMsg}</span>
                  </div>
                  <button onClick={() => setUploadSuccessMsg(null)} className="text-white hover:opacity-80 text-xs font-bold">
                    Dismiss
                  </button>
                </div>
              )}

              {/* Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {adminProducts
                  .filter((p) => {
                    const catOk =
                      catalogCategoryFilter === 'All' ||
                      matchesProductCategory(p.category, catalogCategoryFilter);
                    if (!catOk) return false;
                    if (!searchTerm) return true;
                    return `${p.name} ${p.category} ${p.description} ${p.badge || ''}`
                      .toLowerCase()
                      .includes(searchTerm.toLowerCase());
                  })
                  .map((product) => {
                    const overrides = getCatalogOverrides();
                    const isCustomized = Boolean(overrides[product.id]);
                    const isBase = PRODUCTS.some((b) => b.id === product.id);
                    const hasSale = Boolean(product.onSale && product.originalPrice && product.originalPrice > product.price);
                    const discountPct = hasSale && product.originalPrice
                      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                      : 0;

                    return (
                      <div
                        key={product.id}
                        className="rounded-xl border border-white/20 p-4 transition bg-[#4d253d] shadow-xs flex flex-col justify-between"
                      >
                        <div>
                          {/* Image preview with status badges */}
                          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#3e1a2f] mb-3 border border-white/20">
                            <img
                              src={product.image}
                              alt={product.name}
                              className={`h-full w-full object-cover transition ${product.outOfStock ? 'opacity-65 grayscale-[25%]' : ''}`}
                            />
                            <div className="absolute top-2 left-2 flex flex-col gap-1.5">
                              {product.outOfStock && (
                                <span className="bg-rose-700 border border-white/40 text-white text-[0.65rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded shadow-xs">
                                  Out of Stock
                                </span>
                              )}
                              {hasSale && (
                                <span className="bg-emerald-600 border border-white/40 text-white text-[0.65rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded shadow-xs">
                                  Sale {discountPct > 0 ? `-${discountPct}%` : ''}
                                </span>
                              )}
                              {product.badge && (
                                <span className="bg-[#451d35] border border-white/30 text-white text-[0.65rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-xs">
                                  {product.badge}
                                </span>
                              )}
                            </div>

                            {isCustomized && (
                              <span className="absolute bottom-2 right-2 bg-[#451d35]/90 border border-white/30 text-white text-[0.65rem] font-semibold px-2 py-0.5 rounded shadow-xs">
                                {isBase ? 'Edited Live' : 'Custom Article'}
                              </span>
                            )}
                          </div>

                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-[0.7rem] uppercase tracking-wider font-semibold text-white/80 block">
                                {product.category}
                              </span>
                              <h4 className="font-serif text-base font-bold text-white leading-snug">
                                {product.name}
                              </h4>
                            </div>
                            <div className="shrink-0 text-right bg-[#582d46] border border-white/20 px-2.5 py-1 rounded">
                              <span className="font-serif font-bold text-sm text-white block">
                                Rs. {product.price.toLocaleString('en-PK')}
                              </span>
                              {hasSale && product.originalPrice && (
                                <span className="text-[0.68rem] text-white/70 line-through block">
                                  Rs. {product.originalPrice.toLocaleString('en-PK')}
                                </span>
                              )}
                            </div>
                          </div>

                          <p className="mt-2 text-xs text-white/85 line-clamp-2">
                            {product.description}
                          </p>
                        </div>

                        {/* Manual Admin Action Controls */}
                        <div className="mt-4 pt-3 border-t border-white/15 flex flex-col gap-2">
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProductModal(product)}
                              className="h-9 rounded-lg bg-[#451d35] border border-white/35 hover:bg-[#38152a] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                            >
                              <Edit3 size={14} /> Edit Article
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleOutOfStock(product)}
                              className={`h-9 rounded-lg border border-white/30 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                                product.outOfStock
                                  ? 'bg-emerald-600 hover:bg-emerald-700'
                                  : 'bg-amber-700/85 hover:bg-amber-700'
                              }`}
                            >
                              {product.outOfStock ? (
                                <>
                                  <CheckCircle2 size={14} /> Restock
                                </>
                              ) : (
                                <>
                                  <Ban size={14} /> Out of Stock
                                </>
                              )}
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <label className="h-9 rounded-lg bg-[#582d46] border border-white/25 hover:bg-[#38152a] text-white text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition">
                              <Camera size={14} />
                              <span>Change Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    handleProductPhotoUpload(product, file);
                                  }
                                }}
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product)}
                              className="h-9 rounded-lg bg-rose-700/80 border border-white/25 hover:bg-rose-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition"
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>

                          {isCustomized && isBase && (
                            <button
                              type="button"
                              onClick={() => handleResetProduct(product.id)}
                              className="w-full h-8 rounded text-[0.7rem] font-medium text-white/85 hover:text-white transition flex items-center justify-center gap-1"
                            >
                              <RotateCcw size={12} /> Reset to Default Details
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sync Across Devices Modal */}
      {isSyncModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs text-white">
          <div className="relative w-full max-w-lg rounded-2xl bg-[#582d46] p-6 sm:p-8 shadow-2xl border border-white/25 max-h-[90vh] overflow-y-auto text-white">
            <div className="flex items-center justify-between pb-4 border-b border-white/15">
              <div className="flex items-center gap-2">
                <div className="rounded-full bg-emerald-700 p-2 text-white">
                  <Smartphone size={20} />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-white">
                    Sync with Mobile / Other Devices
                  </h3>
                  <p className="text-xs text-white/85">
                    Easily share and view your customer orders on any device
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsSyncModalOpen(false);
                  setImportStatus(null);
                }}
                className="rounded-full p-1.5 text-white hover:bg-white/15 transition"
              >
                ✕
              </button>
            </div>

            {importStatus && (
              <div className="mt-4 rounded-lg bg-emerald-700/80 border border-white/25 p-3 text-xs text-white font-medium">
                {importStatus}
              </div>
            )}

            <div className="mt-6 space-y-6 text-xs text-white">
              {/* Method 1: 1-Click Sync Link */}
              <div className="rounded-xl border border-white/25 bg-[#4d253d] p-4">
                <div className="flex items-center gap-2 font-semibold text-white mb-1 text-sm">
                  <Share2 size={16} className="text-white" />
                  <span>Option 1: 1-Click Mobile Sync Link (Recommended)</span>
                </div>
                <p className="text-white/85 mb-3 leading-relaxed">
                  Generate a direct link that bundles all current orders. Send this link to your phone via WhatsApp or email, open it on your phone, and all orders will instantly appear!
                </p>
                <button
                  onClick={generateSyncLink}
                  className="w-full h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 border border-white/25 text-white font-semibold flex items-center justify-center gap-2 transition shadow-xs"
                >
                  {copiedLink ? <Check size={16} /> : <Copy size={16} />}
                  <span>{copiedLink ? 'Sync Link Copied to Clipboard!' : 'Copy Mobile Sync Link'}</span>
                </button>
              </div>

              {/* Method 2: Backup File Download / Upload */}
              <div className="rounded-xl border border-white/25 bg-[#4d253d] p-4 space-y-3">
                <div className="flex items-center gap-2 font-semibold text-white text-sm">
                  <Download size={16} className="text-white" />
                  <span>Option 2: Backup File (JSON)</span>
                </div>
                <p className="text-white/85 leading-relaxed">
                  Save a permanent copy of your database to your device, or restore orders from a previous backup file.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={downloadBackupJSON}
                    className="h-10 rounded-lg border border-white/25 bg-[#582d46] text-white font-medium hover:bg-[#38152a] transition flex items-center justify-center gap-1.5"
                  >
                    <Download size={14} /> Download Backup
                  </button>
                  <label className="h-10 rounded-lg border border-white/25 bg-[#582d46] text-white font-medium hover:bg-[#38152a] transition flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload size={14} /> Restore File
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Method 3: Paste Data */}
              <div className="rounded-xl border border-white/25 bg-[#4d253d] p-4 space-y-2.5">
                <div className="font-semibold text-white text-sm">
                  Option 3: Paste Backup Code
                </div>
                <textarea
                  rows={2}
                  value={pasteDataInput}
                  onChange={(e) => setPasteDataInput(e.target.value)}
                  placeholder="Paste JSON orders backup text here..."
                  className="w-full rounded-lg border border-white/25 bg-[#582d46] p-2 font-mono text-[0.7rem] text-white placeholder:text-white/60 outline-none focus:border-white"
                />
                <button
                  onClick={handlePasteImport}
                  disabled={!pasteDataInput.trim()}
                  className="w-full h-9 rounded-lg bg-[#451d35] border border-white/30 hover:bg-[#38152a] disabled:opacity-40 text-white font-medium transition"
                >
                  Import Pasted Data
                </button>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/15 flex justify-end">
              <button
                onClick={() => {
                  setIsSyncModalOpen(false);
                  setImportStatus(null);
                }}
                className="px-4 py-2 rounded-lg bg-[#4d253d] border border-white/25 hover:bg-[#38152a] text-white font-medium text-xs transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {isChangePasswordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs text-white">
          <div className="relative w-full max-w-md rounded-2xl bg-[#582d46] p-6 sm:p-8 shadow-2xl border border-white/25 text-white">
            <div className="flex items-center justify-between pb-4 border-b border-white/15">
              <div className="flex items-center gap-2.5">
                <div className="rounded-full bg-[#4d253d] border border-white/25 p-2 text-white">
                  <KeyRound size={20} />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-white">
                    Change Admin Password
                  </h3>
                  <p className="text-xs text-white/85">
                    Enter your previous password and choose a new password
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsChangePasswordOpen(false);
                  setPasswordChangeError('');
                }}
                className="rounded-full p-1.5 text-white hover:bg-white/15 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  Previous Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter your current password"
                  value={prevPasswordInput}
                  onChange={(e) => setPrevPasswordInput(e.target.value)}
                  className="w-full h-11 rounded-lg border border-white/25 bg-[#4d253d] px-3.5 text-sm text-white placeholder:text-white/60 outline-none focus:border-white transition"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  New Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter your new password"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="w-full h-11 rounded-lg border border-white/25 bg-[#4d253d] px-3.5 text-sm text-white placeholder:text-white/60 outline-none focus:border-white transition"
                />
              </div>

              {passwordChangeError && (
                <div className="rounded-lg bg-rose-800/80 border border-white/25 p-2.5 text-xs text-white font-medium">
                  {passwordChangeError}
                </div>
              )}

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsChangePasswordOpen(false);
                    setPasswordChangeError('');
                  }}
                  className="h-11 px-4 rounded-lg border border-white/30 bg-[#4d253d] text-xs font-semibold text-white hover:bg-[#38152a] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingPassword}
                  className="h-11 flex-1 rounded-lg bg-[#451d35] border border-white/30 hover:bg-[#38152a] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-xs disabled:opacity-50"
                >
                  <Check size={15} />
                  {isSavingPassword ? 'Saving...' : 'Save Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Add / Edit Article Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs text-white">
          <div className="relative w-full max-w-xl rounded-2xl bg-[#582d46] p-6 sm:p-7 shadow-2xl border border-white/25 max-h-[92vh] overflow-y-auto text-white">
            <div className="flex items-center justify-between pb-4 border-b border-white/15">
              <div className="flex items-center gap-2.5">
                <div className="rounded-full bg-[#4d253d] border border-white/25 p-2 text-white">
                  <Tag size={18} />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-white">
                    {editingProduct ? 'Edit Article Details' : 'Add New Store Article'}
                  </h3>
                  <p className="text-xs text-white/85">
                    Update name, photo, price, sale, stock status, and description
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="rounded-full p-1.5 text-white hover:bg-white/15 transition"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProductForm} className="mt-5 space-y-4 text-xs text-white">
              {/* Image Preview + Upload */}
              <div className="flex flex-col sm:flex-row gap-4 items-start rounded-xl border border-white/20 bg-[#4d253d] p-4">
                <div className="w-24 aspect-[3/4] rounded-lg overflow-hidden bg-[#3e1a2f] border border-white/25 shrink-0">
                  <img
                    src={formImage || '/frock-magenta.jpeg'}
                    alt="Article preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 w-full space-y-2.5">
                  <label className="block font-semibold text-white">Article Photo</label>
                  <label className="inline-flex h-9 px-4 rounded-lg bg-[#451d35] border border-white/30 hover:bg-[#38152a] text-white font-semibold items-center gap-2 cursor-pointer transition">
                    <Camera size={14} />
                    <span>Upload Photo from Device</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleModalImageUpload(file);
                      }}
                    />
                  </label>
                  <div>
                    <input
                      type="text"
                      value={formImage}
                      onChange={(e) => setFormImage(e.target.value)}
                      placeholder="Or paste photo URL / path (e.g. /frock-magenta.jpeg)"
                      className="w-full h-9 rounded-lg border border-white/25 bg-[#582d46] px-3 text-xs text-white placeholder:text-white/55 outline-none focus:border-white"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Article Name + Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-white mb-1">Article Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Gul-e-Rani Magenta Frock"
                    className="w-full h-10 rounded-lg border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/55 outline-none focus:border-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-white mb-1">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full h-10 rounded-lg border border-white/25 bg-[#4d253d] px-3 text-sm text-white outline-none focus:border-white"
                  >
                    {SHOP_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pricing & Sale Section */}
              <div className="rounded-xl border border-white/20 bg-[#4d253d] p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-semibold text-white mb-1">
                      {formOnSale ? 'Sale Price (Rs.) *' : 'Price (Rs.) *'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full h-10 rounded-lg border border-white/25 bg-[#582d46] px-3 text-sm text-white outline-none focus:border-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-white mb-1">Badge / Tag (Optional)</label>
                    <input
                      type="text"
                      value={formBadge}
                      onChange={(e) => setFormBadge(e.target.value)}
                      placeholder="e.g. New Arrival, Bestseller, Limited"
                      className="w-full h-10 rounded-lg border border-white/25 bg-[#582d46] px-3 text-sm text-white placeholder:text-white/55 outline-none focus:border-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-white">
                    <input
                      type="checkbox"
                      checked={formOnSale}
                      onChange={(e) => setFormOnSale(e.target.checked)}
                      className="h-4 w-4 accent-emerald-500 rounded"
                    />
                    <span>Put Article on Sale</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-white">
                    <input
                      type="checkbox"
                      checked={formOutOfStock}
                      onChange={(e) => setFormOutOfStock(e.target.checked)}
                      className="h-4 w-4 accent-rose-500 rounded"
                    />
                    <span>Mark Out of Stock</span>
                  </label>
                </div>

                {formOnSale && (
                  <div className="pt-1">
                    <label className="block font-semibold text-white mb-1">
                      Original Price Before Sale (Rs.) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required={formOnSale}
                      value={formOriginalPrice}
                      onChange={(e) => setFormOriginalPrice(e.target.value)}
                      placeholder="e.g. 4000 (must be higher than sale price)"
                      className="w-full h-10 rounded-lg border border-white/25 bg-[#582d46] px-3 text-sm text-white placeholder:text-white/55 outline-none focus:border-white"
                    />
                    {Number(formOriginalPrice) > Number(formPrice) && Number(formPrice) > 0 && (
                      <p className="mt-1 text-[0.7rem] text-emerald-300 font-medium">
                        Discount Preview: {Math.round(((Number(formOriginalPrice) - Number(formPrice)) / Number(formOriginalPrice)) * 100)}% OFF
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block font-semibold text-white mb-1">Article Description</label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Describe fabric, stitching, flare, sleeves, or styling..."
                  className="w-full rounded-lg border border-white/25 bg-[#4d253d] p-3 text-xs text-white placeholder:text-white/55 outline-none focus:border-white"
                />
              </div>

              {productFormError && (
                <div className="rounded-lg bg-rose-800/85 border border-white/25 p-2.5 text-xs text-white font-medium">
                  {productFormError}
                </div>
              )}

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="h-11 px-5 rounded-lg border border-white/30 bg-[#4d253d] text-xs font-semibold text-white hover:bg-[#38152a] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingProduct}
                  className="h-11 flex-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 border border-white/30 text-white text-xs font-semibold flex items-center justify-center gap-2 transition shadow-xs disabled:opacity-50"
                >
                  <Check size={15} />
                  {isSavingProduct ? 'Saving...' : editingProduct ? 'Save Changes Live' : 'Publish New Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
