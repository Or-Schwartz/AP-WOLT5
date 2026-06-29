import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function ManageOrders() {
  const { authFetch } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    // Fetch orders via the new owner endpoint
    authFetch('/api/orders/owner/all').then(res => res.json()).then(setOrders);
  }, []);

  const updateStatus = async (orderId: string) => {
    await authFetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Delivered' })
    });
    // Optional: Re-fetch orders after update
  };

  return (
    <View style={styles.container}>
      <FlatList 
        data={orders}
        keyExtractor={(item: any) => item.id}
        renderItem={({ item }: any) => (
          <View style={styles.card}>
            <Text>Order ID: {item.id}</Text>
            <Text>Status: {item.status}</Text>
            <TouchableOpacity style={styles.btn} onPress={() => updateStatus(item.id)}>
              <Text>Mark Delivered</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, padding: 16 }, card: { padding: 16, backgroundColor: '#fff', marginBottom: 8, borderRadius: 8 },
     btn: { marginTop: 10, backgroundColor: '#00c2e8', padding: 10 } });