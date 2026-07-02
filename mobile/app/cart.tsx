import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';

// הגדרת ממשק כדי ש-TypeScript יירגע
interface CartItem {
  _id?: string;
  id?: string;
  name: string;
  price: number;
  quantity: number;
}

export default function CartScreen() {
  const { cart, getTotalPrice, restaurantId, clearCart, removeFromCart, addToCart } = useCart();
  const { authFetch } = useAuth();
  const router = useRouter();

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;

    const orderPayload = {
      restaurantId: restaurantId,
      items: cart.map(item => ({
        productId: item._id || item.id,
        quantity: item.quantity,
        price: item.price
      })),
      totalAmount: getTotalPrice()
    };

    try {
      const response = await authFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      if (response.ok) {
        Alert.alert('Success', 'Order placed successfully!');
        clearCart();
        router.replace('/(tabs)');
      } else {
        Alert.alert('Error', 'Failed to place order');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {cart.map((item: CartItem) => (
          <View key={item._id || item.id} style={styles.card}>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>₪{item.price * item.quantity}</Text>
            </View>
            <View style={styles.qtyBox}>
              <TouchableOpacity onPress={() => removeFromCart(item._id || item.id!)} style={styles.btn}><Text>-</Text></TouchableOpacity>
              <Text style={styles.qty}>{item.quantity}</Text>
              <TouchableOpacity onPress={() => addToCart(item, restaurantId!, 1)} style={styles.btn}><Text>+</Text></TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
      
      <View style={styles.footer}>
        <Text style={styles.total}>Total: ₪{getTotalPrice()}</Text>
        <TouchableOpacity style={styles.button} onPress={handlePlaceOrder}>
          <Text style={styles.buttonText}>Checkout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  scroll: { padding: 20 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 2 },
  info: { flex: 1 },
  name: { fontWeight: 'bold', fontSize: 16 },
  price: { color: '#009de0', fontWeight: 'bold', marginTop: 4 },
  qtyBox: { flexDirection: 'row', alignItems: 'center' },
  btn: { width: 35, height: 35, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f0f0', borderRadius: 18 },
  qty: { marginHorizontal: 15, fontWeight: 'bold', fontSize: 16 },
  footer: { padding: 20, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#eee' },
  total: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  button: { backgroundColor: '#009de0', padding: 18, alignItems: 'center', borderRadius: 12 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});