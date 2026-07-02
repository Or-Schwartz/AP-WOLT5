import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, ScrollView, Modal } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import BASE_URL from '../../utils/api';

type Restaurant = {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  address?: string;
  image?: string;
  ownerId: string;
};

type Product = {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  category?: string;
};

export default function RestaurantScreen() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [tempQuantity, setTempQuantity] = useState(1);
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { authFetch, user } = useAuth();
  const { cart, addToCart, getTotalPrice, getTotalItems, restaurantId: cartRestaurantId } = useCart();
  
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurantAndMenu = async () => {
      try {
        const [resResponse, productsResponse] = await Promise.all([
          authFetch(`/api/restaurants/${id}`),
          authFetch(`/api/restaurants/${id}/products`)
        ]);

        if (resResponse.ok) {
          const resData = await resResponse.json();
          setRestaurant(resData);
        }
        if (productsResponse.ok) {
          const productsData = await productsResponse.json();
          setProducts(productsData);
        }
      } catch (error) {
        Alert.alert('Error', 'Connection error');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchRestaurantAndMenu();
  }, [id, authFetch]);

  const resolveImage = (img?: string) => {
    if (!img) return undefined;
    if (img.startsWith('http')) return img;
    const cleanPath = img.replace(/\\/g, '/');
    const separator = cleanPath.startsWith('/') ? '' : '/';
    return `${BASE_URL}${separator}${cleanPath}`;
  };

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color="#009de0" /></View>;
  if (!restaurant) return <View style={styles.centered}><Text>Restaurant not found</Text></View>;

  const isOwner = user?.id === restaurant.ownerId || user?.id === restaurant.ownerId;
  const currentRestaurantId = restaurant._id || restaurant.id || '';

  return (
    <View style={{ flex: 1, backgroundColor: '#f8f8f8' }}>
      <ScrollView style={styles.container}>
        <Stack.Screen options={{ title: restaurant.name, headerTitleAlign: 'center' }} />
        {restaurant.image ? <Image source={{ uri: resolveImage(restaurant.image) }} style={styles.bannerImage} /> : <View style={styles.placeholderImage} />}

        <View style={styles.detailsContainer}>
          <Text style={styles.title}>{restaurant.name}</Text>
          {restaurant.description ? <Text style={styles.description}>{restaurant.description}</Text> : null}
          {isOwner && (
            <TouchableOpacity style={styles.ownerButton} onPress={() => router.push(`/restaurant/add-dish?restaurantId=${currentRestaurantId}` as any)}>
              <Text style={styles.ownerButtonText}>+ Add New Dish</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.menuContainer}>
          <Text style={styles.menuTitle}>Menu</Text>
          {products.map((product) => (
            <TouchableOpacity key={product._id || product.id} style={styles.productCard} onPress={() => {
              if (!isOwner) {setSelectedProduct(product); setTempQuantity(1); }
            else {
              Alert.alert("Admin View", "You cannot order from your own restaurant.");
            }
            }}
            >
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPrice}>₪{product.price}</Text>
              </View>
              {product.image && <Image source={{ uri: resolveImage(product.image) }} style={styles.productImage} />}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Modal for Quantity Selection */}
      <Modal visible={!!selectedProduct} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedProduct && (
              <>
                <Text style={styles.modalTitle}>{selectedProduct.name}</Text>
                <View style={styles.quantityContainer}>
                  <TouchableOpacity style={styles.qtyButton} onPress={() => setTempQuantity(Math.max(1, tempQuantity - 1))}><Text style={styles.qtyButtonText}>-</Text></TouchableOpacity>
                  <Text style={styles.qtyText}>{tempQuantity}</Text>
                  <TouchableOpacity style={styles.qtyButton} onPress={() => setTempQuantity(tempQuantity + 1)}><Text style={styles.qtyButtonText}>+</Text></TouchableOpacity>
                </View>
                <TouchableOpacity style={styles.addToCartModalButton} onPress={() => { addToCart(selectedProduct, currentRestaurantId, tempQuantity); setSelectedProduct(null); }}>
                  <Text style={styles.addToCartModalText}>Add to order • ₪{(selectedProduct.price * tempQuantity).toFixed(2)}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setSelectedProduct(null)}><Text style={{ color: '#888', marginTop: 10 }}>Cancel</Text></TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Floating Cart Button */}
      {cart.length > 0 && cartRestaurantId === currentRestaurantId && (
        <View style={styles.floatingCartContainer}>
          <TouchableOpacity style={styles.floatingCartButton} onPress={() => router.push('/cart' as any)}>
            <View style={styles.badge}><Text style={styles.badgeText}>{getTotalItems()}</Text></View>
            <Text style={styles.floatingCartText}>View order</Text>
            <Text style={styles.floatingCartPrice}>₪{getTotalPrice()}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bannerImage: { width: '100%', height: 200 },
  placeholderImage: { width: '100%', height: 200, backgroundColor: '#e0e0e0' },
  detailsContainer: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  title: { fontSize: 26, fontWeight: 'bold' },
  description: { fontSize: 16, color: '#666', marginTop: 5 },
  ownerButton: { backgroundColor: '#009de0', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  ownerButtonText: { color: '#fff', fontWeight: 'bold' },
  menuContainer: { padding: 20, paddingBottom: 100 },
  menuTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  productCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 15, elevation: 2 },
  productInfo: { flex: 1, justifyContent: 'center' },
  productName: { fontSize: 18, fontWeight: 'bold' },
  productPrice: { fontSize: 16, color: '#009de0', marginTop: 5 },
  productImage: { width: 80, height: 80, borderRadius: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, alignItems: 'center' },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  quantityContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  qtyButton: { width: 50, height: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f0f0', borderRadius: 25 },
  qtyButtonText: { fontSize: 24, fontWeight: 'bold' },
  qtyText: { fontSize: 20, fontWeight: 'bold', marginHorizontal: 30 },
  addToCartModalButton: { backgroundColor: '#009de0', width: '100%', padding: 15, borderRadius: 12, alignItems: 'center' },
  addToCartModalText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  floatingCartContainer: { position: 'absolute', bottom: 20, left: 20, right: 20 },
  floatingCartButton: { backgroundColor: '#009de0', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 12, elevation: 5 },
  badge: { backgroundColor: '#fff', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#009de0', fontWeight: 'bold' },
  floatingCartText: { color: '#fff', fontWeight: 'bold' },
  floatingCartPrice: { color: '#fff', fontWeight: 'bold' }
});