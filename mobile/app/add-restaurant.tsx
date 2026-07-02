import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import BASE_URL from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function AddRestaurantScreen() {
  const router = useRouter();
  const { token } = useAuth();
  
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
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

  const handleAddRestaurant = async () => {
    if (!name || !address || !imageAsset) {
      Alert.alert('Error', 'Please fill all fields and select an image');
      return;
    }

    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('address', address);

      // האובייקט הרגיל ללא שום התחכמויות
      formData.append('image', {
        uri: imageAsset.uri,
        name: 'restaurant.jpg',
        type: 'image/jpeg',
      } as any);

      // עוקפים את הבאג של fetch באנדרואיד בעזרת XMLHttpRequest (מובנה ב-JS, ללא ספריות)
      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${BASE_URL}/api/restaurants`);
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        // שים לב: כמו ב-fetch, גם כאן לא שמים Content-Type! 

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(xhr.responseText);
          } else {
            let errorMessage = 'Failed to add restaurant';
            try {
              const resData = JSON.parse(xhr.responseText);
              errorMessage = resData.error || errorMessage;
            } catch (e) {}
            reject(new Error(errorMessage));
          }
        };

        xhr.onerror = () => {
          reject(new Error('XHR Network Error - הקריסה נמנעה, אך הרשת כשלה'));
        };

        xhr.send(formData); // שליחה חלקה של הנתונים
      });

      Alert.alert('Success!', 'Restaurant added successfully');
      router.back(); 

    } catch (error: any) {
      console.log('Catch Error:', error);
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create a Restaurant</Text>
      
      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imageAsset ? (
          <Image source={{ uri: imageAsset.uri }} style={styles.previewImage} />
        ) : (
          <Text style={styles.imagePickerText}>+ Add Restaurant Image</Text>
        )}
      </TouchableOpacity>
      
      <TextInput
        style={styles.input}
        placeholder="Restaurant Name"
        value={name}
        onChangeText={setName}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Address (e.g. Jabotinsky 1)"
        value={address}
        onChangeText={setAddress}
      />

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleAddRestaurant}
        disabled={loading}
      >
        <Text style={styles.buttonText}>{loading ? 'Creating...' : 'Submit Restaurant'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff', justifyContent: 'center' },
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
  button: { backgroundColor: '#009de0', padding: 16, borderRadius: 8, alignItems: 'center' },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});