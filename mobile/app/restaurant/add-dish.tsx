import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import BASE_URL from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function AddDishScreen() {
  const router = useRouter();
  const { restaurantId } = useLocalSearchParams();
  const { token } = useAuth();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [imageAsset, setImageAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageAsset(result.assets[0]);
    }
  };

  const handleAddDish = async () => {
    if (!name || !price) {
      Alert.alert('Error', 'Name and Price are required fields');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('restaurantId', restaurantId as string);
      formData.append('name', name);
      formData.append('description', description);
      formData.append('price', price);
      
      if (category) {
        formData.append('category', category);
      }

      if (imageAsset) {
        formData.append('image', {
          uri: imageAsset.uri,
          name: 'dish.jpg',
          type: 'image/jpeg',
        } as any);
      }

      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${BASE_URL}/api/restaurants/${restaurantId}/products`);
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);

        xhr.onload = () => {
            console.log('HTTP Status:', xhr.status);
          console.log('Server Response:', xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(xhr.responseText);
          } else {
            let errorMessage = 'Failed to add product';
            try {
              const resData = JSON.parse(xhr.responseText);
              errorMessage = resData.error || errorMessage;
            } catch (e) {}
            reject(new Error(errorMessage));
          }
        };

        xhr.onerror = () => {
          reject(new Error('Network Error'));
        };

        xhr.send(formData);
      });

      Alert.alert('Success!', 'Product added successfully');
      router.back();

    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add New Dish</Text>

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imageAsset ? (
          <Image source={{ uri: imageAsset.uri }} style={styles.previewImage} />
        ) : (
          <Text style={styles.imagePickerText}>+ Add Dish Image</Text>
        )}
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        placeholder="Dish Name"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Description"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
      />

      <TextInput
        style={styles.input}
        placeholder="Price"
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
      />

      <TextInput
        style={styles.input}
        placeholder="Category (e.g. Starters, Desserts)"
        value={category}
        onChangeText={setCategory}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleAddDish}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? <ActivityIndicator color="#fff" /> : 'Submit Dish'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: '#fff', flexGrow: 1 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  imagePicker: {
    height: 150,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  imagePickerText: { color: '#666', fontSize: 16, fontWeight: '600' },
  previewImage: { width: '100%', height: '100%' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 16, borderRadius: 8, marginBottom: 16, fontSize: 16 },
  textArea: { height: 100, textAlignVertical: 'top' },
  button: { backgroundColor: '#009de0', padding: 16, borderRadius: 8, alignItems: 'center', marginTop: 10, height: 56, justifyContent: 'center' },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});