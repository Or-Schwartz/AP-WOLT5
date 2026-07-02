import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import BASE_URL from '../../utils/api';

type Restaurant = {
  _id: string;
  name: string;
  description?: string;
  address?: string;
  image?: string;
  ownerId: string;
};

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { authFetch, user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurantDetails = async () => {
      try {
        const res = await authFetch(`/api/restaurants/${id}`);
        if (res.ok) {
          const data = await res.json();
          setRestaurant(data);
        } else {
          Alert.alert('Error', 'Could not load restaurant details');
        }
      } catch (error) {
        Alert.alert('Error', 'Connection error');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchRestaurantDetails();
    }
  }, [id, authFetch]);

  const resolveImage = (img?: string) => {
    if (!img) return undefined;
    if (img.startsWith('http')) return img;
    const cleanPath = img.replace(/\\/g, '/');
    const separator = cleanPath.startsWith('/') ? '' : '/';
    return `${BASE_URL}${separator}${cleanPath}`;
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#009de0" />
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={styles.centered}>
        <Text>Restaurant not found</Text>
      </View>
    );
  }

  const isOwner = user?.id === restaurant.ownerId || user?.id === restaurant.ownerId;

  return (
    <ScrollView style={styles.container}>
      {restaurant.image ? (
        <Image source={{ uri: resolveImage(restaurant.image) }} style={styles.bannerImage} />
      ) : (
        <View style={styles.placeholderImage} />
      )}

      <View style={styles.detailsContainer}>
        <Text style={styles.title}>{restaurant.name}</Text>
        {restaurant.description ? <Text style={styles.description}>{restaurant.description}</Text> : null}
        {restaurant.address ? <Text style={styles.address}>{restaurant.address}</Text> : null}

        {isOwner && (
          <TouchableOpacity 
            style={styles.ownerButton}
            onPress={() => router.push(`/restaurant/add-dish?restaurantId=${restaurant._id || (restaurant as any).id}` as any)}
          >
            <Text style={styles.ownerButtonText}>Add New Dish</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bannerImage: { width: '100%', height: 200 },
  placeholderImage: { width: '100%', height: 200, backgroundColor: '#f0f0f0' },
  detailsContainer: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  description: { fontSize: 16, color: '#666', marginBottom: 8 },
  address: { fontSize: 14, color: '#888', marginBottom: 16 },
  ownerButton: { backgroundColor: '#00c2e8', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  ownerButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});