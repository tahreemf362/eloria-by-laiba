import {
  collection,
  doc,
  setDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Order, Customer, CustomRequest, Product } from '../types';
import {
  CatalogOverride,
  getCatalogOverrides,
  setCatalogOverridesCache,
} from '../data/products';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Save Order to Cloud Firestore
export async function saveOrderToCloud(order: Order): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    const orderDocRef = doc(db, 'orders', order.id);
    const payload: Record<string, unknown> = {
      ...order,
      created_at: order.created_at || new Date().toISOString(),
    };
    if (order.user_id) {
      payload.user_id = order.user_id;
    } else {
      delete payload.user_id;
    }
    await setDoc(orderDocRef, payload);

    // Also update/create customer document in Cloud Firestore
    const custId = order.customer_id || 'cust_' + order.customer_phone.replace(/\D/g, '');
    const custDocRef = doc(db, 'customers', custId);
    await setDoc(
      custDocRef,
      {
        id: custId,
        name: order.customer_name,
        phone: order.customer_phone,
        email: order.customer_email || '',
        city: order.city,
        address: order.address,
        total_orders: 1,
        total_spent: order.total_amount,
        created_at: order.created_at || new Date().toISOString(),
        last_order_at: order.created_at || new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Fetch all orders from Cloud Firestore
export async function fetchOrdersFromCloud(): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path));
    const snapshot = await getDocs(q);
    const orders: Order[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      orders.push({
        id: docSnap.id,
        order_number: data.order_number,
        user_id: data.user_id || undefined,
        customer_id: data.customer_id,
        customer_name: data.customer_name,
        customer_phone: data.customer_phone,
        customer_email: data.customer_email || '',
        city: data.city,
        address: data.address,
        payment_method: data.payment_method,
        notes: data.notes || '',
        items: data.items || [],
        subtotal: Number(data.subtotal) || 0,
        delivery_fee: Number(data.delivery_fee) || 0,
        total_amount: Number(data.total_amount) || 0,
        status: data.status || 'Pending',
        created_at: data.created_at || new Date().toISOString(),
      });
    });

    orders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return orders;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// Fetch orders belonging to a signed-in customer account
export async function fetchOrdersForUserFromCloud(userId: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), where('user_id', '==', userId));
    const snapshot = await getDocs(q);
    const orders: Order[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      orders.push({
        id: docSnap.id,
        order_number: data.order_number,
        user_id: data.user_id,
        customer_id: data.customer_id,
        customer_name: data.customer_name,
        customer_phone: data.customer_phone,
        customer_email: data.customer_email || '',
        city: data.city,
        address: data.address,
        payment_method: data.payment_method,
        notes: data.notes || '',
        items: data.items || [],
        subtotal: Number(data.subtotal) || 0,
        delivery_fee: Number(data.delivery_fee) || 0,
        total_amount: Number(data.total_amount) || 0,
        status: data.status || 'Pending',
        created_at: data.created_at || new Date().toISOString(),
      });
    });
    orders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return orders;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// Update order status in Cloud Firestore
