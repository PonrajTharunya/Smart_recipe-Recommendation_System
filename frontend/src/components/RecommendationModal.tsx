import React, { useState } from 'react';
import { RecommendationResponse, Recommendation, getProducts, addToCart, Product } from '../services/api';
import { getImageSrc, handleImageError } from '../utils/imageUtils';

interface RecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  recommendations: RecommendationResponse;
  sessionId: string;
  onRefreshCart: () => void;
}

const RecommendationModal: React.FC<RecommendationModalProps> = ({
  isOpen,
  onClose,
  recommendations,
  sessionId,
  onRefreshCart
}) => {
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [expandedRecipe, setExpandedRecipe] = useState<number | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      console.log('Recommendations received:', recommendations);
      fetchAvailableProducts();
    }
  }, [isOpen]);

  const fetchAvailableProducts = async () => {
    try {
      setLoadingProducts(true);
      const products = await getProducts();
      setAvailableProducts(products);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleAddMissingIngredient = async (ingredientName: string) => {
    // Find matching product by name (case-insensitive partial match)
    const matchingProduct = availableProducts.find(product =>
      product.ingredient_product_name.toLowerCase().includes(ingredientName.toLowerCase()) ||
      ingredientName.toLowerCase().includes(product.ingredient_product_name.toLowerCase())
    );

    if (matchingProduct) {
      try {
        await addToCart(sessionId, matchingProduct.id, 1);
        onRefreshCart();
        alert(`Added ${matchingProduct.ingredient_product_name} to cart!`);
      } catch (error) {
        console.error('Failed to add to cart:', error);
        alert('Failed to add item to cart');
      }
    } else {
      alert(`Sorry, ${ingredientName} is not available in our store.`);
    }
  };

  const toggleRecipeExpansion = (recipeId: number) => {
    setExpandedRecipe(expandedRecipe === recipeId ? null : recipeId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden">
      {/* Clean backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      
      <div 
        className="absolute inset-4 bg-white rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col h-full">
          {/* Clean header */}
          <div className="bg-white border-b border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-primary-600 rounded-lg flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364-.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Recipe Recommendations
                  </h2>
                  <p className="text-gray-600 mt-1 text-sm">
                    Based on your ingredients: 
                    <span className="ml-1 font-medium text-primary-600">
                      {recommendations.user_ingredients.join(', ')}
                    </span>
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-gray-500 text-xs">{recommendations.total_recommendations} recipes found</span>
                  </div>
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

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {recommendations.recommendations.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-32 h-32 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-8">
                  <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364-.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  No recipes found
                </h3>
                <p className="text-gray-600 text-lg">We couldn't find any recipes for your current ingredients. Try adding more items to your cart!</p>
              </div>
            ) : (
              <div className="space-y-6">
                {recommendations.recommendations.map((recipe: Recommendation, index: number) => (
                  <div 
                    key={recipe.id} 
                    className="card p-6 hover:shadow-lg transition-all duration-200"
                  >
                    
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {/* Recipe badges */}
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                          <div className="bg-purple-100 text-purple-800 px-3 py-1.5 rounded-full">
                            <div className="flex items-center space-x-1">
                              <div className="w-2 h-2 bg-purple-600 rounded-full" />
                              <span className="text-xs font-semibold">#{recipe.rank}</span>
                            </div>
                          </div>
                          <div className="bg-blue-100 text-blue-800 px-3 py-1.5 rounded-full">
                            <div className="flex items-center space-x-1">
                              <div className="w-2 h-2 bg-blue-600 rounded-full" />
                              <span className="text-xs font-semibold">{recipe.match_percentage || 0}% Match</span>
                            </div>
                          </div>
                          <div className="bg-green-100 text-green-800 px-3 py-1.5 rounded-full">
                            <div className="flex items-center space-x-1">
                              <div className="w-2 h-2 bg-green-600 rounded-full" />
                              <span className="text-xs font-semibold">{recipe.TotalTimeInMins} mins</span>
                            </div>
                          </div>
                        </div>
                        
                        <h3 className="text-xl font-bold text-gray-900 mb-3">
                          {recipe.TranslatedRecipeName}
                        </h3>
                        
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-xs">
                            <div className="flex items-center space-x-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              <span className="font-semibold">{recipe.Cuisine} Cuisine</span>
                            </div>
                          </div>
                          <span className="text-gray-400">•</span>
                          <span className="text-gray-600 text-xs">Traditional recipe</span>
                        </div>

                        {/* Ingredient analysis */}
                        <div className="mb-6">
                          <div className="bg-gray-50 p-4 rounded-lg mb-4">
                            <div className="flex items-center justify-between text-sm">
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-blue-600 rounded-full" />
                                <span className="text-gray-700 font-medium">Ingredient Analysis:</span>
                              </div>
                              <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-1">
                                  <span className="text-green-600 font-semibold">{recipe.matched_ingredients || 0}</span>
                                  <span className="text-gray-600">✓ you have</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <span className="text-red-600 font-semibold">{(recipe.total_ingredients || recipe.Ingredient_count || 0) - (recipe.matched_ingredients || 0)}</span>
                                  <span className="text-gray-600">needed</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <span className="text-gray-900 font-semibold">{recipe.total_ingredients || recipe.Ingredient_count || 0}</span>
                                  <span className="text-gray-600">total</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {recipe.missing_ingredients && recipe.missing_ingredients.length > 0 ? (
                            <div className="border border-yellow-200 bg-yellow-50 p-5 rounded-lg">
                              <div className="flex items-center space-x-2 mb-4">
                                <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                </svg>
                                <h4 className="font-bold text-yellow-800">Missing Ingredients:</h4>
                              </div>
                              <div className="grid grid-cols-1 gap-3">
                                {recipe.missing_ingredients.slice(0, 5).map((ingredient, ingredientIndex) => (
                                  <div key={ingredientIndex} className="bg-white p-3 rounded-lg flex items-center justify-between shadow-sm">
                                    <div className="flex items-center space-x-3">
                                      <div className="w-2 h-2 bg-red-500 rounded-full" />
                                      <span className="text-gray-900 text-sm font-medium">{ingredient}</span>
                                    </div>
                                    <button
                                      onClick={() => handleAddMissingIngredient(ingredient)}
                                      disabled={loadingProducts}
                                      className="btn-secondary text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      {loadingProducts ? (
                                        <div className="spinner w-3 h-3" />
                                      ) : (
                                        <>Add to Cart</>
                                      )}
                                    </button>
                                  </div>
                                ))}
                                {recipe.missing_ingredients.length > 5 && (
                                  <div className="bg-gray-100 p-2 rounded-lg text-center">
                                    <span className="text-gray-600 text-xs">
                                      ... and {recipe.missing_ingredients.length - 5} more ingredients
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="border border-green-200 bg-green-50 p-5 rounded-lg">
                              <div className="flex items-center space-x-2 mb-3">
                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <h4 className="font-bold text-green-800">Perfect Match - All Ingredients Available!</h4>
                              </div>
                              <div className="bg-white p-3 rounded-lg text-sm text-gray-700 leading-relaxed">
                                <strong className="text-green-700">Complete Recipe:</strong> {recipe.TranslatedIngredients}
                              </div>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => toggleRecipeExpansion(recipe.id)}
                          className="btn-secondary text-sm"
                        >
                          <div className="flex items-center space-x-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={expandedRecipe === recipe.id ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"} />
                            </svg>
                            <span>{expandedRecipe === recipe.id ? 'Hide Details' : 'Show Details'}</span>
                          </div>
                        </button>

                        {expandedRecipe === recipe.id && (
                          <div className="mt-6">
                            <div className="bg-gray-50 p-5 rounded-lg border-t border-gray-200 space-y-4">
                              <div>
                                <div className="flex items-center space-x-2 mb-3">
                                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                  </svg>
                                  <h4 className="font-bold text-green-700">Complete Ingredient List:</h4>
                                </div>
                                <div className="bg-white p-4 rounded-lg text-sm text-gray-700 leading-relaxed">
                                  {recipe.TranslatedIngredients}
                                </div>
                              </div>
                              
                              <div>
                                <div className="flex items-center space-x-2 mb-3">
                                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                  </svg>
                                  <h4 className="font-bold text-blue-700">Cooking Instructions:</h4>
                                </div>
                                <div className="bg-white p-4 rounded-lg text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                  {recipe.TranslatedInstructions}
                                </div>
                              </div>

                              {recipe.howtomakecuisine && (
                                <div>
                                  <div className="flex items-center space-x-2 mb-3">
                                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                    <h4 className="font-bold text-purple-700">Chef Tips:</h4>
                                  </div>
                                  <div className="bg-white border border-purple-200 p-4 rounded-lg text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                    {recipe.howtomakecuisine}
                                  </div>
                                </div>
                              )}
                              
                              {recipe.URL && (
                                <div className="pt-2">
                                  <a
                                    href={recipe.URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-secondary text-sm inline-flex items-center space-x-2"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                    </svg>
                                    <span>View Original Recipe</span>
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Recipe image */}
                      <div className="ml-6 flex-shrink-0">
                        <div className="relative w-36 h-36 rounded-lg overflow-hidden bg-gray-100">
                          {recipe.image_url ? (
                            <img
                              src={getImageSrc(recipe.image_url)}
                              alt={recipe.TranslatedRecipeName}
                              className="w-full h-full object-cover"
                              onError={handleImageError}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                          
                          {/* Rank indicator */}
                          <div className="absolute -top-2 -left-2">
                            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm">
                              #{recipe.rank}
                            </div>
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
          <div className="bg-white border-t border-gray-200 p-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <p className="text-gray-700 font-medium">
                  Found {recommendations.total_recommendations} recipes for you!
                </p>
              </div>
              <button
                onClick={onClose}
                className="btn-primary"
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5-5M7 13l-2.5 5M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6" />
                  </svg>
                  <span>Continue Shopping</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecommendationModal;