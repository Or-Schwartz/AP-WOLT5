import React from 'react';
import './RestaurantCard.css';

function RestaurantCard({ data }) {
  return (
    <div className="restaurant-card">
      <img 
        src={data.imageUrl || 'https://via.placeholder.com/300x200?text=Food'} 
        alt={data.name} 
        className="restaurant-image" 
      />
      <div className="restaurant-info">
        <h3>{data.name}</h3>
        <p>{data.category}</p>
      </div>
    </div>
  );
}

export default RestaurantCard;