import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FiShoppingBag, FiHeart, FiClock, FiSettings,
  FiSearch, FiStar, FiUser, FiGift, FiRefreshCw,
  FiTrendingUp, FiDollarSign, FiCamera, FiSmartphone,
  FiHeadphones, FiWatch, FiMonitor, FiSun
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const { cartItems } = useCart();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Stats from database
  const [stats, setStats] = useState({
    wishlistItems: 0,
    cartItems: 0,
    totalValue: 0
  });

  useEffect(() => {
    if (user) {
      loadDashboardData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Load wishlist
      const wishlistResponse = await axios.get(`http://127.0.0.1:5000/api/wishlist/${user.id}`);
      if (wishlistResponse.data?.items) {
        setWishlistItems(wishlistResponse.data.items);
        
        // Calculate total wishlist value (dynamic real-time calculation)
        const totalValue = wishlistResponse.data.items.reduce((sum, item) => 
          sum + (item.price_value || 0), 0
        );
        
        setStats({
          wishlistItems: wishlistResponse.data.items.length,
          cartItems: cartItems?.length || 0,
          totalValue: totalValue
        });
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
    toast.success('Dashboard refreshed!');
  };

  // Categories
  const categories = [
    { name: 'Smartphones', icon: <FiSmartphone />, color: 'from-purple-500 to-pink-500', path: '/recommendations?category=mobiles' },
    { name: 'Laptops', icon: <FiMonitor />, color: 'from-blue-500 to-cyan-500', path: '/recommendations?category=laptops' },
    { name: 'Headphones', icon: <FiHeadphones />, color: 'from-green-500 to-emerald-500', path: '/recommendations?category=headphones' },
    { name: 'Smart Watches', icon: <FiWatch />, color: 'from-orange-500 to-red-500', path: '/recommendations?category=accessories' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full animate-pulse"></div>
            </div>
          </div>
          <p className="mt-6 text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Your original navbar is handled by the Navbar component */}
      
      {/* Main Content */}
      <div className="container mx-auto max-w-7xl px-4 py-8 pt-24">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-center gap-6">
              {/* Avatar */}
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg flex-shrink-0">
                <span className="text-white text-3xl font-bold">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'M'}
                </span>
              </div>
              
              {/* Welcome text */}
              <div>
                <h1 className="text-4xl md:text-5xl font-bold mb-2">
                  Welcome back,{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                    {user?.name?.split(' ')[0] || 'Meena'}
                  </span>
                </h1>
                <p className="text-gray-600 text-lg">Here's what's happening with your shopping</p>
              </div>
            </div>
            
            {/* Refresh button - removed as requested */}
          </div>
        </motion.div>

        {/* Stats Cards Grid - 3 columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Wishlist Items Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 text-white">
                <FiHeart className="text-2xl" />
              </div>
              <span className="text-3xl font-bold text-gray-800">{stats.wishlistItems}</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">Wishlist Items</h3>
            <p className="text-gray-500 text-sm mb-4">Products you've saved</p>
            <Link 
              to="/wishlist" 
              className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 font-medium group"
            >
              View Wishlist
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </motion.div>

          {/* Cart Items Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 text-white">
                <FiShoppingBag className="text-2xl" />
              </div>
              <span className="text-3xl font-bold text-gray-800">{stats.cartItems}</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">Cart Items</h3>
            <p className="text-gray-500 text-sm mb-4">Ready for checkout</p>
            <Link 
              to="/cart" 
              className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-medium group"
            >
              View Cart
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </motion.div>

          {/* Wishlist Value Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white">
                <FiDollarSign className="text-2xl" />
              </div>
              <span className="text-3xl font-bold text-gray-800">
                ₹{stats.totalValue.toLocaleString()}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">Wishlist Value</h3>
            <p className="text-gray-500 text-sm mb-4">Total worth of saved items</p>
            <div className="flex items-center gap-3">
              <span className="text-xs bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-full font-medium">
                Updated in real-time
              </span>
              <span className="flex items-center gap-1 text-sm text-green-600 font-medium">
                <FiTrendingUp /> +12%
              </span>
            </div>
          </motion.div>
        </div>

        {/* Shop by Category */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-10"
        >
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  to={cat.path}
                  className={`block p-6 rounded-xl bg-gradient-to-br ${cat.color} text-white shadow-lg hover:shadow-xl transition-all`}
                >
                  <div className="text-4xl mb-3">{cat.icon}</div>
                  <h3 className="text-xl font-semibold mb-1">{cat.name}</h3>
                  <p className="text-sm opacity-90 flex items-center gap-1">
                    Shop now <span>→</span>
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Wishlist Preview */}
        {wishlistItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 mb-8"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <FiStar className="text-yellow-500" />
                Your Wishlist ({wishlistItems.length})
              </h2>
              <Link 
                to="/wishlist" 
                className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 group"
              >
                View All <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {wishlistItems.slice(0, 4).map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gray-50/80 rounded-xl p-4 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-white rounded-lg p-2 flex items-center justify-center">
                      {item.image ? (
                        <img src={item.image} alt={item.title} className="w-full h-full object-contain" />
                      ) : (
                        <FiHeart className="w-8 h-8 text-indigo-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 truncate">{item.title}</p>
                      <p className="text-sm text-gray-500">{item.store}</p>
                      <p className="text-lg font-bold text-indigo-600 mt-1">₹{item.price_value?.toLocaleString()}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Weather Widget */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex justify-end"
        >
          <div className="bg-white/80 backdrop-blur rounded-2xl p-4 shadow-lg inline-flex items-center gap-4">
            <FiSun className="text-4xl text-yellow-500" />
            <div>
              <div className="text-3xl font-bold">23°C</div>
              <div className="text-gray-600">Mostly clear</div>
            </div>
          </div>
        </motion.div>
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
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;