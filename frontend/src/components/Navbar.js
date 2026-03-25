import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiShoppingCart, FiHeart, FiUser, FiMenu, FiX, FiLogOut, FiSettings, FiHome, FiInfo, FiHelpCircle, FiThumbsUp } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { user, logout } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/', icon: <FiHome /> },
    { name: 'Recommendations', path: '/recommendations', icon: <FiThumbsUp /> }, // Added Recommendations
    { name: 'How It Works', path: '/how-it-works', icon: <FiInfo /> },
    { name: 'About', path: '/about', icon: <FiInfo /> },
    { name: 'FAQ', path: '/faq', icon: <FiHelpCircle /> },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsOpen(false);
    setDropdownOpen(false);
  };

  const cartCount = getCartCount();

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 shadow-lg' 
        : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'
    }`}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          {/* Logo */}
          <Link 
            to="/" 
            className="text-2xl md:text-3xl font-bold text-white hover:text-yellow-300 transition-colors"
            onClick={() => setIsOpen(false)}
          >
            Compario
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-8">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className="px-3 py-2 text-white hover:text-yellow-300 transition-colors rounded-lg hover:bg-white/10 flex items-center space-x-1"
              >
                <span className="text-lg">{link.icon}</span>
                <span>{link.name}</span>
              </Link>
            ))}
          </div>

          {/* Right Icons - Desktop */}
          <div className="hidden md:flex items-center space-x-2 lg:space-x-4">
            {user ? (
              <>
                <Link 
                  to="/wishlist" 
                  className="relative p-2 text-white hover:text-yellow-300 transition-colors rounded-lg hover:bg-white/10"
                >
                  <FiHeart className="w-5 h-5" />
                </Link>
                
                <Link 
                  to="/cart" 
                  className="relative p-2 text-white hover:text-yellow-300 transition-colors rounded-lg hover:bg-white/10"
                >
                  <FiShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-yellow-400 text-purple-900 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                      {cartCount}
                    </span>
                  )}
                </Link>
                
                {/* User Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center space-x-2 p-2 text-white hover:text-yellow-300 transition-colors rounded-lg hover:bg-white/10"
                  >
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {user.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm font-medium">{user.name?.split(' ')[0]}</span>
                  </button>
                  
                  {/* Dropdown Menu */}
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-2 z-50">
                      <div className="px-4 py-3 border-b">
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                      <Link 
                        to="/dashboard" 
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-indigo-50 text-gray-700 transition-colors"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <FiSettings className="w-4 h-4" />
                        <span>Dashboard</span>
                      </Link>
                      <Link 
                        to="/profile" 
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-indigo-50 text-gray-700 transition-colors"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <FiUser className="w-4 h-4" />
                        <span>Profile</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-2 w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 transition-colors"
                      >
                        <FiLogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/signin" 
                  className="px-4 py-2 text-white hover:text-yellow-300 font-medium transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  to="/signup" 
                  className="px-4 py-2 bg-yellow-400 text-purple-900 rounded-lg hover:bg-yellow-300 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-white hover:text-yellow-300 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Toggle menu"
          >
            {isOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden"
            >
              <div className="py-4 space-y-1 border-t border-white/20">
                {navLinks.map(link => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="flex items-center space-x-2 px-4 py-3 text-white hover:text-yellow-300 hover:bg-white/10 rounded-lg transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    <span className="text-lg">{link.icon}</span>
                    <span>{link.name}</span>
                  </Link>
                ))}

                {user ? (
                  <>
                    <div className="px-4 py-3 border-t border-white/20">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                          <span className="text-white font-semibold">
                            {user.name?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-white">{user.name}</p>
                          <p className="text-sm text-white/80">{user.email}</p>
                        </div>
                      </div>
                    </div>

                    <Link
                      to="/dashboard"
                      className="flex items-center space-x-2 px-4 py-3 text-white hover:text-yellow-300 hover:bg-white/10 rounded-lg transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <FiSettings className="w-5 h-5" />
                      <span>Dashboard</span>
                    </Link>

                    <Link
                      to="/profile"
                      className="flex items-center space-x-2 px-4 py-3 text-white hover:text-yellow-300 hover:bg-white/10 rounded-lg transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <FiUser className="w-5 h-5" />
                      <span>Profile</span>
                    </Link>

                    <Link
                      to="/wishlist"
                      className="flex items-center space-x-2 px-4 py-3 text-white hover:text-yellow-300 hover:bg-white/10 rounded-lg transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <FiHeart className="w-5 h-5" />
                      <span>Wishlist</span>
                    </Link>

                    <Link
                      to="/cart"
                      className="flex items-center justify-between px-4 py-3 text-white hover:text-yellow-300 hover:bg-white/10 rounded-lg transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="flex items-center space-x-2">
                        <FiShoppingCart className="w-5 h-5" />
                        <span>Cart</span>
                      </div>
                      {cartCount > 0 && (
                        <span className="bg-yellow-400 text-purple-900 text-xs px-2 py-1 rounded-full font-bold">
                          {cartCount}
                        </span>
                      )}
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 w-full px-4 py-3 text-red-200 hover:text-red-300 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <FiLogOut className="w-5 h-5" />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <div className="px-4 py-4 space-y-3 border-t border-white/20">
                    <Link
                      to="/signin"
                      className="block w-full px-4 py-3 text-center text-white border-2 border-white/50 rounded-lg font-medium hover:bg-white/10 transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      className="block w-full px-4 py-3 text-center bg-yellow-400 text-purple-900 rounded-lg font-medium hover:bg-yellow-300 transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

export default Navbar;