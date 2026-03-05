SneakerStore – Full Setup & E2E Testing Guide

This document explains the complete setup process, project flow and E2E testing.

1. Project Setup (Expo + Expo Router)

Step 1: Create Project
npx create-expo-app SneakerStore
cd SneakerStore

Step 2: Install Dependencies
npm install expo-router
npm install axios
npm install @react-native-async-storage/async-storage
npm install nativewind tailwindcss
npm install @expo/vector-icons

Step 3: Enable Expo Router
In package.json:
"main": "expo-router/entry"

In app.json plugins:
"plugins": ["expo-router"]

2. Folder Structure
app/
  _layout.tsx
  index.tsx
  product/[id].tsx

components/
  ProductCard.tsx
  ProductCardSkeleton.tsx
  ProductDetailSkeleton.tsx
  SearchBar.tsx
  StarRating.tsx

hooks/
  useProducts.ts

services/
  api.ts

types/
  index.ts

3. API Integration

Base API: https://fakestoreapi.com
Environment file: EXPO_PUBLIC_API_URL=https://fakestoreapi.com

Features:
• Axios instance
• Request/Response interceptors
• 1 hour cache
• Offline fallback
• AsyncStorage support

4. App Flow

Home Screen
• Fetch products
• Search filtering
• Pull-to-refresh
• Offline banner
• Skeleton loader

Product Detail Screen
• Fetch product by ID
• Image preview
• Animated entry
• Read more toggle
• Add to cart
• Rating system

5. E2E Testing Flow

We test:
1. App Launch
2. Products Load
3. Search Feature
4. Open Product Detail
5. Add To Cart
6. Go Back to Home