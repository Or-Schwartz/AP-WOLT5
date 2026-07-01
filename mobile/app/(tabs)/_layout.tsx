import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons'; // Cross-platform icons
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '../../context/AuthContext'; // Import our Auth context

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { user } = useAuth(); // Get the current user to check their role

  // Wolt's signature blue color for active tabs
  const activeColor = '#00c2e8';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: activeColor,
        headerShown: true, // Show header for tab screens
        // Optional: you can add styling here to match Wolt's tab bar
      }}>
      
      {/*Home / Restaurant List Tab */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitle: 'Wolt Delivery',
          tabBarIcon: ({ color }) => <Ionicons name="home-outline" size={28} color={color} />,
        }}
      />

      {/*Customer Cart Tab */}
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          headerTitle: 'Your Order',
          tabBarIcon: ({ color }) => <Ionicons name="cart-outline" size={28} color={color} />,
          // Hide this tab if the user is a restaurant owner
          href: user?.role === 'owner' ? null : '/(tabs)/cart',
        }}
      />

      {/*Customer Orders Tab */}
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          headerTitle: 'My Orders',
          tabBarIcon: ({ color }) => <Ionicons name="receipt-outline" size={28} color={color} />,
          href: user?.role === 'owner' ? null : '/(tabs)/orders',
        }}
      />

      {/*Profile Tab */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          headerTitle: 'My Profile',
          tabBarIcon: ({ color }) => <Ionicons name="person-outline" size={28} color={color} />,
        }}
      />

      {/*OWNER SPECIFIC TABS (Hidden from Customers) */}
      {/* We will implement these later, just reserving the spot */}
      <Tabs.Screen
        name="owner-dashboard"
        options={{
          title: 'Dashboard',
          headerTitle: 'Restaurant Dashboard',
          tabBarIcon: ({ color }) => <Ionicons name="stats-chart-outline" size={28} color={color} />,
          // Only show this tab if the user is an owner
          href: user?.role === 'owner' ? '/(tabs)/owner-dashboard' : null,
        }}
      />
      
      {/* Remove the old 'explore' tab by hiding it, or delete the explore.tsx file later */}
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}