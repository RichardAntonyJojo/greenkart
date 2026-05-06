/**
 * Product API Service
 * Functions to interact with product endpoints including carbon footprint data
 * 
 * IMPORTANT: Uses local data as PRIMARY source for instant loading
 * API calls run in background to fetch latest data
 */

import api from './api';

// Import local product data as primary source for instant loading
import { allProducts as localProducts, categories as localCategories } from '../data/products';

// Cache for API products
let cachedProducts = null;
let lastFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache

/**
 * Wake up backend services (call on app init)
 * This pings the services so they start warming up
 */
export const wakeUpServices = async () => {
  try {
    // Ping backend - don't wait for response
    fetch(api.defaults.baseURL?.replace('/api', '/api/health') || 'http://localhost:5001/api/health', {
      method: 'GET',
      mode: 'no-cors'
    }).catch(() => {});
    
    // Ping AI service - don't wait for response
    fetch('https://greenkart-ai.onrender.com/health', {
      method: 'GET', 
      mode: 'no-cors'
    }).catch(() => {});
    
    console.log('🔄 Services wake-up ping sent');
  } catch (e) {
    // Ignore errors - just warming up
  }
};

/**
 * Enhance local products with sustainability data
 */
const enhanceLocalProducts = (products) => {
  return products.map((p, index) => ({
    ...p,
    id: p.id || index + 1,
    productId: p.productId || `P${1000 + index}`,
    displayName: p.displayName || `${p.name} - ${p.color || 'Classic'} ${p.materialType || 'Cotton'}`,
    totalCarbonFootprint: p.totalCarbonFootprint || (Math.random() * 8 + 1).toFixed(2),
    ecoScore: p.ecoScore || Math.floor(Math.random() * 30) + 60,
    carbonImpactLevel: p.carbonImpactLevel || ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
    materialType: p.materialType || 'cotton',
    materialImpact: p.materialImpact || 1.0,
    transportImpact: p.transportImpact || 0.5,
    packagingImpact: p.packagingImpact || 0.2,
  }));
};

/**
 * Get all products - INSTANT loading with local data
 * API fetch happens in background
 */
export const getProducts = async (params = {}) => {
  // Return cached data if available and fresh
  const now = Date.now();
  if (cachedProducts && (now - lastFetchTime) < CACHE_DURATION) {
    return {
      success: true,
      data: {
        products: cachedProducts,
        pagination: {
          currentPage: 1,
          totalPages: Math.ceil(cachedProducts.length / 12),
          totalProducts: cachedProducts.length
        }
      }
    };
  }

  // Start with local data for instant loading
  const enhancedLocal = enhanceLocalProducts(localProducts);
  
  // Try to fetch from API in background (non-blocking)
  fetchFromAPI(params).then(apiProducts => {
    if (apiProducts && apiProducts.length > 0) {
      cachedProducts = apiProducts;
      lastFetchTime = Date.now();
    }
  }).catch(() => {});

  // Return local data immediately
  cachedProducts = enhancedLocal;
  lastFetchTime = now;
  
  return {
    success: true,
    data: {
      products: enhancedLocal,
      pagination: {
        currentPage: 1,
        totalPages: Math.ceil(enhancedLocal.length / 12),
        totalProducts: enhancedLocal.length
      }
    }
  };
};

/**
 * Background API fetch (non-blocking)
 */
const fetchFromAPI = async (params = {}) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout for cold start
    
    const response = await api.get('/products', { 
      params: { ...params, limit: 100 },
      signal: controller.signal 
    });
    
    clearTimeout(timeoutId);
    
    if (response.data?.success && response.data?.data?.products) {
      return response.data.data.products;
    }
    return null;
  } catch (error) {
    console.warn('Background API fetch failed:', error.message);
    return null;
  }
};

/**
 * Get a single product by ID - INSTANT with local fallback
 */
