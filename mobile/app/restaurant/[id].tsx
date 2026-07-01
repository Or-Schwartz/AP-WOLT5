import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import BASE_URL from '../../utils/api';

export default function RestaurantMenu() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { authFetch } = useAuth();
  const { addToCart } = useCart();
  const [restaurant, setRestaurant] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const resRest = await authFetch(`/api/restaurants/${id}`);
        const resProd = await authFetch(`/api/restaurants/${id}/products`);
        if (resRest.ok && resProd.ok) {
          setRestaurant(await resRest.json());
          setProducts(await resProd.json());
        }
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{restaurant?.name}</Text>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.productCard}>
            <View>
              <Text style={styles.productName}>{item.name}</Text>
              <Text>₪{item.price}</Text>
            </View>
            <TouchableOpacity style={styles.addButton} onPress={() => addToCart(item)}>
              <Text style={styles.addText}>+</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  productCard: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, backgroundColor: '#fff', marginBottom: 8, borderRadius: 8 },
  addButton: { backgroundColor: '#00c2e8', padding: 10, borderRadius: 20 },
  addText: { color: '#fff', fontWeight: 'bold' },
  productName: { fontWeight: '600' }
});