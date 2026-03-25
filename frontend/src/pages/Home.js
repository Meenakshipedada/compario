import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiShoppingBag, FiTrendingUp } from 'react-icons/fi';
import { BsLightningCharge } from 'react-icons/bs';
import toast from 'react-hot-toast';

const popularProducts = [
  "iPhone 15", "iPhone 15 Pro", "Samsung S23", "Samsung S23 Ultra",
  "Redmi 14C", "Redmi Note 13", "OnePlus 12", "OnePlus 11"
];

const Home = () => {
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    
    if (!brand.trim() || !model.trim()) {
      toast.error('Please enter both brand and model');
      return;
    }
    
    navigate('/compare', { 
      state: { brand, model }
    });
  };

  const handlePopularClick = (product) => {
    const parts = product.split(' ');
    navigate('/compare', { 
      state: { brand: parts[0], model: parts.slice(1).join(' ') }
    });
  };

  const features = [
    { icon: <FiSearch className="w-8 h-8" />, title: 'Smart Search', desc: 'Find products by brand and model' },
    { icon: <FiShoppingBag className="w-8 h-8" />, title: 'Multi-Store Prices', desc: 'Compare across 10+ stores' },
    { icon: <BsLightningCharge className="w-8 h-8" />, title: 'Lowest Price', desc: 'Find the best deals instantly' },
    { icon: <FiTrendingUp className="w-8 h-8" />, title: 'Price History', desc: 'Track price trends over time' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-20 px-4">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-5"></div>
        <div className="container mx-auto max-w-4xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text">Compario</span>
            </h1>
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Search any product and compare prices across all major stores
            </p>

            {/* Search Form - ONLY ONE */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="max-w-2xl mx-auto"
            >
              <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {/* Brand Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                      Brand
                    </label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="e.g., Apple, Samsung, Redmi"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>

                  {/* Model Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                      Model
                    </label>
                    <input
                      type="text"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      placeholder="e.g., iPhone 15, S23, 14C"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-lg"
                >
                  <FiSearch />
                  <span>Compare Prices</span>
                </button>
              </form>
            </motion.div>

            {/* Popular Searches */}
            <div className="mt-8">
              <p className="text-sm text-gray-500 mb-3">Popular searches:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {popularProducts.slice(0, 6).map((product) => (
                  <button
                    key={product}
                    onClick={() => handlePopularClick(product)}
                    className="px-4 py-2 bg-white text-indigo-700 rounded-lg text-sm hover:bg-indigo-50 transition-colors shadow-sm border border-indigo-200"
                  >
                    {product}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Choose <span className="gradient-text">Compario</span>?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6 text-center border border-gray-100 hover:shadow-xl transition-all"
              >
                <div className="text-indigo-600 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;