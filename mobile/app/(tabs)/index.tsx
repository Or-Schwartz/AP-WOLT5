import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, Image, TextInput, StyleSheet,
  ActivityIndicator, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import BASE_URL from '../../utils/api';

type Restaurant = {
  id: string;
  name: string;
  category?: string;
  address?: string;
  image?: string;
  isPromoted?: boolean;
};

export default function HomeScreen() {
  const { authFetch, user } = useAuth();
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchRestaurants = useCallback(async () => {
    try {
      const res = await authFetch('/api/restaurants');
      if (res.ok) {
        setRestaurants(await res.json());
        setError('');
      } else {
        setError('Could not load restaurants.');
      }
    } catch {
      setError('Connection error.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRestaurants();
  };

  const categories = ['All', ...new Set(restaurants.map((r) => r.category).filter(Boolean) as string[])];

  const filtered = restaurants.filter((r) => {
    const matchesSearch =
      !searchQuery ||
      r.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || r.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const resolveImage = (img?: string) => {
    if (!img) return undefined;
    if (img.startsWith('http')) return img;
    
    const cleanPath = img.replace(/\\/g, '/');
    
    const separator = cleanPath.startsWith('/') ? '' : '/';
    
    return `${BASE_URL}${separator}${cleanPath}`;
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#009de0" />
        <Text style={styles.muted}>Loading restaurants…</Text>
      </View>
    );
  }

  return (

    <View style={styles.flex}>
      <View style={styles.header}>
        <Text style={styles.greeting}>{user ? `Hey ${user.displayName} 👋` : 'Hungry?'}</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search restaurants or dishes…"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {categories.length > 1 && (
        <FlatList
          horizontal
          data={categories}
          keyExtractor={(c) => c}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.categoryChip, selectedCategory === item && styles.categoryChipActive]}
              onPress={() => setSelectedCategory(item)}
            >
              <Text style={[styles.categoryText, selectedCategory === item && styles.categoryTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      {error ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Text style={styles.muted}>No restaurants found.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/restaurant/${item.id}` as any)}
            >
              {(item.image) ? (
                <Image 
                  source={{ uri: resolveImage(item.image) }} 
                  style={styles.cardImage} 
                />
              ) : null}
              <View style={styles.cardBody}>
                <Text style={styles.cardName}>{item.name}</Text>
                {item.category ? <Text style={styles.cardTag}>{item.category}</Text> : null}
                {item.address ? <Text style={styles.cardAddress}>{item.address}</Text> : null}
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const ACCENT = '#009de0';

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, padding: 24 },
  muted: { color: '#888' },
  errorText: { color: '#c62828' },
  header: { padding: 16, paddingTop: 8 },
  greeting: { fontSize: 22, fontWeight: '800', marginBottom: 12 },
  searchInput: {
    backgroundColor: '#f2f2f2', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10, fontSize: 15,
  },
  categoryRow: { paddingHorizontal: 16, gap: 8, paddingBottom: 8 },
  categoryChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#f0f0f0', marginRight: 8,
  },
  categoryChipActive: { backgroundColor: ACCENT },
  categoryText: { color: '#333', fontWeight: '600' },
  categoryTextActive: { color: '#fff' },
  listContent: { padding: 16, gap: 14 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, marginBottom: 14,
    overflow: 'hidden', borderWidth: 1, borderColor: '#eee',
  },
  cardImage: { width: '100%', height: 140 },
  cardBody: { padding: 14 },
  cardName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  cardTag: {
    alignSelf: 'flex-start', backgroundColor: '#e6f6fd', color: ACCENT,
    fontSize: 12, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, marginBottom: 4,
  },
  cardAddress: { fontSize: 12, color: '#888' },
});