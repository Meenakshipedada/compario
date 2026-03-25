import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  getCart, 
  addToCart as apiAddToCart, 
  updateCartItem, 
  removeFromCart as apiRemoveFromCart, 
  clearCart as apiClearCart,
  getWishlist,
  addToWishlist as apiAddToWishlist,
  removeFromWishlist as apiRemoveFromWishlist
} from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Load cart and wishlist when user logs in
  useEffect(() => {
    if (user) {
      loadCartFromDatabase();
      loadWishlistFromDatabase();
    } else {
      setCartItems([]);
      setWishlistItems([]);
    }
  }, [user]);

  const loadCartFromDatabase = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const response = await getCart(user.id);
      setCartItems(response.data.items || []);
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadWishlistFromDatabase = async () => {
    if (!user) return;
    
    try {
      const response = await getWishlist(user.id);
      setWishlistItems(response.data.items || []);
    } catch (error) {
      console.error('Failed to load wishlist:', error);
    }
  };

  // ============ CART FUNCTIONS ============

  const addToCart = async (product) => {
    if (!user) {
      toast.error('Please sign in to add to cart');
      return;
    }

    try {
      const cartItem = {
        user_id: user.id,
        product_id: product.product_id || product.id || Date.now().toString(),
        store: product.store,
        title: product.title,
        price: product.price,
        price_value: product.price_value,
        rating: product.rating || 4.0,
        image: product.image || '',
        link: product.link || '',
        quantity: 1
      };
      
      const response = await apiAddToCart(cartItem);
      
      if (response.data.success) {
        await loadCartFromDatabase();
        toast.success('Added to cart!'); // ONLY ONE TOAST HERE
      }
    } catch (error) {
      console.error('Add to cart error:', error);
      toast.error(error.response?.data?.error || 'Failed to add to cart');
    }
  };

  const removeFromCart = async (itemId) => {
    if (!user) return;
    
    try {
      const response = await apiRemoveFromCart(itemId);
      if (response.data.success) {
        setCartItems(prev => prev.filter(item => item.id !== itemId));
        toast.success('Removed from cart');
      }
    } catch (error) {
      console.error('Remove from cart error:', error);
      toast.error('Failed to remove item');
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1 || !user) return;
    
    try {
      const response = await updateCartItem(itemId, newQuantity);
      if (response.data.success) {
        setCartItems(prev =>
          prev.map(item =>
            item.id === itemId
              ? { ...item, quantity: newQuantity }
              : item
          )
        );
      }
    } catch (error) {
      console.error('Update quantity error:', error);
      toast.error('Failed to update quantity');
    }
  };

  const clearCart = async () => {
    if (!user) return;
    
    try {
      const response = await apiClearCart(user.id);
      if (response.data.success) {
        setCartItems([]);
        toast.success('Cart cleared');
      }
    } catch (error) {
      console.error('Clear cart error:', error);
      toast.error('Failed to clear cart');
    }
  };

  // ============ WISHLIST FUNCTIONS ============

  const addToWishlist = async (product) => {
    if (!user) {
      toast.error('Please sign in to add to wishlist');
      return;
    }

    try {
      const wishlistItem = {
        user_id: user.id,
        product_id: product.product_id || product.id || Date.now().toString(),
        store: product.store,
        title: product.title,
        price: product.price,
        price_value: product.price_value,
        rating: product.rating || 4.0,
        image: product.image || '',
        link: product.link || ''
      };
      
      const response = await apiAddToWishlist(wishlistItem);
      
      if (response.data.success) {
        await loadWishlistFromDatabase();
        toast.success('❤️ Added to wishlist!'); // ONLY ONE TOAST HERE
      }
    } catch (error) {
      console.error('Add to wishlist error:', error);
      toast.error(error.response?.data?.error || 'Failed to add to wishlist');
    }
  };

  const removeFromWishlist = async (itemId) => {
    if (!user) {
      toast.error('Please sign in');
      return;
    }
    
    try {
      const response = await apiRemoveFromWishlist(itemId);
      
      if (response.data.success) {
        setWishlistItems(prev => prev.filter(item => item.id !== itemId));
        toast.success('Removed from wishlist');
      }
    } catch (error) {
      console.error('Remove from wishlist error:', error);
      toast.error('Failed to remove item');
    }
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price_value * item.quantity), 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cartItems,
    wishlistItems,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    addToWishlist,
    removeFromWishlist,
    getCartTotal,
    getCartCount
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};