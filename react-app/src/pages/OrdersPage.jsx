import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function OrdersPage() {
  const { authFetch } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/orders');
      if (res.ok) {
        const ordersData = await res.json();
        const safeOrders = ordersData || [];

        const enrichedOrders = await Promise.all(safeOrders.map(async (order) => {
          try {
            const restRes = await authFetch(`/api/restaurants/${order.restaurantId}`);
            const restData = await restRes.json();
            
            const menuRes = await authFetch(`/api/restaurants/${order.restaurantId}/products`);
            const menuData = await menuRes.json();

            const productNames = (order.productIds || []).map(id => {
              const product = menuData.find(p => p.id === id);
              return product ? (product.name || product.title || 'Unnamed Item') : 'Unknown Item';
            });

            return {
              ...order,
              restaurantName: restData.name || restData.title || order.restaurantId,
              productNames: productNames
            };
          } catch (err) {
  
            return { 
              ...order, 
              restaurantName: order.restaurantId, 
              productNames: order.productIds 
            };
          }
        }));

        setOrders(enrichedOrders);
      } else {
        setError('Could not load orders.');
      }
    } catch {
      setError('Connection error.');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await authFetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchOrders();
      } else {
        alert('Failed to update order status');
      }
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <main className="auth-main" style={{ paddingTop: '80px' }}>
        <div className="container" style={{ maxWidth: '700px' }}>
          <h1 style={{ marginBottom: '24px', color: 'var(--text-primary)' }}>My Orders</h1>

          {loading && (
            <div style={{ color: 'var(--text-muted)' }}>Loading orders…</div>
          )}

          {error && (
            <div className="alert alert-error">{error}</div>
          )}

          {!loading && !error && orders.length === 0 && (
            <div style={{ color: 'var(--text-muted)' }}>
              <p>You haven't placed any orders yet.</p>
              <button className="btn btn-primary" style={{ marginTop: '12px' }} onClick={() => navigate('/')}>
                Browse Restaurants
              </button>
            </div>
          )}

          {!loading && orders.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map(order => (
                <OrderCard 
                  key={order.id} 
                  order={order} 
                  onUpdateStatus={updateOrderStatus} 
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function OrderCard({ order, onUpdateStatus }) {
  const statusColors = {
    pending:   { bg: 'rgba(255,193,7,0.12)',  color: '#ffc107' },
    confirmed: { bg: 'rgba(33,150,243,0.12)', color: '#2196f3' },
    delivered: { bg: 'rgba(76,175,80,0.12)',  color: '#4caf50' },
    cancelled: { bg: 'rgba(244,67,54,0.12)',  color: '#f44336' },
  };

  const style = statusColors[order.status] || statusColors.pending;

  return (
    <div className="card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Order #{order.id.slice(0, 8)}
        </span>
        <span style={{
          fontSize: '0.78rem',
          fontWeight: 600,
          padding: '4px 10px',
          borderRadius: '20px',
          background: style.bg,
          color: style.color,
        }}>
          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </span>
      </div>

      <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
        <p><strong style={{ color: 'var(--text-primary)' }}>Restaurant:</strong> {order.restaurantName}</p>
        
        <div style={{ marginTop: '8px' }}>
          <strong style={{ color: 'var(--text-primary)' }}>Items Ordered:</strong>
          <ul style={{ margin: '4px 0 12px 20px', padding: 0 }}>
            {order.productNames && order.productNames.length > 0 ? (
              order.productNames.map((name, index) => (
                <li key={index}>{name}</li>
              ))
            ) : (
              <li>No items</li>
            )}
          </ul>
        </div>

        {order.status === 'pending' && (
          <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => onUpdateStatus(order.id, 'delivered')}
              style={{ background: '#4caf50', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
            >
              Mark as Delivered
            </button>
            <button 
              onClick={() => onUpdateStatus(order.id, 'cancelled')}
              style={{ background: '#f44336', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
            >
              Cancel Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}