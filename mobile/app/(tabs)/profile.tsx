import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { user, logoutUser } = useAuth();
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Welcome, {user?.displayName}</Text>
      <Button title="Logout" onPress={logoutUser} color="red" />
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, justifyContent: 'center', alignItems: 'center' }, text: { fontSize: 20, marginBottom: 20 } });