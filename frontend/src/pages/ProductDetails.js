import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiTruck, FiShield, FiRefreshCw } from 'react-icons/fi';

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    // Mock fetch - in real app, fetch from your backend
    setProduct({
      id,
      name: 'iPhone 15 Pro',
      brand: 'Apple',
      price: 134900,
      rating: 4.8,
      reviews: 1234,
      description: 'The iPhone 15 Pro is Apple\'s latest flagship smartphone featuring the A17 Pro chip, titanium design, and advanced camera system.',
      specs: {
        'Display': '6.1-inch Super Retina XDR',
        'Processor': 'A17 Pro',
        'Camera': '48MP Main + 12MP Ultra Wide',
        'Battery': 'Up to 23 hours video playback',
        'RAM': '8GB',
        'Storage': '256GB'
      }
    });
  }, [id]);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl p-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Product Image */}
            <div className="bg-gray-50 rounded-xl p-8 flex items-center justify-center">
              <img
                src={`https://via.placeholder.com/400?text=${product.name}`}
                alt={product.name}
                className="max-w-full h-auto"
              />
            </div>

            {/* Product Info */}
            <div>
              <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
              <p className="text-gray-600 mb-4">{product.brand}</p>
              
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <FiStar
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(product.rating)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">
                  {product.rating} ({product.reviews} reviews)
                </span>
              </div>

              <p className="text-gray-700 mb-6">{product.description}</p>

              <div className="text-3xl font-bold text-indigo-600 mb-6">
                ₹{product.price.toLocaleString()}
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <FiTruck className="text-green-500" />
                  <span>Free Delivery</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <FiShield className="text-blue-500" />
                  <span>1 Year Warranty</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <FiRefreshCw className="text-purple-500" />
                  <span>7 Days Replacement</span>
                </div>
              </div>

              <button className="w-full btn-primary py-3 mb-3">
                Add to Cart
              </button>
              <button className="w-full btn-secondary py-3">
                Buy Now
              </button>
            </div>
          </div>

          {/* Specifications */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Specifications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(product.specs).map(([key, value]) => (
                <div key={key} className="flex py-2 border-b">
                  <span className="w-32 font-medium text-gray-600">{key}:</span>
                  <span className="text-gray-800">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProductDetails;