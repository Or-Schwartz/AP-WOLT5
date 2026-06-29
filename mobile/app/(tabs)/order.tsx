import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function CustomerOrders() {
  const { authFetch } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    authFetch('/api/orders').then(res => res.json()).then(setOrders);
  }, []);

  return (
    <View style={styles.container}>
      <FlatList 
        data={orders}
        keyExtractor={(item: any) => item.id}
        renderItem={({ item }: any) => (
          <View style={styles.card}>
            <Text>Order ID: {item.id}</Text>
            <Text>Status: {item.status}</Text>
          </View>
        )}
      />
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, padding: 16 }, card: { padding: 16, backgroundColor: '#fff', marginBottom: 8 } });