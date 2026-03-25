import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiShoppingCart, FiHeart, FiStar, FiTruck } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const PriceCard = ({ product, isBest, delay = 0 }) => {
  const { addToCart, addToWishlist, wishlistItems } = useCart();
  const { user } = useAuth();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  // Check if product is already in wishlist
  useEffect(() => {
    if (wishlistItems && wishlistItems.length > 0) {
      const exists = wishlistItems.some(item => 
        item.product_id === product.product_id || 
        item.id === product.id ||
        (item.title === product.title && item.store === product.store)
      );
      setIsWishlisted(exists);
    }
  }, [wishlistItems, product]);

  // Safely get rating value
  const getRating = () => {
    if (product.rating === null || product.rating === undefined) {
      return null;
    }
    if (typeof product.rating === 'string') {
      const num = parseFloat(product.rating);
      return isNaN(num) ? null : num;
    }
    if (typeof product.rating === 'number') {
      return product.rating;
    }
    return null;
  };

  const formatRating = () => {
    const rating = getRating();
    if (rating === null) return 'N/A';
    return rating.toFixed(1);
  };

  const getReviews = () => {
    if (product.reviews === null || product.reviews === undefined) {
      return 0;
    }
    if (typeof product.reviews === 'string') {
      const num = parseInt(product.reviews);
      return isNaN(num) ? 0 : num;
    }
    if (typeof product.reviews === 'number') {
      return product.reviews;
    }
    return 0;
  };

  // Get the REAL image from API
  const getImageUrl = () => {
    return product.image || '';
  };

  const handleAddToCart = () => {
    if (!user) {
      toast.error('Please sign in to add to cart');
      return;
    }
    
    const itemToAdd = {
      id: Date.now().toString(),
      product_id: product.product_id || product.id || Date.now().toString(),
      store: product.store,
      title: product.title,
      price: product.price,
      price_value: product.price_value,
      rating: product.rating || 4.0,
      image: product.image || '',
      link: product.link,
      quantity: 1
    };
    
    addToCart(itemToAdd);
    // NO TOAST HERE - let CartContext handle it
  };

  const handleAddToWishlist = () => {
    if (!user) {
      toast.error('Please sign in to add to wishlist');
      return;
    }
    
    if (isWishlisted) {
      toast.error('Already in wishlist');
      return;
    }
    
    const itemToAdd = {
      id: Date.now().toString(),
      product_id: product.product_id || product.id || Date.now().toString(),
      store: product.store,
      title: product.title,
      price: product.price,
      price_value: product.price_value,
      rating: product.rating || 4.0,
      image: product.image || '',
      link: product.link
    };
    
    addToWishlist(itemToAdd);
    setIsWishlisted(true);
    // NO TOAST HERE - let CartContext handle it
  };

  const rating = getRating();
  const reviews = getReviews();
  const imageUrl = getImageUrl();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 ${
        isBest ? 'border-2 border-green-500 ring-2 ring-green-200' : ''
      }`}
    >
      {isBest && (
        <div className="absolute -top-3 -right-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg z-10">
          🏆 Best Price
        </div>
      )}

      <div className="flex justify-center mb-4">
        <div className="w-24 h-24 bg-gray-50 rounded-lg p-2 flex items-center justify-center">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={product.store}
              className="max-w-full max-h-full object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="text-gray-300 text-4xl font-light">📱</div>
          )}
        </div>
      </div>

      <div className="text-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">{product.store}</h3>
        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{product.title}</p>
      </div>

      <div className="text-3xl font-bold text-indigo-600 text-center mb-4">
        {product.price}
      </div>

      <div className="space-y-2 mb-6">
        <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
          <FiStar className="text-yellow-400" />
          <span>
            {rating !== null ? formatRating() : 'N/A'} / 5
          </span>
          <span className="text-gray-400">
            ({reviews > 0 ? reviews.toLocaleString() : '0'} reviews)
          </span>
        </div>
        
        <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
          <FiTruck className="text-green-500" />
          <span>{product.shipping || 'Free Delivery'}</span>
        </div>

        {product.delivery_time && (
          <div className="text-xs text-gray-500 text-center">
            Expected: {product.delivery_time}
          </div>
        )}
      </div>

      <div className="flex space-x-2">
        <button
          onClick={handleAddToCart}
          className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center space-x-2"
        >
          <FiShoppingCart />
          <span>Add to Cart</span>
        </button>
        
        <button
          onClick={handleAddToWishlist}
          disabled={isWishlisted}
          className={`p-2 border rounded-lg transition-all duration-300 ${
            isWishlisted 
              ? 'bg-pink-500 text-white border-pink-500 scale-110' 
              : isHovered 
                ? 'border-pink-500 text-pink-500 bg-pink-50 scale-110' 
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
          }`}
        >
          <FiHeart className={`w-5 h-5 transition-all duration-300 ${
            isWishlisted ? 'fill-white' : ''
          }`} />
        </button>
      </div>

      {product.link && (
        <a
          href={product.link}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-center mt-3 text-sm text-indigo-600 hover:text-indigo-700"
        >
          View on {product.store} →
        </a>
      )}
    </motion.div>
  );
};

export default PriceCard;