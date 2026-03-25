import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, LabelList 
} from 'recharts';
import { 
  FiShoppingCart, FiHeart, FiStar, FiTruck, FiTrendingUp, FiAward,
  FiSearch
} from 'react-icons/fi';
import { searchProducts, saveSearch } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import PriceCard from '../components/PriceCard';
import toast from 'react-hot-toast';

const Compare = () => {
  const location = useLocation();
  const { brand, model: initialModel } = location.state || {};
  const [model] = useState(initialModel || '');
  const [prices, setPrices] = useState([]);
  const [filteredPrices, setFilteredPrices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [sortBy, setSortBy] = useState('price');
  const [chartWidth, setChartWidth] = useState(800);
  const { addToCart } = useCart();
  const { user } = useAuth();
  
  // Add a ref to track if toast has been shown
  const toastShownRef = useRef(false);

  // Collection of shopping quotes
  const quotes = [
    { text: "Smart shopping starts here", author: "Compario" },
    { text: "Find the best deals across all major stores", author: "Compario" },
    { text: "Compare prices, save money", author: "Smart Shopper" },
    { text: "Your perfect price is waiting", author: "Compario" },
    { text: "Shop smarter, not harder", author: "Frugal Living" },
  ];

  const [currentQuote, setCurrentQuote] = useState(quotes[0]);

  // Auto-fetch prices when component loads
  useEffect(() => {
    if (brand && model) {
      fetchPrices();
    }
  }, []);

  // Reset toast ref when brand/model changes
  useEffect(() => {
    toastShownRef.current = false;
  }, [brand, model]);

  // Rotate quotes every 3 seconds during loading
  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * quotes.length);
        setCurrentQuote(quotes[randomIndex]);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Filter out unrealistic prices and adjust chart width
  useEffect(() => {
    if (prices.length > 0) {
      const priceValues = prices.map(p => p.price_value).sort((a, b) => a - b);
      const median = priceValues[Math.floor(priceValues.length / 2)];
      const maxReasonablePrice = median * 3;
      
      const filtered = prices.filter(p => p.price_value <= maxReasonablePrice);
      
      if (filtered.length < 5 && prices.length > 5) {
        const sorted = [...prices].sort((a, b) => a.price_value - b.price_value);
        setFilteredPrices(sorted.slice(0, 5));
      } else if (filtered.length > 0) {
        setFilteredPrices(filtered);
      } else {
        setFilteredPrices(prices);
      }
      
      const minWidth = 600;
      const widthPerStore = 100;
      const calculatedWidth = Math.max(minWidth, filtered.length * widthPerStore);
      setChartWidth(calculatedWidth);
    }
  }, [prices]);

  const fetchPrices = async () => {
    setLoading(true);
    try {
      console.log(`📡 Fetching prices for ${brand} ${model}`);
      const response = await searchProducts(brand, model);
      console.log('✅ API Response:', response.data);
      
      const products = response.data.products;
      
      if (!products || products.length === 0) {
        toast.error('No prices found for this product');
        setPrices([]);
        setFilteredPrices([]);
        setLoading(false);
        return;
      }
      
      // ===== AUTO-SAVE SEARCH TO DATABASE (SILENTLY) =====
      if (user) {
        try {
          const searchData = {
            user_id: user.id,
            brand: brand,
            model: model,
            query: `${brand} ${model}`
          };
          console.log('💾 Saving search:', searchData);
          await saveSearch(searchData);
        } catch (saveError) {
          console.error('❌ Save error:', saveError);
        }
      }
      // ===================================================
      
      const productsWithColors = products.map((p, index) => ({
        ...p,
        color: getPriceColor(p.price_value, products),
        fill: `url(#color${index})`
      }));
      
      setPrices(productsWithColors);
      setSelectedStore(response.data.bestStore);
      
      // ✅ SHOW "FOUND X STORES" TOAST ONLY ONCE
      if (!toastShownRef.current) {
        toast.success(`Found ${products.length} stores`);
        toastShownRef.current = true;
      }
      
    } catch (error) {
      console.error('❌ Fetch error:', error);
      
      if (error.code === 'ECONNABORTED') {
        toast.error('Request timeout - backend is slow');
      } else if (!error.response) {
        toast.error('Cannot connect to backend. Make sure it\'s running on port 5000');
      } else if (error.response.status === 404) {
        toast.error('API endpoint not found');
      } else if (error.response.status === 500) {
        toast.error('Backend error - check server logs');
      } else {
        toast.error('Failed to fetch prices');
      }
    } finally {
      setLoading(false);
    }
  };

  const getPriceColor = (price, allPrices) => {
    const prices = allPrices.map(p => p.price_value);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    if (price === minPrice) return '#10b981';
    if (price === maxPrice) return '#ef4444';
    return '#6366f1';
  };

  const sortProducts = (products) => {
    const sorted = [...products];
    switch(sortBy) {
      case 'price':
        return sorted.sort((a, b) => a.price_value - b.price_value);
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating);
      case 'store':
        return sorted.sort((a, b) => a.store.localeCompare(b.store));
      default:
        return sorted;
    }
  };

  const sortedPrices = sortProducts(filteredPrices.length > 0 ? filteredPrices : prices);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 rounded-xl shadow-xl border border-gray-100">
          <p className="font-bold text-gray-800">{data.store}</p>
          <p className="text-2xl font-bold text-indigo-600">₹{data.price_value?.toLocaleString()}</p>
          <div className="flex items-center mt-2 text-sm">
            <FiStar className="text-yellow-400 mr-1" />
            <span>{data.rating?.toFixed(1) || '4.0'} / 5</span>
          </div>
          {data.is_best && (
            <div className="mt-2 bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
              🏆 Best Price
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  const lowestPrice = sortedPrices.length > 0 ? Math.min(...sortedPrices.map(p => p.price_value)) : 0;
  const highestPrice = sortedPrices.length > 0 ? Math.max(...sortedPrices.map(p => p.price_value)) : 0;
  const avgPrice = sortedPrices.length > 0 
    ? Math.round(sortedPrices.reduce((acc, p) => acc + p.price_value, 0) / sortedPrices.length) 
    : 0;
  const savings = highestPrice - lowestPrice;

  const handleAddToCart = (product) => {
    if (!user) {
      toast.error('Please sign in to add to cart');
      return;
    }
    addToCart(product);
  };

  const handleAddToWishlist = (product) => {
    if (!user) {
      toast.error('Please sign in to add to wishlist');
      return;
    }
    // Toast handled by PriceCard/CartContext
  };

  const formatPriceForChart = (value) => {
    if (value >= 10000000) {
      return `₹${(value/10000000).toFixed(1)}Cr`;
    } else if (value >= 100000) {
      return `₹${(value/100000).toFixed(1)}L`;
    } else if (value >= 1000) {
      return `₹${(value/1000).toFixed(0)}k`;
    }
    return `₹${value}`;
  };

  const getBarSize = () => {
    const count = sortedPrices.length;
    if (count <= 5) return 60;
    if (count <= 8) return 50;
    if (count <= 12) return 40;
    return 35;
  };

  const shouldShowLabels = sortedPrices.length <= 10;

  if (!brand || !model) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600">No product selected. Please search for a product from the home page.</p>
          <button 
            onClick={() => window.location.href = '/'}
            className="mt-4 btn-primary"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="container mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            <span className="gradient-text">{brand} {model}</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Comparing prices across all major stores
          </p>
        </motion.div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="relative">
              <div className="w-28 h-28 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-14 h-14 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full animate-pulse"></div>
              </div>
            </div>
            
            <motion.p className="mt-8 text-xl font-medium text-gray-700">
              Searching across stores...
            </motion.p>
            
            <motion.div
              key={currentQuote.text}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 px-6 py-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl max-w-lg mx-auto border border-indigo-100"
            >
              <p className="text-lg text-gray-700 text-center">{currentQuote.text}</p>
              <p className="text-center text-sm text-indigo-600 mt-2 font-medium">— {currentQuote.author}</p>
            </motion.div>

            <div className="flex space-x-3 mt-8">
              <motion.div 
                animate={{ y: [0, -12, 0] }}
                transition={{ repeat: Infinity, duration: 0.8, delay: 0 }}
                className="w-3 h-3 bg-indigo-400 rounded-full"
              />
              <motion.div 
                animate={{ y: [0, -12, 0] }}
                transition={{ repeat: Infinity, duration: 0.8, delay: 0.2 }}
                className="w-3 h-3 bg-indigo-500 rounded-full"
              />
              <motion.div 
                animate={{ y: [0, -12, 0] }}
                transition={{ repeat: Infinity, duration: 0.8, delay: 0.4 }}
                className="w-3 h-3 bg-indigo-600 rounded-full"
              />
            </div>
          </div>
        )}

        {sortedPrices.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 shadow-lg border border-green-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <FiAward className="text-3xl text-green-600" />
                  <span className="text-sm text-green-600 font-semibold">Best Deal</span>
                </div>
                <p className="text-3xl font-bold text-green-700">₹{lowestPrice.toLocaleString()}</p>
                <p className="text-sm text-green-600 mt-1">Lowest Price</p>
              </motion.div>

              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 shadow-lg border border-purple-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <FiTrendingUp className="text-3xl text-purple-600" />
                  <span className="text-sm text-purple-600 font-semibold">Average</span>
                </div>
                <p className="text-3xl font-bold text-purple-700">₹{avgPrice.toLocaleString()}</p>
                <p className="text-sm text-purple-600 mt-1">Average Price</p>
              </motion.div>

              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 shadow-lg border border-blue-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <FiStar className="text-3xl text-blue-600" />
                  <span className="text-sm text-blue-600 font-semibold">Rating</span>
                </div>
                <p className="text-3xl font-bold text-blue-700">
                  {(sortedPrices.reduce((acc, p) => acc + p.rating, 0) / sortedPrices.length).toFixed(1)}
                </p>
                <p className="text-sm text-blue-600 mt-1">Average Rating</p>
              </motion.div>

              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 shadow-lg border border-orange-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <FiTruck className="text-3xl text-orange-600" />
                  <span className="text-sm text-orange-600 font-semibold">Savings</span>
                </div>
                <p className="text-3xl font-bold text-orange-700">₹{savings.toLocaleString()}</p>
                <p className="text-sm text-orange-600 mt-1">You Save</p>
              </motion.div>
            </div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Price Comparison Chart</h2>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="text-sm border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="price">Price (Low to High)</option>
                    <option value="rating">Rating (High to Low)</option>
                    <option value="store">Store Name</option>
                  </select>
                </div>
              </div>

              <div className="w-full overflow-x-auto pb-4">
                <div style={{ minWidth: `${chartWidth}px` }} className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={sortedPrices}
                      margin={{ top: 20, right: 30, left: 20, bottom: 100 }}
                      barSize={getBarSize()}
                    >
                      <defs>
                        {sortedPrices.map((entry, index) => (
                          <linearGradient key={index} id={`colorGradient${index}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={entry.is_best ? '#10b981' : '#6366f1'} stopOpacity={0.8}/>
                            <stop offset="100%" stopColor={entry.is_best ? '#059669' : '#4f46e5'} stopOpacity={0.6}/>
                          </linearGradient>
                        ))}
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis 
                        dataKey="store" 
                        angle={sortedPrices.length > 6 ? -45 : 0}
                        textAnchor={sortedPrices.length > 6 ? "end" : "middle"}
                        height={sortedPrices.length > 6 ? 100 : 60}
                        interval={0}
                        tick={{ fill: '#4b5563', fontSize: sortedPrices.length > 8 ? 10 : 11, fontWeight: 500 }}
                      />
                      <YAxis 
                        tick={{ fill: '#4b5563', fontSize: 12 }}
                        tickFormatter={formatPriceForChart}
                        width={70}
                        domain={[0, highestPrice * 1.1]}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar 
                        dataKey="price_value" 
                        radius={[8, 8, 0, 0]}
                      >
                        {sortedPrices.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={`url(#colorGradient${index})`}
                            className="transition-all duration-300 hover:opacity-80"
                          />
                        ))}
                        {shouldShowLabels && (
                          <LabelList 
                            dataKey="price_value" 
                            position="top" 
                            formatter={formatPriceForChart}
                            style={{ fill: '#4b5563', fontSize: sortedPrices.length > 8 ? 9 : 10, fontWeight: 600 }}
                          />
                        )}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-b from-green-500 to-green-600"></div>
                    <span className="text-sm text-gray-600">Best Price</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-b from-indigo-500 to-indigo-600"></div>
                    <span className="text-sm text-gray-600">Other Stores</span>
                  </div>
                </div>
                <div className="text-xs text-gray-400">
                  {sortedPrices.length} stores
                </div>
              </div>
            </motion.div>

            <div className="mt-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Available at these stores</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {sortedPrices.map((product, index) => (
                    <PriceCard
                      key={`${product.store}-${index}`}
                      product={product}
                      isBest={product.is_best}
                      onAddToCart={() => handleAddToCart(product)}
                      onAddToWishlist={() => handleAddToWishlist(product)}
                      delay={index * 0.05}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Compare;