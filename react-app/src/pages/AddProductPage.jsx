import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function AddProductPage() {
  const { restaurantId } = useParams();
  const { authFetch } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('Product name is required');
      setLoading(false);
      return;
    }

    if (!price || isNaN(price) || parseFloat(price) < 0) {
      setError('Valid price is required');
      setLoading(false);
      return;
    }

    try {
      const menuRes = await authFetch(`/api/restaurants/${restaurantId}/products`);
      if (menuRes.ok) {
        const menu = await menuRes.json();
        const isDuplicate = menu.some(
          (product) => product.name.toLowerCase() === trimmedName.toLowerCase()
        );

        if (isDuplicate) {
          setError('A product with this name already exists in the menu.');
          setLoading(false);
          return;
        }
      }

      const productData = {
        name: trimmedName,
        description: description.trim(),
        price: parseFloat(price),
        category: category.trim() || null,
        image: image || null,
      };

      const res = await authFetch(`/api/restaurants/${restaurantId}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });

      if (res.ok) {
        navigate(`/restaurant/${restaurantId}`);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to create product');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <main className="auth-main" style={{ paddingTop: '80px' }}>
        <div className="container">
          <div className="auth-card">
            <h1>Add Product</h1>

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="name">Product Name *</label>
                <input
                  id="name"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Margherita Pizza"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  className="form-input"
                  placeholder="Describe your product..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label htmlFor="price">Price *</label>
                <input
                  id="price"
                  type="number"
                  className="form-input"
                  placeholder="9.99"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">Category</label>
                <input
                  id="category"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Pizza, Salad, Dessert"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Product Image</label>
                <input
                  type="file"
                  id="product-image-upload"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden-input"
                />
                <label htmlFor="product-image-upload" className={`custom-file-upload ${image ? 'has-file' : ''}`}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                  {image ? 'Image selected ✓' : 'Upload Product Image'}
                </label>
                {image && (
                  <div style={{ marginTop: '12px' }}>
                    <img
                      src={image}
                      alt="Preview"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '200px',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                      }}
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: '100%', marginTop: '12px' }}
              >
                {loading ? 'Adding...' : 'Add Product'}
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate(`/restaurant/${restaurantId}`)}
                disabled={loading}
                style={{ width: '100%', marginTop: '8px' }}
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}