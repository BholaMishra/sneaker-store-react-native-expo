import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Product } from '../types';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://fakestoreapi.com';
const CACHE_KEY = 'products_cache';
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(
  (config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API] ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('[API Error]', error?.message);
    return Promise.reject(error);
  }
);

interface CachedData {
  data: Product[];
  timestamp: number;
}

export const fetchProducts = async (): Promise<Product[]> => {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed: CachedData = JSON.parse(cached);
      const isExpired = Date.now() - parsed.timestamp > CACHE_DURATION;
      if (!isExpired) {
        console.log('[Cache] Returning cached products');
        return parsed.data;
      }
    }

    const response = await apiClient.get<Product[]>('/products');
    const products = response.data;

    await AsyncStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data: products, timestamp: Date.now() } as CachedData)
    );

    return products;
  } catch (error) {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed: CachedData = JSON.parse(cached);
        console.log('[Cache] Returning stale cache (offline)');
        return parsed.data;
      }
    } catch {}
    throw error;
  }
};

export const fetchProductById = async (id: number): Promise<Product> => {
  const response = await apiClient.get<Product>(`/products/${id}`);
  return response.data;
};

export default apiClient;