import React from 'react';
import { Product } from '../services/api';
import { getImageSrc, handleImageError } from '../utils/imageUtils';

interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  return (
    <div className="card card-hover relative">
      {/* Image container */}
      <div className="h-48 bg-gray-100 rounded-t-xl overflow-hidden">
        {product.ingredient_product_path ? (
          <img
            src={getImageSrc(product.ingredient_product_path)}
            alt={product.ingredient_product_name}
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full text-gray-400">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>
      
      {/* Stock indicator */}
      <div className="absolute top-3 right-3">
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
          product.stock_quantity > 0 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {product.stock_quantity > 0 ? `${product.stock_quantity} left` : 'Out of Stock'}
        </span>
      </div>
      
      {/* Content */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {product.ingredient_product_name}
        </h3>
        
        <p className="text-gray-600 text-sm mb-4">
          {product.description || 'Fresh ingredient for your cooking needs'}
        </p>
        
        {/* Price and actions */}
        <div className="flex items-center justify-between mb-4">
          <div className="text-2xl font-bold text-primary-600">
            Rs. {product.ingredient_product_price.toFixed(2)}
          </div>
          <div className="text-sm text-gray-500">
            per item
          </div>
        </div>
        
        {/* Add to cart button */}
        <button
          onClick={() => onAddToCart(product.id)}
          disabled={product.stock_quantity === 0}
          className={`w-full transition-colors duration-200 ${
            product.stock_quantity > 0
              ? 'btn-primary'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed py-3 px-6 rounded-lg'
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5-5M7 13l-2.5 5M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6" />
            </svg>
            <span>{product.stock_quantity > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default ProductCard;