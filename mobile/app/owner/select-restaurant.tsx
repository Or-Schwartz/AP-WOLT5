import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function SelectRestaurant() {
  const { type } = useLocalSearchParams<{ type: 'orders' | 'menu' | 'settings' }>();
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { authFetch } = useAuth();

  useEffect(() => {
    const fetchMyRestaurants = async () => {
      try {
        const res = await authFetch('/api/restaurants/owner/my-restaurants');
        if (res.ok) {
          const data = await res.json();
          setRestaurants(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyRestaurants();
  }, []);

  if (loading) return <ActivityIndicator style={styles.centered} />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: `Select for ${type}` }} />
      <Text style={styles.header}>Choose a Restaurant</Text>
      <FlatList
        data={restaurants}
        keyExtractor={(item) => item.id || item._id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.card}
            onPress={() => router.push(`/owner/manage-${type}?restaurantId=${item.id || item._id}` as any)}
          >
            <Text style={styles.cardText}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f8f8' },
  centered: { flex: 1, justifyContent: 'center' },
  header: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 12, elevation: 2 },
  cardText: { fontSize: 18, fontWeight: '600' }
});