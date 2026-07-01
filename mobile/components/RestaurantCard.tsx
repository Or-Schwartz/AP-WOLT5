import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type RestaurantCardProps = {
  restaurant: any; // Holds the restaurant data from your DB
  onPress: () => void; // Function to trigger when a customer taps the card
};

export default function RestaurantCard({ restaurant, onPress }: RestaurantCardProps) {
  return (
    // TouchableOpacity makes the card clickable with a nice fade effect
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      
      {/* Restaurant Cover Image */}
      <Image
        // Fallback to a placeholder if the restaurant has no image
        source={{ uri: restaurant.image || 'https://via.placeholder.com/300x150' }}
        style={styles.image}
      />
      
      {/* Restaurant Details */}
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{restaurant.name}</Text>
        
        {/* Meta Data Row (Delivery time, fee) */}
        <View style={styles.metaData}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.metaText}>20-30 min</Text>
          
          <Text style={styles.metaDot}> • </Text>
          
          <Ionicons name="bicycle-outline" size={16} color="#666" />
          <Text style={styles.metaText}>₪12 delivery</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// React Native Styles (Similar to CSS but written in JS objects)
const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: 150,
    backgroundColor: '#f0f0f0',
  },
  infoContainer: {
    padding: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#333',
  },
  metaData: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  metaDot: {
    fontSize: 14,
    color: '#666',
    marginHorizontal: 4,
  },
});