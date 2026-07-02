import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, StyleSheet, ActivityIndicator, Alert } from 'react-native';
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

  const handleDeleteRestaurant = async () => {
  Alert.alert("Delete Restaurant", "Are you sure? This will remove the restaurant and all its data.", [
    { text: "Cancel", style: "cancel" },
    { 
      text: "Delete", 
      style: "destructive",
      onPress: async () => {
        try {
          const res = await authFetch(`/api/restaurants/${restaurantId}`, { 
            method: 'DELETE' 
          });
          if (res.ok) {
            router.replace('../owner/dashboard');
          } else {
            alert("Failed to delete restaurant");
          }
        } catch (error) {
          alert("Error deleting restaurant");
        }
      }
    }
  ]);
};

  return (
    <View style={styles.container}>
    <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Restaurant Name" />
    <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="Address" />
    
    <View style={{ marginTop: 20 }}>
      <Button title="Save Changes" onPress={handleSave} color="#4CAF50" />
    </View>
    
    <View style={{ marginTop: 20 }}>
      <Button title="Delete Restaurant" onPress={handleDeleteRestaurant} color="#FF5A5F" />
    </View>
  </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  input: { borderBottomWidth: 1, marginBottom: 20, padding: 10, fontSize: 16 }
});