import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Product {
  id: number;
  ingredient_product_name: string;
  ingredient_product_price: number;
  ingredient_product_path: string;
  description: string;
  stock_quantity: number;
  is_active: boolean;
}

export interface CartItem {
  id: number;
  session_id: string;
  product_id: number;
  quantity: number;
  product: Product;
  added_at: string;
}

export interface CartResponse {
  status: string;
  cart_items: CartItem[];
  total_amount: number;
  total_items: number;
}

export interface Recommendation {
  id: number;
  rank: number;
  TranslatedRecipeName: string;
  TranslatedIngredients: string;
  TotalTimeInMins: number;
  Cuisine: string;
  TranslatedInstructions: string;
  URL: string;
  CleanedIngredients: string;
  image_url: string;
  Ingredient_count: number;
  match_percentage: number;
  matched_ingredients: number;
  total_ingredients: number;
  missing_ingredients: string[];
  howtomakecuisine?: string;
}

export interface RecommendationResponse {
  status: string;
  user_ingredients: string[];
  recommendations: Recommendation[];
  total_recommendations: number;
}

// Product API
export const getProducts = async (): Promise<Product[]> => {
  const response = await api.get<{status: string; products: Product[]}>('/products');
  return response.data.products;
};

export const getProduct = async (productId: number): Promise<Product> => {
  const response = await api.get<{status: string; product: Product}>(`/products/${productId}`);
  return response.data.product;
};

// Cart API
export const getCart = async (sessionId: string): Promise<CartResponse> => {
  const response = await api.get<CartResponse>(`/cart/${sessionId}`);
  return response.data;
};

export const addToCart = async (sessionId: string, productId: number, quantity: number = 1): Promise<{session_id: string}> => {
  const response = await api.post<{status: string; session_id: string}>('/cart/add', {
    session_id: sessionId,
    product_id: productId,
    quantity,
  });
  return response.data;
};

export const removeFromCart = async (sessionId: string, productId: number): Promise<void> => {
  await api.delete('/cart/remove', {
    data: {
      session_id: sessionId,
      product_id: productId,
    },
  });
};

export const updateCartItem = async (sessionId: string, productId: number, quantity: number): Promise<void> => {
  await api.put('/cart/update', {
    session_id: sessionId,
    product_id: productId,
    quantity,
  });
};

// Recommendation API
export const getRecommendations = async (sessionId: string): Promise<RecommendationResponse> => {
  const response = await api.post<RecommendationResponse>('/recommendations', {
    session_id: sessionId,
  });
  return response.data;
};

// Admin API
export interface Cuisine {
  id?: number;
  TranslatedRecipeName: string;
  TranslatedIngredients: string;
  TotalTimeInMins: number;
  Cuisine: string;
  TranslatedInstructions: string;
  URL: string;
  CleanedIngredients: string;
  image_url: string;
  Ingredient_count: number;
  howtomakecuisine?: string;
}

export const getCuisines = async (page: number = 1, perPage: number = 20) => {
  const response = await api.get(`/admin/cuisines?page=${page}&per_page=${perPage}`);
  return response.data;
};

export const addCuisine = async (cuisine: Cuisine): Promise<void> => {
  await api.post('/admin/cuisines', cuisine);
};

export const getAvailableProducts = async (): Promise<Product[]> => {
  const response = await api.get<{status: string; products: Product[]}>('/admin/products');
  return response.data.products;
};

export const addProduct = async (product: Omit<Product, 'id' | 'is_active'>): Promise<void> => {
  await api.post('/admin/products', product);
};

export const loadCSVData = async (): Promise<void> => {
  await api.post('/load-csv-data');
};

// CRUD operations for Cuisines
export const updateCuisine = async (cuisineId: number, cuisineData: Partial<Cuisine>): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/admin/cuisines/${cuisineId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cuisineData),
  });
  
  if (!response.ok) {
    throw new Error('Failed to update cuisine');
  }
};

export const deleteCuisine = async (cuisineId: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/admin/cuisines/${cuisineId}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    throw new Error('Failed to delete cuisine');
  }
};

// CRUD operations for Products
export const updateProduct = async (productId: number, productData: Partial<Product>): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/admin/products/${productId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(productData),
  });
  
  if (!response.ok) {
    throw new Error('Failed to update product');
  }
};

export const deleteProduct = async (productId: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/admin/products/${productId}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    throw new Error('Failed to delete product');
  }
};

export default api;