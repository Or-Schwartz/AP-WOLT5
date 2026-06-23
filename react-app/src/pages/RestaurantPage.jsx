import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './RestaurantPage.css';

export default function RestaurantPage() {
  const { id } = useParams();
  const { authFetch } = useAuth();
  
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRestaurantData = async () => {
      try {
        const res = await authFetch(`/api/restaurants/${id}`);
        
        if (res.ok) {
          const data = await res.json();
          setRestaurant(data);
        } else {
          setError('Restaurant not found.');
        }
      } catch (err) {
        setError('Network error.');
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurantData();
  }, [id, authFetch]);

  if (loading) return <div className="loading">Loading menu...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!restaurant) return null;

  return (
    <div className="restaurant-page">
      <div className="restaurant-header">
        {restaurant.image && (
    <img 
        src={`http://localhost:3000${restaurant.image}`} 
        alt={restaurant.name} 
        style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', borderRadius: '8px' }} 
    />
)}
        <div className="restaurant-info">
          <h1>{restaurant.name}</h1>
          <p className="category-tag">{restaurant.category}</p>
          <p className="address">{restaurant.address}</p>
        </div>
      </div>

      <div className="menu-section">
        <h2>Menu</h2>
        <p>Menu items will go here...</p>
      </div>
    </div>
  );
}