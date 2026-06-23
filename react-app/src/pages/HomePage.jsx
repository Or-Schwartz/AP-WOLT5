import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';
import { Link } from 'react-router-dom';

export default function HomePage() {
  const { authFetch, user } = useAuth();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/restaurants');
      if (res.ok) {
        const data = await res.json();
        setRestaurants(data);
      } else {
        setError('Could not load restaurants.');
      }
    } catch {
      setError('Connection error.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  // 1. Extract unique categories dynamically from fetched data
  const categories = ['All', ...new Set(restaurants.map(r => r.category).filter(Boolean))];

  // 2. Search results (active only when the user types)
  const searchResults = restaurants.filter(r => {
    return !searchQuery || 
      r.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      r.category?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // 3. Promoted restaurants (filtering by isPromoted or category name)
  const promotedRestaurants = restaurants.filter(r => r.isPromoted === true || r.category?.toLowerCase() === 'promoted');
  
  // 4. Nearby restaurants - filtered by the selected category buttons
  const nearbyRestaurants = restaurants.filter(r => {
    return selectedCategory === 'All' || r.category === selectedCategory;
  });

  return (
    <div className="page-wrapper">
      <Navbar onSearch={handleSearch} />

      <main className="home-main">
        <div className="container">
          
          <section className="home-hero">
            <h1 className="hero-title">
              {user ? `Hey ${user.displayName} 👋` : 'Hungry?'}
            </h1>
            <p className="hero-subtitle">
              {searchQuery
                ? `Showing results for "${searchQuery}"`
                : 'Discover restaurants near you'}
            </p>
          </section>

          {loading ? (
            <div className="home-loading">
              <div className="spinner" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--accent)', width: 32, height: 32, borderWidth: 3 }} />
              <span>Loading restaurants…</span>
            </div>
          ) : error ? (
            <div className="home-error">{error}</div>
          ) : (
            <>
              {searchQuery ? (
                /* Search results view */
                <section className="search-results-section">
                  {searchResults.length === 0 ? (
                    <div className="home-empty">
                      <p>No results for "{searchQuery}"</p>
                    </div>
                  ) : (
                    <div className="restaurants-grid">
                      {searchResults.map(restaurant => (
                        <RestaurantCard 
                          key={restaurant.id} 
                          restaurant={restaurant} 
                          onNavigate={() => navigate(`/restaurant/${restaurant.id}`)} 
                        />
                      ))}
                    </div>
                  )}
                </section>
              ) : (
                /* Standard home page view (like Wolt layout) */
                <div className="wolt-categories-layout">
                  
                  {/* Category filter buttons for nearby restaurants */}
                  {categories.length > 1 && (
                    <section className="category-filters">
                      {categories.map(category => (
                        <button
                          key={category}
                          className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                          onClick={() => setSelectedCategory(category)}
                        >
                          {category}
                        </button>
                      ))}
                    </section>
                  )}
                  
                  {/* Horizontal slider - Promoted restaurants */}
                  {promotedRestaurants.length > 0 && (
                    <section className="category-section" style={{ marginBottom: '30px' }}>
                      <h2 style={{ marginBottom: '15px' }}>Promoted restaurants</h2>
                      <div className="horizontal-scroll">
                        {promotedRestaurants.map(restaurant => (
                          <RestaurantCard 
                            key={restaurant.id} 
                            restaurant={restaurant} 
                            onNavigate={() => navigate(`/restaurant/${restaurant.id}`)} 
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Grid - Nearby restaurants */}
                  <section className="category-section">
                    <h2 style={{ marginBottom: '15px' }}>Nearby restaurants</h2>
                    {nearbyRestaurants.length === 0 ? (
                       <p className="home-empty" style={{padding: '20px 0'}}>No restaurants in this category.</p>
                    ) : (
                      <div className="restaurants-grid">
                        {nearbyRestaurants.map(restaurant => (
                          <RestaurantCard 
                            key={restaurant.id} 
                            restaurant={restaurant} 
                            onNavigate={() => navigate(`/restaurant/${restaurant.id}`)} 
                          />
                        ))}
                      </div>
                    )}
                  </section>

                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

/* Restaurant Card Component */
function RestaurantCard({ restaurant, onNavigate }) {
  return (
    <Link to={`/restaurant/${restaurant.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div className="restaurant-card card" onClick={onNavigate}>
        {restaurant.image && (
          <div className="restaurant-card-img-wrap">
            <img src={restaurant.image} alt={restaurant.name} className="restaurant-card-img" />
          </div>
        )}
        <div className="restaurant-card-body">
          <h3 className="restaurant-card-name">{restaurant.name}</h3>
          {restaurant.category && (
             <span className="restaurant-card-tag">{restaurant.category}</span>
          )}
          {restaurant.address && (
             <p className="restaurant-card-address">{restaurant.address}</p>
          )}
        </div>
      </div>
    </Link>
  );
}