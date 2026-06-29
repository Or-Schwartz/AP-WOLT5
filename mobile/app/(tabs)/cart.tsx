import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function CartScreen() {
  const { cart, getTotalPrice, clearCart } = useCart();
  const { authFetch } = useAuth();

  const placeOrder = async () => {
    const productIds = cart.map(item => item.id);
    await authFetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ productIds })
    });
    clearCart();
    alert('Order placed!');
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={cart}
        renderItem={({ item }) => <Text>{item.name} x {item.quantity}</Text>}
      />
      <Text>Total: ₪{getTotalPrice()}</Text>
      <TouchableOpacity style={styles.button} onPress={placeOrder}>
        <Text style={styles.buttonText}>Checkout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  button: { backgroundColor: '#00c2e8', padding: 16, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});