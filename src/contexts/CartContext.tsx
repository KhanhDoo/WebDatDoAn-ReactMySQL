import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';
import { GioHang } from '../lib/database.types';

interface CartContextType {
  cartItems: GioHang[];
  loading: boolean;
  addToCart: (ma_mon_an: string, so_luong: number) => Promise<void>;
  updateCartItem: (ma_mon_an: string, so_luong: number) => Promise<void>;
  removeFromCart: (ma_mon_an: string) => Promise<void>;
  clearCart: () => Promise<void>;
  totalAmount: number;
  totalItems: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<GioHang[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadCart();
    } else {
      setCartItems([]);
    }
  }, [user]);

  const loadCart = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const response = await api.getCart();
      
      if (response.data) {
        setCartItems(response.data);
      } else if (response.error) {
        console.error('Error loading cart:', response.error);
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (ma_mon_an: string, so_luong: number) => {
    if (!user) {
      alert('Vui lòng đăng nhập để thêm vào giỏ hàng');
      return;
    }

    try {
      const response = await api.addToCart(ma_mon_an, so_luong);
      
      if (response.error) {
        alert('Không thể thêm vào giỏ hàng: ' + response.error);
        return;
      }
      
      await loadCart();
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Không thể thêm vào giỏ hàng');
    }
  };

  const updateCartItem = async (ma_mon_an: string, so_luong: number) => {
    if (!user) return;

    try {
      const response = await api.updateCartItem(ma_mon_an, so_luong);
      
      if (response.error) {
        console.error('Error updating cart:', response.error);
        return;
      }
      
      await loadCart();
    } catch (error) {
      console.error('Error updating cart:', error);
    }
  };

  const removeFromCart = async (ma_mon_an: string) => {
    if (!user) return;

    try {
      const response = await api.removeFromCart(ma_mon_an);
      
      if (response.error) {
        console.error('Error removing from cart:', response.error);
        return;
      }
      
      await loadCart();
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const clearCart = async () => {
    if (!user) return;

    try {
      const response = await api.clearCart();
      
      if (response.error) {
        console.error('Error clearing cart:', response.error);
        return;
      }
      
      setCartItems([]);
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.gia_mon_an * item.so_luong,
    0
  );

  const totalItems = cartItems.reduce((sum, item) => sum + item.so_luong, 0);

  const value = {
    cartItems,
    loading,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    totalAmount,
    totalItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
