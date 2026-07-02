import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuth } from '../../context/AuthContext'; 
import { useRouter } from 'expo-router';

export default function OwnerDashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Hey {user?.displayName || 'Owner'} 👋</Text>
      <Text style={styles.subtitle}>Restaurant Dashboard</Text>

      <View style={styles.grid}>
        <TouchableOpacity 
          style={styles.optionCard} 
          onPress={() => router.push('/owner/select-restaurant?type=menu' as any)}
        >
          <Text style={styles.optionIcon}>🍔</Text>
          <Text style={styles.optionTitle}>Menu</Text>
          <Text style={styles.optionDesc}>Manage products</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.optionCard} 
          onPress={() => router.push('/owner/select-restaurant?type=orders' as any)}
        >
          <Text style={styles.optionIcon}>📋</Text>
          <Text style={styles.optionTitle}>Orders</Text>
          <Text style={styles.optionDesc}>View history</Text>
        </TouchableOpacity>
      </View>

      {user?.role === 'restaurant_owner' && (
        <TouchableOpacity 
          style={styles.addRestaurantButton} 
          onPress={() => router.push('/add-restaurant')}
        >
          <Text style={styles.addRestaurantText}>+ Add New Restaurant</Text>
        </TouchableOpacity>
      )}
      
      <TouchableOpacity 
        style={[styles.button, styles.secondaryButton]}
        onPress={() => router.push('/owner/select-restaurant?type=settings' as any)}
      >
        <Text style={styles.secondaryButtonText}>Restaurant Settings</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const ACCENT = '#009de0';

const styles = StyleSheet.create({
  flex: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  container: { 
    padding: 24, 
    paddingBottom: 48 
  },
  title: { 
    fontSize: 26, 
    fontWeight: '800', 
    marginBottom: 4, 
    color: '#000',
    marginTop: 16 
  },
  subtitle: { 
    fontSize: 15, 
    color: '#666', 
    marginBottom: 24 
  },
  grid: { 
    flexDirection: 'row', 
    gap: 12, 
    marginBottom: 24 
  },
  optionCard: {
    flex: 1, 
    alignItems: 'center', 
    gap: 4, 
    padding: 16, 
    borderRadius: 14,
    borderWidth: 2, 
    borderColor: '#eee', 
    backgroundColor: '#fafafa',
  },
  optionIcon: { 
    fontSize: 28 
  },
  optionTitle: { 
    fontWeight: '700', 
    fontSize: 14, 
    color: '#000' 
  },
  optionDesc: { 
    fontSize: 11, 
    color: '#888', 
    textAlign: 'center' 
  },
  button: {
    backgroundColor: ACCENT, 
    borderRadius: 10, 
    paddingVertical: 14,
    alignItems: 'center', 
    marginTop: 10,
  },
  buttonText: { 
    color: '#fff', 
    fontWeight: '700', 
    fontSize: 16 
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#eee',
    marginTop: 12,
  },
  secondaryButtonText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 16,
  },
  addRestaurantButton: {
    backgroundColor: '#009de0',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 10,
  },
  addRestaurantText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  }
});