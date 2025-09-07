import React, { useState, useEffect } from 'react';
import { CartItem, CartResponse, getCart, updateCartItem, removeFromCart, getRecommendations, RecommendationResponse } from '../services/api';
import RecommendationModal from './RecommendationModal';
import CheckoutModal from './CheckoutModal';

interface CartProps {
  sessionId: string;
  isOpen: boolean;
  onClose: () => void;
}

const Cart: React.FC<CartProps> = ({ sessionId, isOpen, onClose }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendationResponse | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [cartData, setCartData] = useState<CartResponse | null>(null);

  useEffect(() => {
    if (isOpen && sessionId) {
      fetchCart();
    }
  }, [isOpen, sessionId]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const cartResponse = await getCart(sessionId);
      setCartItems(cartResponse.cart_items);
      setTotalAmount(cartResponse.total_amount);
      setTotalItems(cartResponse.total_items);
      setCartData(cartResponse);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (productId: number, quantity: number) => {
    try {
      await updateCartItem(sessionId, productId, quantity);
      await fetchCart();
    } catch (error) {
      console.error('Failed to update cart:', error);
    }
  };

  const handleRemoveItem = async (productId: number) => {
    try {
      await removeFromCart(sessionId, productId);
      await fetchCart();
    } catch (error) {
      console.error('Failed to remove item:', error);
    }
  };

  const handleGetRecommendations = async () => {
    try {
      setLoading(true);
      const recommendationData = await getRecommendations(sessionId);
      setRecommendations(recommendationData);
      setShowRecommendations(true);
    } catch (error) {
      console.error('Failed to get recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderSuccess = (orderNumber: string) => {
    alert(`Order ${orderNumber} placed successfully!`);
    
    // Download receipt
    const downloadReceipt = () => {
      const receiptUrl = `http://localhost:5000/api/orders/${orderNumber}/receipt`;
      const link = document.createElement('a');
      link.href = receiptUrl;
      link.download = `receipt-${orderNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    
    setTimeout(downloadReceipt, 1000); // Give a short delay before downloading
    fetchCart(); // Refresh cart (should be empty after successful order)
    setShowCheckout(false);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Clean backdrop */}
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />
        
        {/* Cart panel */}
        <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl">
          <div className="flex flex-col h-full">
            {/* Clean header */}
            <div className="bg-white border-b border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5-5M7 13l-2.5 5M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Shopping Cart</h2>
                    <p className="text-gray-600 text-sm">{totalItems} items</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <svg className="w-6 h-6 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {loading ? (
                <div className="flex flex-col justify-center items-center h-32">
                  <div className="spinner mb-4"></div>
                  <p className="text-gray-600 text-sm">Loading your items...</p>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-6">
                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5-5M7 13l-2.5 5M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Your cart is empty
                  </h3>
                  <p className="text-gray-600">Add some ingredients to get started!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item, index) => (
                    <div 
                      key={item.id} 
                      className="card p-4"
                    >
                      <div className="flex items-center space-x-4">
                        {/* Product image */}
                        <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100">
                          {item.product.ingredient_product_path ? (
                            <img
                              src={item.product.ingredient_product_path}
                              alt={item.product.ingredient_product_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                          {/* Quantity indicator */}
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center text-xs font-bold text-white">
                            {item.quantity}
                          </div>
                        </div>
                        
                        {/* Product details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 mb-1 truncate">
                            {item.product.ingredient_product_name}
                          </h3>
                          <div className="flex items-center space-x-2 mb-3">
                            <span className="text-sm text-gray-600">Rs. {item.product.ingredient_product_price.toFixed(2)}</span>
                            <span className="text-gray-400">•</span>
                            <span className="text-xs text-gray-500">per item</span>
                          </div>
                          
                          {/* Quantity controls */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleUpdateQuantity(item.product_id, Math.max(1, item.quantity - 1))}
                                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-colors duration-200"
                              >
                                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                </svg>
                              </button>
                              
                              <div className="bg-gray-100 px-3 py-1 rounded-lg min-w-[2rem] text-center">
                                <span className="text-gray-900 font-semibold">{item.quantity}</span>
                              </div>
                              
                              <button
                                onClick={() => handleUpdateQuantity(item.product_id, item.quantity + 1)}
                                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-colors duration-200"
                              >
                                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                              </button>
                            </div>
                            
                            {/* Remove button */}
                            <button
                              onClick={() => handleRemoveItem(item.product_id)}
                              className="px-3 py-1.5 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors duration-200"
                            >
                              <div className="flex items-center space-x-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                <span>Remove</span>
                              </div>
                            </button>
                          </div>
                        </div>
                        
                        {/* Item total price */}
                        <div className="text-right">
                          <div className="bg-gray-50 px-3 py-2 rounded-lg">
                            <div className="text-lg font-semibold text-gray-900">
                              Rs. {(item.product.ingredient_product_price * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="bg-white border-t border-gray-200 p-6 space-y-4">
                {/* Total section */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">Total:</span>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">
                        Rs. {totalAmount.toFixed(2)}
                      </div>
                      <div className="text-xs text-gray-600">{totalItems} items</div>
                    </div>
                  </div>
                </div>
                
                {/* Action buttons */}
                <div className="space-y-3">
                  <button
                    onClick={handleGetRecommendations}
                    disabled={loading}
                    className="w-full btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364-.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      <span>
                        {loading ? (
                          <>
                            <div className="spinner w-4 h-4 mr-2 inline-block" />
                            Loading...
                          </>
                        ) : (
                          'Get Recipe Recommendations'
                        )}
                      </span>
                    </div>
                  </button>
                  
                  <button
                    className="w-full btn-primary"
                    onClick={() => setShowCheckout(true)}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      <span>Proceed to Checkout</span>
                    </div>
                  </button>
                </div>
                
                {/* Feature indicators */}
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <div className="bg-gray-100 px-3 py-1 rounded-full text-xs">
                    <div className="flex items-center space-x-1 text-green-600">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                      <span className="font-medium">Secure Payment</span>
                    </div>
                  </div>
                  <div className="bg-gray-100 px-3 py-1 rounded-full text-xs">
                    <div className="flex items-center space-x-1 text-blue-600">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      <span className="font-medium">Fast Delivery</span>
                    </div>
                  </div>
                  <div className="bg-gray-100 px-3 py-1 rounded-full text-xs">
                    <div className="flex items-center space-x-1 text-purple-600">
                      <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                      <span className="font-medium">AI Recipes</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recommendation Modal */}
      {showRecommendations && recommendations && (
        <RecommendationModal
          isOpen={showRecommendations}
          onClose={() => setShowRecommendations(false)}
          recommendations={recommendations}
          sessionId={sessionId}
          onRefreshCart={fetchCart}
        />
      )}

      {/* Checkout Modal */}
      {showCheckout && cartData && (
        <CheckoutModal
          isOpen={showCheckout}
          onClose={() => setShowCheckout(false)}
          cartData={cartData}
          sessionId={sessionId}
          onOrderSuccess={handleOrderSuccess}
        />
      )}
    </>
  );
};

export default Cart;