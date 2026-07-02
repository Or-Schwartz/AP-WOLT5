import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function ManageOrders() {
  const { restaurantId } = useLocalSearchParams<{ restaurantId: string }>();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { authFetch } = useAuth();

  useEffect(() => {
    fetchOrders();
  }, [restaurantId]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await authFetch(`/api/restaurants/${restaurantId}/orders`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    try {
      await authFetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      fetchOrders();
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'orange';
      case 'PREPARING': return 'blue';
      case 'DELIVERED': return 'green';
      default: return 'black';
    }
  };

  if (loading) return <ActivityIndicator style={styles.centered} />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Manage Orders' }} />
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <Text style={styles.orderId}>Order #{item.id.slice(-4)}</Text>
            <Text style={[styles.status, { color: getStatusColor(item.status) }]}>
              Status: {item.status}
            </Text>
            
            <View style={styles.buttonRow}>
              {item.status !== 'PREPARING' && (
                <TouchableOpacity style={[styles.btn, { backgroundColor: '#007AFF' }]} onPress={() => updateStatus(item.id, 'PREPARING')}>
                  <Text style={styles.btnText}>Preparing</Text>
                </TouchableOpacity>
              )}
              {item.status !== 'DELIVERED' && (
                <TouchableOpacity style={[styles.btn, { backgroundColor: '#34C759' }]} onPress={() => updateStatus(item.id, 'DELIVERED')}>
                  <Text style={styles.btnText}>Delivered</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f8f8' },
  centered: { flex: 1, justifyContent: 'center' },
  orderCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 12, elevation: 3 },
  orderId: { fontSize: 16, fontWeight: 'bold' },
  status: { fontSize: 14, marginVertical: 8, fontWeight: '600' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  btn: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 12 }
});