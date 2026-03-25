import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingCart, FiTrash2, FiArrowLeft } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const Wishlist = () => {
  const { user } = useAuth();
  const { wishlistItems, addToCart, removeFromWishlist } = useCart();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, [wishlistItems]);

  const getImageUrl = (item) => {
    if (item.image && item.image !== '' && !item.image.includes('placehold.co')) {
      return item.image;
    }
    // Store-specific colored placeholders
    const storeColors = {
      'Amazon': 'FF9900',
      'Flipkart': '2874F0',
      'Croma': 'E4002B',
      'Reliance Digital': '0066B3',
      'Poorvika': 'FF6B6B'
    };
    const color = storeColors[item.store] || '4f46e5';
    return `https://placehold.co/200x200/${color}/white?text=${item.store?.charAt(0) || 'P'}`;
  };

  const handleAddToCart = (item) => {
    const cartItem = {
      id: item.id,
      product_id: item.product_id,
      store: item.store,
      title: item.title,
      price: item.price,
      price_value: item.price_value,
      rating: item.rating,
      image: item.image,
      link: item.link,
      quantity: 1
    };
    addToCart(cartItem);
    removeFromWishlist(item.id);
    toast.success('Added to cart!');
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 flex items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-red-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      </div>

      <div className="container mx-auto max-w-6xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            My <span className="gradient-text">Wishlist</span>
          </h1>
          <p className="text-gray-600 text-lg">
            {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved
          </p>
        </motion.div>

        {wishlistItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl p-12 text-center max-w-2xl mx-auto"
          >
            <div className="w-24 h-24 mx-auto bg-pink-100 rounded-full flex items-center justify-center mb-6">
              <FiHeart className="w-12 h-12 text-pink-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-8">Save items you love and track their prices</p>
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-medium"
            >
              <FiArrowLeft />
              <span>Start Shopping</span>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlistItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all border border-gray-100 relative group"
              >
                {/* Remove button */}
                <button
                  onClick={() => removeFromWishlist(item.id)}
                  className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 z-10"
                >
                  <FiTrash2 className="w-4 h-4 text-red-500" />
                </button>

                {/* Store badge */}
                <div className="absolute top-3 left-3 bg-indigo-600 text-white text-xs px-2 py-1 rounded-full">
                  {item.store}
                </div>

                {/* Product Image */}
                <div className="w-full h-48 p-4 flex items-center justify-center bg-gray-50 rounded-t-2xl">
                  <img 
                    src={getImageUrl(item)} 
                    alt={item.title}
                    className="max-h-full max-w-full object-contain"
                    onError={(e) => {
                      e.target.onerror = null;
                      const storeColors = {
                        'Amazon': 'FF9900',
                        'Flipkart': '2874F0',
                        'Croma': 'E4002B',
                        'Reliance Digital': '0066B3',
                        'Poorvika': 'FF6B6B'
                      };
                      const color = storeColors[item.store] || '4f46e5';
                      e.target.src = `https://placehold.co/200x200/${color}/white?text=${item.store?.charAt(0) || 'P'}`;
                    }}
                  />
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 text-lg mb-1 line-clamp-1">{item.title}</h3>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm text-indigo-600 font-medium">{item.brand || item.store}</span>
                    <span className="text-xs text-gray-300">•</span>
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500 text-sm">⭐</span>
                      <span className="text-sm text-gray-600">{item.rating?.toFixed(1) || '4.5'}</span>
                    </div>
                  </div>

                  <p className="text-2xl font-bold text-indigo-600 mb-3">
                    ₹{item.price_value?.toLocaleString()}
                  </p>

                  {/* Actions */}
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="w-full btn-primary py-3 flex items-center justify-center gap-2"
                  >
                    <FiShoppingCart />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
};

export default Wishlist;