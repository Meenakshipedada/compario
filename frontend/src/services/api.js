import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

api.interceptors.request.use(
  (config) => {
    console.log('📤 API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log('📥 API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error.message);
    return Promise.reject(error);
  }
);

// ============ AUTHENTICATION ============
export const register = (name, email, password) => {
  return api.post('/register', { name, email, password });
};

export const login = (email, password) => {
  return api.post('/login', { email, password });
};

// ============ CART ============
export const getCart = (userId) => {
  return api.get(`/cart/${userId}`);
};

export const addToCart = (item) => {
  return api.post('/cart/add', item);
};

export const updateCartItem = (itemId, quantity) => {
  return api.put(`/cart/update/${itemId}`, { quantity });
};

export const removeFromCart = (itemId) => {
  return api.delete(`/cart/remove/${itemId}`);
};

export const clearCart = (userId) => {
  return api.delete(`/cart/clear/${userId}`);
};

// ============ WISHLIST ============
export const getWishlist = (userId) => {
  return api.get(`/wishlist/${userId}`);
};

export const addToWishlist = (item) => {
  return api.post('/wishlist/add', item);
};

export const removeFromWishlist = (itemId) => {
  return api.delete(`/wishlist/remove/${itemId}`);
};

// ============ SEARCH HISTORY ============
export const getSearchHistory = (userId) => {
  return api.get(`/search/history/${userId}`);
};

export const saveSearch = (search) => {
  return api.post('/search/save', search);
};

// ============ PRODUCTS ============
export const predictProduct = (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  
  return api.post('/predict', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const searchProducts = (brand, model) => {
  return api.get('/search', {
    params: { brand, model },
  });
};

// ============ HEALTH CHECK ============
export const healthCheck = () => {
  return api.get('/health');
};

export default api;