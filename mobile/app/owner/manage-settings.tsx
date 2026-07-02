import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function RestaurantSettings() {
  const { restaurantId } = useLocalSearchParams<{ restaurantId: string }>();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const { authFetch } = useAuth();

  useEffect(() => {
    fetchData();
  }, [restaurantId]);

  const fetchData = async () => {
    const res = await authFetch(`/api/restaurants/${restaurantId}`);
    if (res.ok) {
      const data = await res.json();
      setName(data.name);
      setAddress(data.address);
    }
    setLoading(false);
  };

  const handleSave = async () => {
    await authFetch(`/api/restaurants/${restaurantId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name, address }),
    });
    router.back();
  };

  if (loading) return <ActivityIndicator style={{flex: 1}} />;

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Restaurant Name" />
      <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="Address" />
      <Button title="Save Changes" onPress={handleSave} color="#FF5A5F" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  input: { borderBottomWidth: 1, marginBottom: 20, padding: 10, fontSize: 16 }
});