import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FiDollarSign, FiFilter, FiStar, FiShoppingCart, 
  FiThumbsUp, FiInfo, FiExternalLink, FiAward
} from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import axios from 'axios';

const categories = [
  { id: 'mobiles', name: '📱 Mobiles', icon: '📱', description: 'Smartphones & Feature Phones' },
  { id: 'laptops', name: '💻 Laptops', icon: '💻', description: 'Notebooks & Ultrabooks' },
  { id: 'tvs', name: '📺 TVs', icon: '📺', description: 'LED, OLED, Smart TVs' },
  { id: 'acs', name: '❄️ ACs', icon: '❄️', description: 'Air Conditioners & Coolers' },
  { id: 'headphones', name: '🎧 Headphones', icon: '🎧', description: 'Wireless & Wired' },
  { id: 'tablets', name: '📟 Tablets', icon: '📟', description: 'iPads & Android Tablets' },
  { id: 'cameras', name: '📷 Cameras', icon: '📷', description: 'DSLR, Mirrorless & Point & Shoot' },
  { id: 'refrigerators', name: '🧊 Refrigerators', icon: '🧊', description: 'Single & Double Door' },
  { id: 'washing machines', name: '🧺 Washing Machines', icon: '🧺', description: 'Front & Top Load' }
];

