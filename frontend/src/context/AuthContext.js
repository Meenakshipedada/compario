import React, { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, register as apiRegister } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for saved user in sessionStorage only (cleared when browser closes)
    const savedUser = sessionStorage.getItem('user');
    const savedToken = sessionStorage.getItem('token');
    
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await apiLogin(email, password);
      
      if (response.data.success) {
        const userData = response.data.user;
        
        // Set user in state
        setUser(userData);
        
        // Save to sessionStorage only (cleared when browser closes)
        sessionStorage.setItem('user', JSON.stringify(userData));
        sessionStorage.setItem('token', response.data.token || 'demo-token');
        
        toast.success('Logged in successfully!');
        return { success: true };
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // Check specific error message
      const errorMsg = error.response?.data?.error || 'Login failed';
      
      if (errorMsg.includes('not registered') || errorMsg.includes('not found') || errorMsg.includes('invalid email')) {
        toast.error('Account not found. Please sign up first.');
      } else {
        toast.error(errorMsg);
      }
      
      return { 
        success: false, 
        error: errorMsg,
        needsSignup: errorMsg.includes('not registered') || errorMsg.includes('not found')
      };
    }
  };

  const signup = async (name, email, password) => {
    try {
      const response = await apiRegister(name, email, password);
      
      if (response.data.success) {
        const userData = response.data.user;
        setUser(userData);
        sessionStorage.setItem('user', JSON.stringify(userData));
        sessionStorage.setItem('token', response.data.token || 'demo-token');
        toast.success('Account created successfully!');
        return { success: true };
      }
    } catch (error) {
      console.error('Signup error:', error);
      
      let errorMsg = error.response?.data?.error || 'Signup failed';
      
      if (errorMsg.includes('already registered') || errorMsg.includes('already exists')) {
        errorMsg = 'Email already registered. Please sign in instead.';
      }
      
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const logout = () => {
    setUser(null);
    // Clear sessionStorage only
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
    toast.success('Logged out successfully');
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};