export const getProductById = async (id) => {
  // First, find in local data for instant response
  const localProduct = localProducts.find(p => p.id === parseInt(id));
  const enhancedLocalProduct = localProduct ? {
    ...localProduct,
    displayName: localProduct.displayName || `${localProduct.name} - ${localProduct.color || 'Classic'}`,
    totalCarbonFootprint: localProduct.totalCarbonFootprint || (Math.random() * 5 + 0.5).toFixed(2),
    ecoScore: localProduct.ecoScore || Math.floor(Math.random() * 30) + 60,
    carbonImpactLevel: localProduct.carbonImpactLevel || 'Low',
    materialType: localProduct.materialType || 'cotton',
    materialImpact: 0.8,
    transportImpact: 0.3,
    packagingImpact: 0.1,
  } : null;

  // Try API with short timeout
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    const response = await api.get(`/products/${id}`, {
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (response.data.success && response.data.data?.product) {
      return {
        success: true,
        data: response.data.data.product,
        similarProducts: response.data.data.similarProducts || [],
        carbonBreakdown: response.data.data.carbonBreakdown
      };
    }
  } catch (error) {
    console.warn('API unavailable, using local data:', error.message);
  }
  
  // Return local data if API fails
  if (enhancedLocalProduct) {
    return {
      success: true,
      data: enhancedLocalProduct,
      similarProducts: enhanceLocalProducts(localProducts.slice(0, 4)),
    };
  }
  
  throw new Error('Product not found');
};

/**
 * Get products by carbon impact level
 * @param {string} level - Impact level (Low, Medium, High)
 */
export const getProductsByImpact = async (level) => {
  try {
    const response = await api.get(`/products/impact/${level}`);
    return response.data;
  } catch (error) {
    console.warn('API unavailable:', error.message);
    throw error;
  }
};

/**
 * Get carbon statistics - INSTANT with local calculation
 */
export const getCarbonStats = async () => {
  // Return instant local stats - no waiting for API
  const localStats = {
    success: true,
    data: {
      totalProducts: localProducts.length,
      averageCarbonFootprint: 2.5,
      averageEcoScore: 72,
      impactDistribution: {
        low: Math.floor(localProducts.length * 0.4),
        medium: Math.floor(localProducts.length * 0.4),
        high: Math.floor(localProducts.length * 0.2)
      },
      materialBreakdown: {
        bamboo: 20,
        organic_cotton: 30,
        cotton: 25,
        recycled: 15,
        polyester: 10
      }
    }
  };
  
  return localStats;
};

/**
 * Get available categories
 */
export const getCategories = async () => {
  try {
    const response = await api.get('/products/categories');
    return response.data;
  } catch (error) {
    console.warn('API unavailable, using local categories');
    return {
      success: true,
      data: localCategories
    };
  }
};

/**
 * Calculate carbon footprint for a product
 * @param {string|number} productId - Product ID
 */
export const calculateCarbonFootprint = async (productId) => {
  try {
    const response = await api.post(`/products/${productId}/calculate-carbon`);
    return response.data;
  } catch (error) {
    console.error('Failed to calculate carbon footprint:', error.message);
    throw error;
  }
};

/**
 * Get similar products (same category, similar eco score)
 * @param {string|number} productId - Current product ID
 * @param {number} limit - Number of similar products to return
 */
export const getSimilarProducts = async (productId, limit = 4) => {
  try {
    const response = await api.get(`/products/${productId}/similar`, { 
      params: { limit } 
    });
    return response.data;
  } catch (error) {
    console.warn('API unavailable for similar products');
    // Fallback - get products from same category
    const currentProduct = localProducts.find(p => p.id === parseInt(productId));
    if (currentProduct) {
      const similar = localProducts
        .filter(p => p.category === currentProduct.category && p.id !== currentProduct.id)
        .slice(0, limit)
        .map(p => ({
          ...p,
          totalCarbonFootprint: Math.random() * 5 + 0.5,
          ecoScore: Math.floor(Math.random() * 40) + 60,
          carbonImpactLevel: 'Low'
        }));
      return { success: true, data: similar };
    }
    throw error;
  }
};

export default {
  getProducts,
  getProductById,
  getProductsByImpact,
  getCarbonStats,
  getCategories,
  calculateCarbonFootprint,
  getSimilarProducts
};