const Recommendations = () => {
  const [selectedCategory, setSelectedCategory] = useState('mobiles');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();

  const fetchRecommendations = async () => {
    if (!minPrice || !maxPrice) {
      toast.error('Please enter both min and max price');
      return;
    }

    if (parseInt(minPrice) >= parseInt(maxPrice)) {
      toast.error('Min price must be less than max price');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get('http://127.0.0.1:5000/api/recommendations', {
        params: {
          category: selectedCategory,
          min_price: minPrice,
          max_price: maxPrice
        }
      });
      
      const sortedRecs = [...response.data.recommendations]
        .sort((a, b) => b.recommendation_score - a.recommendation_score)
        .map((rec, index) => ({
          ...rec,
          rank: index + 1
        }));
      
      setRecommendations(sortedRecs);
      
      if (sortedRecs.length === 0) {
        toast.info('No products found in this price range');
      } else {
        toast.success(`Found ${sortedRecs.length} recommendations`);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      toast.error('Failed to get recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product) => {
    if (!user) {
      toast.error('Please sign in to add to cart');
      return;
    }
    
    const cartItem = {
      ...product,
      id: Date.now().toString(),
      quantity: 1
    };
    addToCart(cartItem);
    toast.success('Added to cart!');
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'bg-green-100 text-green-700 border-green-200';
    if (score >= 60) return 'bg-blue-100 text-blue-700 border-blue-200';
    if (score >= 40) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent Choice';
    if (score >= 60) return 'Great Value';
    if (score >= 40) return 'Good Option';
    return 'Consider';
  };

  const getRankMedal = (rank) => {
    switch(rank) {
      case 1:
        return <div className="bg-yellow-400 text-yellow-900 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-lg border-2 border-yellow-500">🥇</div>;
      case 2:
        return <div className="bg-gray-300 text-gray-700 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-lg border-2 border-gray-400">🥈</div>;
      case 3:
        return <div className="bg-amber-600 text-amber-100 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-lg border-2 border-amber-700">🥉</div>;
      default:
        return <div className="bg-indigo-100 text-indigo-700 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-md border border-indigo-200">#{rank}</div>;
    }
  };

  const getDisplayStore = (product) => {
    // Use domain if available, otherwise use store name
    if (product.domain && product.domain !== 'store') {
      return product.domain;
    }
    
    // Map common store names
    const storeLower = product.store?.toLowerCase() || '';
    if (storeLower.includes('amazon')) return 'amazon.in';
    if (storeLower.includes('flipkart')) return 'flipkart.com';
    if (storeLower.includes('croma')) return 'croma.com';
    if (storeLower.includes('reliance')) return 'reliancedigital.in';
    if (storeLower.includes('vijay')) return 'vijaysales.com';
    if (storeLower.includes('poorvika')) return 'poorvika.com';
    if (storeLower.includes('jiomart')) return 'jiomart.com';
    if (storeLower.includes('addmecart')) return 'addmecart.com';
    
    return product.store || 'store';
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      </div>

      <div className="container mx-auto max-w-7xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            Smart <span className="gradient-text">Recommendations</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Tell us your budget and category, we'll find the best products for you
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 mb-8 border border-gray-100"
        >
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FiFilter className="text-indigo-600" />
            What are you looking for?
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-6">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg scale-105'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-300 hover:shadow-md'
                }`}
              >
                <div className="text-3xl mb-2">{cat.icon}</div>
                <div className="font-medium text-sm">{cat.name}</div>
                <div className="text-xs opacity-75 mt-1 hidden sm:block">{cat.description}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Budget (₹)
              </label>
              <div className="relative">
                <FiDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="e.g., 10000"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Maximum Budget (₹)
              </label>
              <div className="relative">
                <FiDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="e.g., 50000"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <button
            onClick={fetchRecommendations}
            disabled={loading}
            className="w-full btn-primary py-4 flex items-center justify-center gap-2 text-lg"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Finding best products...</span>
              </>
            ) : (
              <>
                <FiThumbsUp />
                <span>Get Smart Recommendations</span>
              </>
            )}
          </button>
        </motion.div>

        {recommendations.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <FiAward className="text-yellow-500" />
              Top Picks for You
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map((product, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-all relative"
                >
                  <div className="absolute -top-2 -left-2 z-20">
                    {getRankMedal(product.rank)}
                  </div>

                  <div className={`px-4 py-2 ${getScoreColor(product.recommendation_score)} border-b flex items-center justify-between`}>
                    <span className="font-semibold flex items-center gap-1">
                      <FiStar className="text-yellow-500" />
                      {getScoreLabel(product.recommendation_score)}
                    </span>
                    <span className="text-lg font-bold">{product.recommendation_score}</span>
                  </div>

                  <div className="p-6">
                    <div className="w-full h-48 mb-4 flex items-center justify-center bg-gray-50 rounded-xl p-4">
                      {product.image ? (
                        <img 
                          src={product.image} 
                          alt={product.title}
                          className="max-h-full max-w-full object-contain"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = `https://placehold.co/200x200/4f46e5/white?text=${product.store?.charAt(0)}`;
                          }}
                        />
                      ) : (
                        <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center">
                          <span className="text-4xl text-indigo-600">{product.category?.charAt(0).toUpperCase()}</span>
                        </div>
                      )}
                    </div>

                    <h3 className="font-bold text-gray-800 text-lg mb-2 line-clamp-2">{product.title}</h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-sm text-indigo-600 font-medium">{product.store}</span>
                      {product.rating > 0 && (
                        <>
                          <span className="text-gray-300">•</span>
                          <div className="flex items-center">
                            <FiStar className="text-yellow-400 mr-1" />
                            <span className="text-sm text-gray-700">{product.rating}</span>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="text-2xl font-bold text-indigo-600 mb-3">
                      {product.price}
                    </div>

                    {product.recommendation_reasons && product.recommendation_reasons.length > 0 && (
                      <div className="mb-4 p-3 bg-indigo-50 rounded-xl">
                        <p className="text-xs text-indigo-700 font-medium mb-1 flex items-center gap-1">
                          <FiThumbsUp className="text-indigo-600" />
                          Why we recommend this:
                        </p>
                        <ul className="space-y-1">
                          {product.recommendation_reasons.slice(0, 2).map((reason, i) => (
                            <li key={i} className="text-xs text-gray-600 flex items-start gap-1">
                              <span className="text-green-500 mt-0.5">✓</span>
                              {reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <FiShoppingCart />
                        <span>Add to Cart</span>
                      </button>
                      
                      {product.link && product.link !== '#' && product.link !== '' ? (
                        <a
                          href={product.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors flex items-center gap-2 text-sm"
                        >
                          <FiExternalLink />
                          <span>Visit {getDisplayStore(product)}</span>
                        </a>
                      ) : (
                        <button
                          onClick={() => toast.error('No store link available')}
                          className="px-4 py-2.5 bg-gray-100 text-gray-400 rounded-xl cursor-not-allowed flex items-center gap-2 text-sm"
                          disabled
                        >
                          <FiExternalLink />
                          <span>No link</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {!loading && recommendations.length === 0 && minPrice && maxPrice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-2xl p-12"
          >
            <div className="w-24 h-24 mx-auto bg-indigo-100 rounded-full flex items-center justify-center mb-4">
              <FiInfo className="w-12 h-12 text-indigo-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No products found</h3>
            <p className="text-gray-600">
              Try adjusting your price range or selecting a different category
            </p>
          </motion.div>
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

export default Recommendations;