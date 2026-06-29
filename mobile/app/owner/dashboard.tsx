import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function OwnerDashboard() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Manager Dashboard</Text>
      <TouchableOpacity style={styles.btn} onPress={() => router.push('/owner/manage-orders')}>
        <Text style={styles.btnText}>Manage Incoming Orders</Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, padding: 20 }, title: { fontSize: 24, marginBottom: 20 },
     btn: { padding: 20, backgroundColor: '#00c2e8', borderRadius: 8 }, btnText: { color: '#fff', textAlign: 'center' } });