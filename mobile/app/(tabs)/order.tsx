import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useAuth } from '../../context/AuthContext';
interface Order {
  id: string;
  status: string;
  totalAmount: number;
}

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const { authFetch } = useAuth();

  useEffect(() => {
    const fetchOrders = async () => {
      const res = await authFetch('/api/orders');
      if (res.ok) setOrders(await res.json());
    };
    fetchOrders();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Orders</Text>
      <FlatList
          data={orders}
          keyExtractor={(item: Order) => item.id}
          renderItem={({ item }: { item: Order }) => (
        <View style={styles.orderCard}>
          <View style={styles.row}>
            <Text style={styles.orderId}>Order #{item.id.slice(-6)}</Text>
            <Text style={[styles.status, { color: item.status === 'pending' ? '#f39c12' : '#27ae60' }]}>
              {item.status.toUpperCase()}
            </Text>
      </View>
      <Text style={styles.total}>Total: ₪{item.totalAmount}</Text>
    </View>
  )}
/>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f8f8' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  orderCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, elevation: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  orderId: { fontWeight: 'bold' },
  status: { fontWeight: 'bold', fontSize: 12 },
  total: { fontSize: 16, color: '#555' }
});