export async function updateOrderStatusInCloud(orderId: string, status: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const orderDocRef = doc(db, 'orders', orderId);
    await updateDoc(orderDocRef, { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Delete order from Cloud Firestore
export async function deleteOrderFromCloud(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const orderDocRef = doc(db, 'orders', orderId);
    await deleteDoc(orderDocRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Save Custom Tailoring Request to Cloud Firestore
export async function saveCustomRequestToCloud(req: CustomRequest): Promise<void> {
  const path = `custom_requests/${req.id}`;
  try {
    const reqDocRef = doc(db, 'custom_requests', req.id);
    await setDoc(reqDocRef, {
      ...req,
      created_at: req.created_at || new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Fetch Custom Requests from Cloud Firestore
export async function fetchCustomRequestsFromCloud(): Promise<CustomRequest[]> {
  const path = 'custom_requests';
  try {
    const snapshot = await getDocs(collection(db, path));
    const requests: CustomRequest[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      requests.push({
        id: docSnap.id,
        request_number: data.request_number,
        customer_name: data.customer_name,
        phone: data.phone,
        email: data.email || '',
        length: data.length,
        sleeves: data.sleeves,
        size: data.size,
        colour: data.colour,
        notes: data.notes || '',
        status: data.status || 'Pending',
        created_at: data.created_at || new Date().toISOString(),
      });
    });
    requests.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return requests;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// Fetch Customers from Cloud Firestore
export async function fetchCustomersFromCloud(): Promise<Customer[]> {
  const path = 'customers';
  try {
    const snapshot = await getDocs(collection(db, path));
    const customers: Customer[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      customers.push({
        id: docSnap.id,
        name: data.name,
        phone: data.phone,
        email: data.email || '',
        city: data.city,
        address: data.address,
        total_orders: Number(data.total_orders) || 1,
        total_spent: Number(data.total_spent) || 0,
        created_at: data.created_at || new Date().toISOString(),
        last_order_at: data.last_order_at || new Date().toISOString(),
      });
    });
    return customers;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// Sync Dynamic Product Catalog Overrides from Cloud Firestore
export async function syncCatalogFromCloud(): Promise<void> {
  const path = 'products';
  try {
    const snapshot = await getDocs(collection(db, path));
    if (snapshot.empty) return;
    const merged: Record<number, CatalogOverride> = { ...getCatalogOverrides() };
    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as CatalogOverride;
      const numericId = Number(data.id ?? docSnap.id);
      if (!isNaN(numericId)) {
        merged[numericId] = { ...data, id: numericId };
      }
    });
    setCatalogOverridesCache(merged);
  } catch (error) {
    console.warn('Catalog cloud sync notice:', error);
  }
}

// Save Dynamic Product Override / New Product to Cloud Firestore
export async function saveProductCatalogToCloud(product: Product): Promise<void> {
  const docId = String(product.id);
  const path = `products/${docId}`;
  try {
    const cleanPayload: Record<string, unknown> = {
      id: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.price) || 0,
      onSale: Boolean(product.onSale),
      outOfStock: Boolean(product.outOfStock),
      image: product.image,
      description: product.description || '',
      customisable: product.customisable ?? true,
      isCustomAdded: Boolean(product.isCustomAdded),
      deleted: false,
      updated_at: new Date().toISOString(),
    };
    if (product.originalPrice && product.originalPrice > 0) {
      cleanPayload.originalPrice = Number(product.originalPrice);
    }
    if (product.badge !== undefined) {
      cleanPayload.badge = product.badge;
    }
    await setDoc(doc(db, 'products', docId), cleanPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Mark Product Deleted or Delete Override in Cloud Firestore
export async function deleteProductCatalogInCloud(productId: number, isBaseProduct: boolean): Promise<void> {
  const docId = String(productId);
  const path = `products/${docId}`;
  try {
    if (isBaseProduct) {
      await setDoc(doc(db, 'products', docId), { id: productId, deleted: true, updated_at: new Date().toISOString() }, { merge: true });
    } else {
      await deleteDoc(doc(db, 'products', docId));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Reset Product Override in Cloud Firestore
export async function resetProductCatalogInCloud(productId: number): Promise<void> {
  const docId = String(productId);
  const path = `products/${docId}`;
  try {
    await deleteDoc(doc(db, 'products', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Fetch Admin Password from Cloud Firestore
export async function fetchAdminPasswordFromCloud(): Promise<string | null> {
  try {
    const docRef = doc(db, 'settings', 'admin_config');
    const snap = await getDoc(docRef);
    if (snap.exists() && snap.data().passcode) {
      return String(snap.data().passcode);
    }
    return null;
  } catch {
    return null;
  }
}

// Save Admin Password to Cloud Firestore
export async function saveAdminPasswordToCloud(newPasscode: string): Promise<void> {
  const path = 'settings/admin_config';
  try {
    const docRef = doc(db, 'settings', 'admin_config');
    await setDoc(
      docRef,
      {
        passcode: newPasscode,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
