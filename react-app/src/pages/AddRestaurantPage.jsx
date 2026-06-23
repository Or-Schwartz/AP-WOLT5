import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AddRestaurantPage() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('');
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { authFetch } = useAuth();
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const uploadedFile = e.target.files[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      setFileName(uploadedFile.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const trimmedName = name.trim();

    try {
      const existingRes = await authFetch('/api/restaurants');
      if (existingRes.ok) {
        const restaurants = await existingRes.json();
        const isDuplicate = restaurants.some(
          (rest) => rest.name.toLowerCase() === trimmedName.toLowerCase()
        );

        if (isDuplicate) {
          setError('A restaurant with this name already exists.');
          setLoading(false);
          return;
        }
      }

      const formData = new FormData();
      formData.append('name', trimmedName);
      formData.append('address', address.trim());
      formData.append('category', category.trim());
      if (file) {
        formData.append('image', file);
      }
      
      const res = await authFetch('/api/restaurants', {
        method: 'POST',
        body: formData 
      });
      
      if (res.ok) {
        navigate('/');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to create restaurant');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ marginTop: '50px', maxWidth: '600px' }}>
      <div className="card" style={{ padding: '30px' }}>
        <h2 style={{ marginBottom: '20px' }}>Add Restaurant</h2>
        
        {error && (
          <div style={{ color: '#f44336', background: 'rgba(244,67,54,0.1)', padding: '10px', borderRadius: '4px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-group">
          <input className="form-input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <input className="form-input" placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} required />
          <input className="form-input" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} required />
          
          <input 
            type="file" 
            id="file-upload" 
            onChange={handleFileChange} 
            className="hidden-input" 
            accept="image/*"
          />
          <label htmlFor="file-upload" className={`custom-file-upload ${fileName ? 'has-file' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            {fileName ? fileName : "Upload Restaurant Image"}
          </label>
          
          <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '15px' }} disabled={loading}>
            {loading ? 'Adding...' : 'Add Restaurant'}
          </button>
        </form>
      </div>
    </div>
  );
}