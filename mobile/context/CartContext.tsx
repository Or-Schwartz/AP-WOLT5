import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Alert } from 'react-native';

type CartItem = {
  _id?: string;
  id?: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
};

type CartContextType = {
  cart: CartItem[];
  restaurantId: string | null;
  addToCart: (item: any, rId: string, quantityToAdd: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
};

const CartContext = createContext<CartContextType | null>(null);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  const addToCart = (item: any, rId: string, quantityToAdd: number = 1) => {
    if (cart.length === 0) {
      setRestaurantId(rId);
    } else if (restaurantId !== rId) {
      Alert.alert(
        'Start new order?',
        'Your cart contains items from a different restaurant. Clear the cart and start a new order?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Clear & Start', 
            style: 'destructive',
            onPress: () => {
              setCart([{ ...item, quantity: quantityToAdd }]);
              setRestaurantId(rId);
            }
          }
        ]
      );
      return;
    }

    setCart((prevCart) => {
      const pId = item._id || item.id;
      const existingItem = prevCart.find((i) => (i._id || i.id) === pId);
      
      if (existingItem) {
        return prevCart.map((i) =>
          (i._id || i.id) === pId ? { ...i, quantity: i.quantity + quantityToAdd } : i
        );
      }
      return [...prevCart, { ...item, quantity: quantityToAdd }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((i) => (i._id || i.id) === itemId);
      
      if (existingItem && existingItem.quantity > 1) {
        return prevCart.map((i) =>
          (i._id || i.id) === itemId ? { ...i, quantity: i.quantity - 1 } : i
        );
      }
      
      const newCart = prevCart.filter((i) => (i._id || i.id) !== itemId);
      if (newCart.length === 0) setRestaurantId(null);
      return newCart;
    });
  };

  const clearCart = () => {
    setCart([]);
    setRestaurantId(null);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{ cart, restaurantId, addToCart, removeFromCart, clearCart, getTotalPrice, getTotalItems }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
};