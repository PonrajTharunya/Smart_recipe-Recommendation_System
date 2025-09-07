import React, { useState, useEffect } from 'react';
import { Product, getProducts, addToCart } from '../services/api';
import ProductCard from '../components/ProductCard';
import Cart from '../components/Cart';
import ThemeToggle from '../components/ThemeToggle';

const ProductListing: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItemCount, setCartItemCount] = useState(0);

  useEffect(() => {
    // Generate or get session ID from localStorage
    let storedSessionId = localStorage.getItem('sessionId');
    if (!storedSessionId) {
      storedSessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('sessionId', storedSessionId);
    }
    setSessionId(storedSessionId);

    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const productsData = await getProducts();
      setProducts(productsData);
    } catch (err) {
      setError('Failed to load products');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId: number) => {
    try {
      await addToCart(sessionId, productId, 1);
      setCartItemCount(prev => prev + 1);
      
      // Show success message
      const product = products.find(p => p.id === productId);
      if (product) {
        alert(`Added ${product.ingredient_product_name} to cart!`);
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Failed to add item to cart');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white dark:bg-secondary-800 rounded-full shadow-soft mb-4">
            <div className="spinner w-8 h-8 text-primary-600"></div>
          </div>
          <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">Loading Products</h3>
          <p className="text-secondary-500 dark:text-secondary-400">Please wait while we fetch the latest ingredients...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 flex items-center justify-center">
        <div className="card p-8 text-center max-w-md mx-4">
          <div className="w-16 h-16 mx-auto bg-danger-100 dark:bg-danger-900/30 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-danger-600 dark:text-danger-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">Something went wrong</h3>
          <p className="text-danger-600 dark:text-danger-400 mb-6">{error}</p>
          <button
            onClick={fetchProducts}
            className="btn-primary"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Clean Modern Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  ShopMart
                </h1>
                <p className="text-sm text-gray-600">
                  Fresh ingredients & delicious recipes
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
              >
                <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5-5M7 13l-2.5 5M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6" />
                </svg>
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-sm font-bold rounded-full h-6 w-6 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </button>
              <a
                href="/admin"
                className="btn-secondary text-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Admin Panel
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Simple Hero Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              Fresh Ingredients
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Choose from our selection of fresh ingredients and get AI-powered recipe recommendations tailored just for you!
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              <div className="flex items-center space-x-2 text-green-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="font-medium">Premium Quality</span>
              </div>
              <div className="flex items-center space-x-2 text-blue-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span className="font-medium">Fast Delivery</span>
              </div>
              <div className="flex items-center space-x-2 text-purple-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364-.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span className="font-medium">AI Recipe Suggestions</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {products.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-32 h-32 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-8">
              <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 009.586 13H7" />
              </svg>
            </div>
            <h3 className="text-4xl font-bold text-gray-900 mb-4">
              No Products Available
            </h3>
            <p className="text-gray-600 text-xl max-w-lg mx-auto leading-relaxed">
              We're currently updating our inventory with fresh ingredients. Please check back soon!
            </p>
            <div className="mt-8 bg-blue-50 inline-block px-6 py-3 rounded-lg">
              <div className="flex items-center space-x-3 text-blue-600">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <span className="font-medium">Check back soon for updates!</span>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Section header */}
            <div className="mb-16 text-center">
              <div className="inline-block bg-primary-100 rounded-full px-6 py-2 mb-6">
                <span className="text-primary-800 font-semibold text-sm">Premium Ingredient Collection</span>
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
                Choose Your Fresh Ingredients
              </h2>
              <p className="text-gray-600 text-xl max-w-3xl mx-auto leading-relaxed mb-8">
                Select from our collection of premium fresh ingredients. Each purchase unlocks personalized AI-powered recipe recommendations tailored to your cooking preferences!
              </p>
              
              {/* Feature badges */}
              <div className="flex flex-wrap justify-center gap-4 mb-8">
                <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                    <span className="text-sm font-medium">Farm Fresh</span>
                  </div>
                </div>
                <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full" />
                    <span className="text-sm font-medium">Fast Delivery</span>
                  </div>
                </div>
                <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-600 rounded-full" />
                    <span className="text-sm font-medium">AI Recipes</span>
                  </div>
                </div>
                <div className="bg-pink-100 text-pink-800 px-4 py-2 rounded-full">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-pink-600 rounded-full" />
                    <span className="text-sm font-medium">Premium Quality</span>
                  </div>
                </div>
              </div>
              
              {/* Products count indicator */}
              <div className="bg-gray-100 inline-block px-6 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-gray-700 font-medium">{products.length} Ingredients Available</span>
                </div>
              </div>
            </div>
            
            {/* Product grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
            
            {/* Call-to-action section */}
            <div className="mt-20 text-center">
              <div className="bg-gray-50 p-8 max-w-2xl mx-auto rounded-xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Ready to Start Cooking?
                </h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Add your favorite ingredients to the cart and unlock personalized recipe recommendations powered by AI!
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <div className="flex items-center space-x-2 text-green-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="font-medium">Instant Recipe Ideas</span>
                  </div>
                  <div className="flex items-center space-x-2 text-blue-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span className="font-medium">Smart Cooking Tips</span>
                  </div>
                  <div className="flex items-center space-x-2 text-purple-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    <span className="font-medium">Personalized for You</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Modern Cart */}
      <Cart
        sessionId={sessionId}
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
      />
      
      {/* Footer */}
      <footer className="bg-white dark:bg-secondary-800 border-t border-secondary-200 dark:border-secondary-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-secondary-500 dark:text-secondary-400">
              © 2024 ShopMart. Bringing you fresh ingredients and amazing recipes.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ProductListing;