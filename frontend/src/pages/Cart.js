import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiPlus, FiMinus, FiShoppingBag, FiArrowLeft } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, getCartTotal } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    toast.success('Order placed successfully! (Demo)');
    clearCart();
    navigate('/');
  };

  // Get image URL with fallback
  const getImageUrl = (item) => {
    if (item.image && item.image !== '') {
      return item.image;
    }
    // Store-specific colored placeholders
    const storeColors = {
      'Amazon': 'FF9900',
      'Flipkart': '2874F0',
      'Croma': 'E4002B',
      'Reliance Digital': '0066B3',
      'Poorvika': 'FF6B6B',
      'OldSold.in': '4CAF50'
    };
    const color = storeColors[item.store] || '4f46e5';
    return `https://placehold.co/200x200/${color}/white?text=${item.store?.charAt(0) || 'P'}`;
  };

  // Calculate tax (18% GST)
  const calculateTax = () => {
    const subtotal = getCartTotal();
    return Math.round(subtotal * 0.18);
  };

  // Calculate total with tax
  const getTotalWithTax = () => {
    return getCartTotal() + calculateTax();
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="container mx-auto max-w-6xl text-center py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl p-12"
          >
            <div className="w-32 h-32 mx-auto bg-indigo-100 rounded-full flex items-center justify-center mb-6">
              <FiShoppingBag className="w-16 h-16 text-indigo-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-3">Your cart is empty</h2>
            <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
              Looks like you haven't added anything to your cart yet.
            </p>
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-medium shadow-lg"
            >
              <FiArrowLeft />
              <span>Continue Shopping</span>
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      </div>

      <div className="container mx-auto max-w-7xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            Your <span className="gradient-text">Cart</span>
          </h1>
          <p className="text-gray-600 text-lg">
            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cartItems.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-white rounded-2xl shadow-lg p-4 flex flex-col sm:flex-row items-center gap-4 hover:shadow-xl transition-all border border-gray-100"
                >
                  {/* Product Image */}
                  <div className="relative w-24 h-24 flex-shrink-0">
                    <img 
                      src={getImageUrl(item)} 
                      alt={item.title}
                      className="w-full h-full object-contain rounded-xl bg-gray-50 p-2"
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
                    {item.is_best && (
                      <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
                        Best Price
                      </div>
                    )}
                  </div>
                  
                  {/* Product Details */}
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="font-semibold text-gray-800 text-lg">{item.title}</h3>
                    <div className="flex items-center justify-center sm:justify-start gap-2 mt-1">
                      <span className="text-sm text-indigo-600 font-medium">{item.store}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-sm text-yellow-500 flex items-center gap-1">
                        ⭐ {item.rating?.toFixed(1) || '4.0'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-indigo-600 mt-2">
                      ₹{item.price_value?.toLocaleString()}
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-2 rounded-lg hover:bg-white transition-colors disabled:opacity-50"
                      disabled={item.quantity <= 1}
                    >
                      <FiMinus className="w-4 h-4" />
                    </button>
                    
                    <span className="w-8 text-center font-medium text-lg">{item.quantity}</span>
                    
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-2 rounded-lg hover:bg-white transition-colors"
                    >
                      <FiPlus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    title="Remove item"
                  >
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Clear Cart Button */}
            <div className="flex justify-end">
              <button
                onClick={clearCart}
                className="text-red-600 hover:text-red-700 font-medium text-sm flex items-center gap-2 px-4 py-2 hover:bg-red-50 rounded-lg transition-colors"
              >
                <FiTrash2 />
                Clear Cart
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-24 border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-medium">₹{getCartTotal().toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="text-green-600 font-medium">Free</span>
                </div>
                
                <div className="flex justify-between text-gray-600">
                  <span>Tax (GST 18%)</span>
                  <span className="font-medium">₹{calculateTax().toLocaleString()}</span>
                </div>
                
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between font-bold text-xl">
                    <span>Total</span>
                    <span className="text-indigo-600">₹{getTotalWithTax().toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Inclusive of all taxes</p>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full btn-primary py-4 mb-3 text-lg"
              >
                Proceed to Checkout
              </button>
              
              <Link
                to="/"
                className="block text-center text-sm text-gray-600 hover:text-indigo-600 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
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

export default Cart;