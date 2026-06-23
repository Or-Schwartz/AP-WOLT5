import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import BASE_URL from '../utils/api';
import './RestaurantMenuPage.css';

export default function RestaurantMenuPage() {
  const { restaurantId } = useParams();
  const { authFetch, user } = useAuth();
  const navigate = useNavigate();
  
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Cart state
  const [cart, setCart] = useState([]);
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    fetchRestaurantAndMenu();
  }, [restaurantId]);

  const fetchRestaurantAndMenu = async () => {
    setLoading(true);
    try {
      const restaurantRes = await authFetch(`/api/restaurants/${restaurantId}`);
      if (restaurantRes.ok) {
        const restaurantData = await restaurantRes.json();
        setRestaurant(restaurantData);

        const menuRes = await authFetch(`/api/restaurants/${restaurantId}/products`);
        if (menuRes.ok) {
          const menuData = await menuRes.json();
          setMenuItems(menuData || []);
        }
      } else {
        setError('Could not load restaurant.');
      }
    } catch {
      setError('Connection error.');
    } finally {
      setLoading(false);
    }
  };

  // Safe checks for roles
  const isOwner = String(user?.role).trim().toLowerCase() === 'restaurant_owner' && restaurant?.ownerId === user?.id;
  const isCustomer = String(user?.role).trim().toLowerCase() === 'customer';

  // --- Delete Functions ---

  // Delete the entire restaurant
  const handleDeleteRestaurant = async () => {
    if (!window.confirm("Are you sure you want to delete this restaurant? This cannot be undone.")) return;
    
    try {
      const res = await authFetch(`/api/restaurants/${restaurantId}`, { 
        method: 'DELETE' 
      });
      
      if (res.ok) {
        navigate('/'); 
      } else {
        alert("Failed to delete restaurant. Are you the owner?");
      }
    } catch (err) {
      console.error("Error deleting restaurant:", err);
    }
  };

  // Delete a specific product from the menu
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const res = await authFetch(`/api/restaurants/${restaurantId}/products/${productId}`, { 
        method: 'DELETE' 
      });
      
      if (res.ok) {
        // Remove the deleted item from the state to update UI immediately
        setMenuItems(prevItems => prevItems.filter(p => p.id !== productId));
      } else {
        alert("Failed to delete product. Are you the owner?");
      }
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  // --- Cart Functions ---

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) {
        return prev.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === itemId);
      if (existing?.quantity === 1) {
        return prev.filter(c => c.id !== itemId);
      }
      return prev.map(c => c.id === itemId ? { ...c, quantity: c.quantity - 1 } : c);
    });
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setOrderLoading(true);
    try {
      const productIds = cart.flatMap(item => Array(item.quantity).fill(item.id));
      const res = await authFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ restaurantId, productIds }),
      });

      if (res.ok) {
        setCart([]);
        setOrderSuccess(true);
        setTimeout(() => setOrderSuccess(false), 3000);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to place order');
      }
    } catch {
      setError('Connection error.');
    } finally {
      setOrderLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <main className="menu-main">
          <div className="container">
            <div className="menu-loading">
              <div className="spinner" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--accent)', width: 32, height: 32, borderWidth: 3 }} />
              <span>Loading menu…</span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <main className="menu-main">
          <div className="container">
            <div className="menu-error">
              <p>{error}</p>
              <button className="btn btn-primary" onClick={() => navigate('/')}>
                Back to Restaurants
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Navbar />

      <main className="menu-main">
        <div className="container">
          <div className="menu-header">
            <button className="btn-back" onClick={() => navigate('/')}>
              ← Back
            </button>

            {/* Render Delete Restaurant button only for the owner */}
            {isOwner && (
              <button className="btn-delete" onClick={handleDeleteRestaurant}>
                Delete Restaurant
              </button>
            )}
          </div>

          {restaurant && (
            <section className="restaurant-info">
              {restaurant.imageUrl && (
                <div className="restaurant-banner">
                  <img src={`${BASE_URL}${restaurant.imageUrl}`} alt={restaurant.name} />
                </div>
              )}
              <div className="restaurant-details">
                <h1 className="restaurant-name">{restaurant.name}</h1>
                {restaurant.category && (
                  <span className="restaurant-category">{restaurant.category}</span>
                )}
                {restaurant.address && (
                  <span className="restaurant-address">📍 {restaurant.address}</span>
                )}
                {restaurant.description && (
                  <p className="restaurant-description">{restaurant.description}</p>
                )}
              </div>
            </section>
          )}

          <div className="menu-layout">
            <section className="menu-section">
              <div className="menu-section-header">
                <h2 className="menu-title">Menu</h2>
                {isOwner && (
                  <button className="btn btn-primary btn-add-product" onClick={() => navigate(`/restaurant/${restaurantId}/add-product`)}>
                    + Add Product
                  </button>
                )}
              </div>

              {menuItems.length === 0 ? (
                <div className="menu-empty">
                  <p>No items on the menu yet.</p>
                  {isOwner && (
                    <button className="btn btn-primary" onClick={() => navigate(`/restaurant/${restaurantId}/add-product`)}>
                      Add the first product
                    </button>
                  )}
                </div>
              ) : (
                <div className="menu-items-grid">
                  {menuItems.map(item => (
                    <MenuItem 
                      key={item.id} 
                      item={item} 
                      isCustomer={isCustomer}
                      isOwner={isOwner}
                      onAdd={addToCart} 
                      onDelete={handleDeleteProduct}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Cart - only visible to customers */}
            {isCustomer && (
              <aside className="cart-panel">
                <h2 className="cart-title">Your Order</h2>

                {orderSuccess && (
                  <div className="alert alert-success" style={{ marginBottom: '12px' }}>
                    ✓ Order placed successfully!
                  </div>
                )}

                {cart.length === 0 ? (
                  <p className="cart-empty">Add items from the menu to start your order.</p>
                ) : (
                  <>
                    <ul className="cart-items">
                      {cart.map(item => (
                        <li key={item.id} className="cart-item">
                          <div className="cart-item-info">
                            <span className="cart-item-name">{item.name}</span>
                            <span className="cart-item-price">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                          <div className="cart-item-controls">
                            <button className="cart-qty-btn" onClick={() => removeFromCart(item.id)}>−</button>
                            <span className="cart-qty">{item.quantity}</span>
                            <button className="cart-qty-btn" onClick={() => addToCart(item)}>+</button>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <div className="cart-total">
                      <span>Total</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>

                    <button
                      className="btn btn-primary btn-full"
                      onClick={handlePlaceOrder}
                      disabled={orderLoading}
                      style={{ marginTop: '12px' }}
                    >
                      {orderLoading ? 'Placing order...' : `Place Order (${cartCount} item${cartCount !== 1 ? 's' : ''})`}
                    </button>
                  </>
                )}
              </aside>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function MenuItem({ item, isCustomer, isOwner, onAdd, onDelete }) {
  return (
    <div className="menu-item card">
      {item.image && (
        <div className="menu-item-img-wrap">
          <img src={item.image} alt={item.name} className="menu-item-img" />
        </div>
      )}
      <div className="menu-item-body">
        <h3 className="menu-item-name">{item.name}</h3>
        {item.description && (
          <p className="menu-item-description">{item.description}</p>
        )}
        <div className="menu-item-footer">
          {item.price && (
            <span className="menu-item-price">${item.price.toFixed(2)}</span>
          )}
          {item.category && (
            <span className="menu-item-category">{item.category}</span>
          )}
          
          <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
            {isCustomer && (
              <button className="btn btn-primary btn-add-to-cart" onClick={() => onAdd(item)}>
                + Add
              </button>
            )}
            
            {/* Delete Product Button (Owner Only) */}
            {isOwner && (
              <button className="btn-delete-product" onClick={() => onDelete(item.id)}>
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}