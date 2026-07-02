import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function ManageMenu() {
  const { restaurantId } = useLocalSearchParams<{ restaurantId: string }>();
  const [products, setProducts] = useState<any[]>([]);
  const { authFetch } = useAuth();

  useEffect(() => {
    fetchMenu();
  }, [restaurantId]);

  const fetchMenu = async () => {
    const res = await authFetch(`/api/restaurants/${restaurantId}/menu`);
    if (res.ok) {
      const data = await res.json();
      setProducts(data);
    }
  };

  const deleteProduct = async (pId: string) => {
    Alert.alert("Delete", "Are you sure?", [
      { text: "Cancel" },
      { text: "Delete", onPress: async () => {
        await authFetch(`/api/restaurants/${restaurantId}/products/${pId}`, { method: 'DELETE' });
        fetchMenu();
      }}
    ]);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.addButton} onPress={() => router.push(`/restaurant/add-dish?restaurantId=${restaurantId}`)}>
        <Text style={styles.addButtonText}>+ Add New Dish</Text>
      </TouchableOpacity>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.name}</Text>
            <Text>{item.price}₪</Text>
            <View style={styles.row}>
              <TouchableOpacity onPress={() => deleteProduct(item.id)}>
                <Text style={styles.delete}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  addButton: { backgroundColor: '#FF5A5F', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 20 },
  addButtonText: { color: '#fff', fontWeight: 'bold' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2 },
  title: { fontSize: 18, fontWeight: 'bold' },
  row: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
  delete: { color: 'red', fontWeight: 'bold' }
});