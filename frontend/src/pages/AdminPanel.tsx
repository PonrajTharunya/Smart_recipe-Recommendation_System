import React, { useState, useEffect } from 'react';
import { Cuisine, Product, getCuisines, addCuisine, addProduct, loadCSVData, getAvailableProducts, updateCuisine, deleteCuisine, updateProduct, deleteProduct } from '../services/api';
import { uploadCuisineImage, uploadProductImage } from '../services/uploadService';
import ThemeToggle from '../components/ThemeToggle';

const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'cuisines' | 'products' | 'import'>('cuisines');
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Cuisine form state
  const [cuisineForm, setCuisineForm] = useState({
    TranslatedRecipeName: '',
    TranslatedIngredients: '',
    TotalTimeInMins: '',
    Cuisine: '',
    TranslatedInstructions: '',
    URL: '',
    CleanedIngredients: '',
    image_url: '',
    Ingredient_count: '',
    howtomakecuisine: ''
  });

  // Product form state
  const [productForm, setProductForm] = useState({
    ingredient_product_name: '',
    ingredient_product_price: '',
    ingredient_product_path: '',
    description: '',
    stock_quantity: ''
  });

  // Edit mode states
  const [editingCuisine, setEditingCuisine] = useState<Cuisine | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showCuisineForm, setShowCuisineForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);

  useEffect(() => {
    if (activeTab === 'cuisines') {
      fetchCuisines();
      fetchAvailableProducts();
    } else if (activeTab === 'products') {
      fetchAvailableProducts();
    }
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchCuisines = async () => {
    try {
      setLoading(true);
      const data = await getCuisines(1, 10);
      setCuisines(data.cuisines);
    } catch (error) {
      showMessage('error', 'Failed to fetch cuisines');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableProducts = async () => {
    try {
      const products = await getAvailableProducts();
      setAvailableProducts(products);
    } catch (error) {
      showMessage('error', 'Failed to fetch available products');
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleIngredientSelection = (productName: string) => {
    if (selectedIngredients.includes(productName)) {
      setSelectedIngredients(selectedIngredients.filter(item => item !== productName));
    } else {
      setSelectedIngredients([...selectedIngredients, productName]);
    }
  };

  const removeIngredient = (productName: string) => {
    setSelectedIngredients(selectedIngredients.filter(item => item !== productName));
  };

  const updateIngredientsFromSelection = () => {
    if (selectedIngredients.length > 0) {
      setCuisineForm({
        ...cuisineForm,
        TranslatedIngredients: selectedIngredients.join(', '),
        CleanedIngredients: selectedIngredients.join(', '),
        Ingredient_count: selectedIngredients.length.toString()
      });
    }
  };

  const handleAddCuisine = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await addCuisine({
        ...cuisineForm,
        TotalTimeInMins: parseInt(cuisineForm.TotalTimeInMins) || 0,
        Ingredient_count: parseInt(cuisineForm.Ingredient_count) || 0
      });
      
      showMessage('success', 'Cuisine added successfully!');
      setCuisineForm({
        TranslatedRecipeName: '',
        TranslatedIngredients: '',
        TotalTimeInMins: '',
        Cuisine: '',
        TranslatedInstructions: '',
        URL: '',
        CleanedIngredients: '',
        image_url: '',
        Ingredient_count: '',
        howtomakecuisine: ''
      });
      setSelectedIngredients([]);
      fetchCuisines();
    } catch (error) {
      showMessage('error', 'Failed to add cuisine');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await addProduct({
        ...productForm,
        ingredient_product_price: parseFloat(productForm.ingredient_product_price),
        stock_quantity: parseInt(productForm.stock_quantity) || 0
      });
      
      showMessage('success', 'Product added successfully!');
      setProductForm({
        ingredient_product_name: '',
        ingredient_product_price: '',
        ingredient_product_path: '',
        description: '',
        stock_quantity: ''
      });
    } catch (error) {
      showMessage('error', 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadCSV = async () => {
    if (!window.confirm('This will replace all existing cuisine data with data from the CSV file. Continue?')) {
      return;
    }

    try {
      setLoading(true);
      await loadCSVData();
      showMessage('success', 'CSV data loaded successfully!');
      fetchCuisines();
    } catch (error) {
      showMessage('error', 'Failed to load CSV data');
    } finally {
      setLoading(false);
    }
  };

  const addSampleCuisines = async () => {
    const sampleCuisines = [
      {
        TranslatedRecipeName: 'Apple Cinnamon Pancakes',
        TranslatedIngredients: 'Flour, eggs, milk, apples, cinnamon, sugar, baking powder, butter',
        TotalTimeInMins: 30,
        Cuisine: 'American',
        TranslatedInstructions: 'Mix dry ingredients. Beat eggs with milk. Combine wet and dry ingredients. Add diced apples and cinnamon. Cook pancakes on griddle until golden brown.',
        URL: 'https://example.com/apple-pancakes',
        CleanedIngredients: 'flour, eggs, milk, apples, cinnamon, sugar, baking powder, butter',
        image_url: '/images/d.jpg',
        Ingredient_count: 8,
        howtomakecuisine: '1. Mix all dry ingredients in a large bowl. 2. In another bowl, whisk eggs with milk. 3. Combine wet and dry ingredients until just mixed. 4. Fold in diced apples and cinnamon. 5. Heat griddle or pan over medium heat. 6. Pour batter and cook until bubbles form on surface. 7. Flip and cook until golden brown. 8. Serve hot with syrup.'
      },
      {
        TranslatedRecipeName: 'Apple Crumble Pie',
        TranslatedIngredients: 'Apples, flour, butter, sugar, oats, cinnamon, pie crust, lemon juice',
        TotalTimeInMins: 90,
        Cuisine: 'British',
        TranslatedInstructions: 'Peel and slice apples. Mix with lemon juice and sugar. Place in pie crust. Make crumble topping with flour, butter, oats, and cinnamon. Bake until golden.',
        URL: 'https://example.com/apple-crumble',
        CleanedIngredients: 'apples, flour, butter, sugar, oats, cinnamon, pie crust, lemon juice',
        image_url: '/images/d.jpg',
        Ingredient_count: 8,
        howtomakecuisine: '1. Preheat oven to 375°F. 2. Peel and slice apples thinly. 3. Toss apples with lemon juice and 1/4 cup sugar. 4. Place apple mixture in pie crust. 5. Mix flour, oats, remaining sugar, and cold butter to make crumble. 6. Sprinkle crumble over apples. 7. Bake for 45-50 minutes until golden. 8. Cool before serving.'
      },
      {
        TranslatedRecipeName: 'Caramel Apple Tart',
        TranslatedIngredients: 'Apples, puff pastry, caramel sauce, vanilla, butter, brown sugar, cream',
        TotalTimeInMins: 60,
        Cuisine: 'French',
        TranslatedInstructions: 'Roll out puff pastry. Arrange sliced apples on top. Brush with melted butter and brown sugar. Bake until pastry is golden. Drizzle with caramel sauce.',
        URL: 'https://example.com/caramel-apple-tart',
        CleanedIngredients: 'apples, puff pastry, caramel sauce, vanilla, butter, brown sugar, cream',
        image_url: '/images/d.jpg',
        Ingredient_count: 7,
        howtomakecuisine: '1. Preheat oven to 400°F. 2. Roll out puff pastry on baking sheet. 3. Slice apples thinly and arrange on pastry. 4. Mix melted butter with brown sugar and brush over apples. 5. Bake for 25-30 minutes until pastry is golden. 6. Warm caramel sauce and drizzle over hot tart. 7. Serve immediately.'
      },
      {
        TranslatedRecipeName: 'Apple Strudel',
        TranslatedIngredients: 'Apples, phyllo pastry, raisins, walnuts, cinnamon, sugar, butter, breadcrumbs',
        TotalTimeInMins: 75,
        Cuisine: 'Austrian',
        TranslatedInstructions: 'Sauté apples with cinnamon and sugar. Layer phyllo pastry with butter and breadcrumbs. Add apple filling and roll up. Bake until crispy and golden.',
        URL: 'https://example.com/apple-strudel',
        CleanedIngredients: 'apples, phyllo pastry, raisins, walnuts, cinnamon, sugar, butter, breadcrumbs',
        image_url: '/images/d.jpg',
        Ingredient_count: 8,
        howtomakecuisine: '1. Preheat oven to 375°F. 2. Sauté sliced apples with cinnamon and sugar until tender. 3. Add raisins and chopped walnuts. 4. Brush phyllo sheets with melted butter and sprinkle with breadcrumbs. 5. Add apple filling and roll tightly. 6. Brush with butter and bake for 35-40 minutes until crispy and golden. 7. Cool slightly before slicing.'
      },
      {
        TranslatedRecipeName: 'Spiced Apple Muffins',
        TranslatedIngredients: 'Apples, flour, eggs, milk, vegetable oil, baking powder, cinnamon, nutmeg, sugar',
        TotalTimeInMins: 45,
        Cuisine: 'American',
        TranslatedInstructions: 'Mix dry ingredients including spices. Beat eggs with milk and oil. Combine wet and dry ingredients. Fold in diced apples. Bake muffins until golden brown.',
        URL: 'https://example.com/spiced-apple-muffins',
        CleanedIngredients: 'apples, flour, eggs, milk, vegetable oil, baking powder, cinnamon, nutmeg, sugar',
        image_url: '/images/d.jpg',
        Ingredient_count: 9,
        howtomakecuisine: '1. Preheat oven to 375°F. 2. Mix flour, baking powder, cinnamon, nutmeg, and sugar in a bowl. 3. In another bowl, whisk eggs, milk, and oil. 4. Combine wet and dry ingredients until just mixed. 5. Fold in diced apples. 6. Fill muffin cups 2/3 full. 7. Bake for 18-20 minutes until golden brown. 8. Cool in pan for 5 minutes before removing.'
      }
    ];

    try {
      setLoading(true);
      for (const cuisine of sampleCuisines) {
        await addCuisine(cuisine);
      }
      showMessage('success', 'Sample cuisines added successfully!');
      fetchCuisines();
    } catch (error) {
      showMessage('error', 'Failed to add sample cuisines');
    } finally {
      setLoading(false);
    }
  };

  const handleEditCuisine = (cuisine: Cuisine) => {
    setEditingCuisine(cuisine);
    setCuisineForm({
      TranslatedRecipeName: cuisine.TranslatedRecipeName,
      TranslatedIngredients: cuisine.TranslatedIngredients,
      TotalTimeInMins: cuisine.TotalTimeInMins.toString(),
      Cuisine: cuisine.Cuisine,
      TranslatedInstructions: cuisine.TranslatedInstructions,
      URL: cuisine.URL,
      CleanedIngredients: cuisine.CleanedIngredients,
      image_url: cuisine.image_url,
      Ingredient_count: cuisine.Ingredient_count.toString(),
      howtomakecuisine: cuisine.howtomakecuisine || ''
    });
    setShowCuisineForm(true);
  };

  const handleUpdateCuisine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCuisine) return;
    
    try {
      setLoading(true);
      await updateCuisine(editingCuisine.id!, {
        ...cuisineForm,
        TotalTimeInMins: parseInt(cuisineForm.TotalTimeInMins) || 0,
        Ingredient_count: parseInt(cuisineForm.Ingredient_count) || 0
      });
      
      showMessage('success', 'Cuisine updated successfully!');
      setEditingCuisine(null);
      setShowCuisineForm(false);
      setCuisineForm({
        TranslatedRecipeName: '',
        TranslatedIngredients: '',
        TotalTimeInMins: '',
        Cuisine: '',
        TranslatedInstructions: '',
        URL: '',
        CleanedIngredients: '',
        image_url: '',
        Ingredient_count: '',
        howtomakecuisine: ''
      });
      fetchCuisines();
    } catch (error) {
      showMessage('error', 'Failed to update cuisine');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCuisine = async (cuisineId: number) => {
    if (!window.confirm('Are you sure you want to delete this cuisine?')) {
      return;
    }
    
    try {
      setLoading(true);
      await deleteCuisine(cuisineId);
      showMessage('success', 'Cuisine deleted successfully!');
      fetchCuisines();
    } catch (error) {
      showMessage('error', 'Failed to delete cuisine');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      ingredient_product_name: product.ingredient_product_name,
      ingredient_product_price: product.ingredient_product_price.toString(),
      ingredient_product_path: product.ingredient_product_path,
      description: product.description,
      stock_quantity: product.stock_quantity.toString()
    });
    setShowProductForm(true);
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    
    try {
      setLoading(true);
      await updateProduct(editingProduct.id, {
        ...productForm,
        ingredient_product_price: parseFloat(productForm.ingredient_product_price),
        stock_quantity: parseInt(productForm.stock_quantity) || 0
      });
      
      showMessage('success', 'Product updated successfully!');
      setEditingProduct(null);
      setShowProductForm(false);
      setProductForm({
        ingredient_product_name: '',
        ingredient_product_price: '',
        ingredient_product_path: '',
        description: '',
        stock_quantity: ''
      });
      fetchAvailableProducts();
    } catch (error) {
      showMessage('error', 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }
    
    try {
      setLoading(true);
      await deleteProduct(productId);
      showMessage('success', 'Product deleted successfully!');
      fetchAvailableProducts();
    } catch (error) {
      showMessage('error', 'Failed to delete product');
    } finally {
      setLoading(false);
    }
  };

  const cancelEdit = () => {
    setEditingCuisine(null);
    setEditingProduct(null);
    setShowCuisineForm(false);
    setShowProductForm(false);
    setCuisineForm({
      TranslatedRecipeName: '',
      TranslatedIngredients: '',
      TotalTimeInMins: '',
      Cuisine: '',
      TranslatedInstructions: '',
      URL: '',
      CleanedIngredients: '',
      image_url: '',
      Ingredient_count: '',
      howtomakecuisine: ''
    });
    setProductForm({
      ingredient_product_name: '',
      ingredient_product_price: '',
      ingredient_product_path: '',
      description: '',
      stock_quantity: ''
    });
  };

  const addSampleProducts = async () => {
    const sampleProducts = [
      {
        ingredient_product_name: 'Fresh Red Apples',
        ingredient_product_price: 3.99,
        ingredient_product_path: '/images/d.jpg',
        description: 'Fresh, crispy red apples perfect for baking and cooking. Sweet and juicy.',
        stock_quantity: 50
      },
      {
        ingredient_product_name: 'All-Purpose Flour',
        ingredient_product_price: 2.49,
        ingredient_product_path: '/images/d.jpg',
        description: 'High-quality all-purpose flour for baking pancakes, pies, and pastries.',
        stock_quantity: 25
      },
      {
        ingredient_product_name: 'Ground Cinnamon',
        ingredient_product_price: 4.99,
        ingredient_product_path: '/images/d.jpg',
        description: 'Aromatic ground cinnamon spice, perfect for apple desserts and baking.',
        stock_quantity: 30
      },
      {
        ingredient_product_name: 'Pure Vanilla Extract',
        ingredient_product_price: 6.99,
        ingredient_product_path: '/images/d.jpg',
        description: 'Premium pure vanilla extract for enhanced flavor in baking and desserts.',
        stock_quantity: 20
      },
      {
        ingredient_product_name: 'Unsalted Butter',
        ingredient_product_price: 4.49,
        ingredient_product_path: '/images/d.jpg',
        description: 'Premium unsalted butter for baking and cooking. Rich and creamy.',
        stock_quantity: 35
      },
      {
        ingredient_product_name: 'Brown Sugar',
        ingredient_product_price: 3.29,
        ingredient_product_path: '/images/d.jpg',
        description: 'Rich brown sugar perfect for caramel flavors and apple desserts.',
        stock_quantity: 40
      },
      {
        ingredient_product_name: 'Fresh Eggs',
        ingredient_product_price: 2.99,
        ingredient_product_path: '/images/d.jpg',
        description: 'Farm-fresh eggs, essential for pancakes, muffins, and baking.',
        stock_quantity: 60
      },
      {
        ingredient_product_name: 'Whole Milk',
        ingredient_product_price: 3.49,
        ingredient_product_path: '/images/d.jpg',
        description: 'Fresh whole milk for creamy pancakes and baking recipes.',
        stock_quantity: 25
      }
    ];

    try {
      setLoading(true);
      for (const product of sampleProducts) {
        await addProduct(product);
      }
      showMessage('success', 'Sample products added successfully!');
    } catch (error) {
      showMessage('error', 'Failed to add sample products');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 transition-colors duration-300">
      {/* Modern Header */}
      <header className="bg-white/80 dark:bg-secondary-800/80 backdrop-blur-sm border-b border-secondary-200 dark:border-secondary-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-display font-semibold text-secondary-900 dark:text-white">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                  Manage your store inventory and recipes
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <a
                href="/"
                className="btn-secondary text-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Store
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Modern Alert Messages */}
      {message && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className={`animate-slide-down p-4 rounded-xl shadow-soft border-l-4 ${
            message.type === 'success'
              ? 'bg-success-50 dark:bg-success-900/20 text-success-800 dark:text-success-300 border-success-500'
              : 'bg-danger-50 dark:bg-danger-900/20 text-danger-800 dark:text-danger-300 border-danger-500'
          }`}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                {message.type === 'success' ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </div>
              <div className="ml-3">
                <p className="font-medium">{message.text}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modern Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-soft border border-secondary-200 dark:border-secondary-700 p-1">
          <nav className="flex space-x-1">
            {[
              { key: 'cuisines', label: 'Recipes', icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' },
              { key: 'products', label: 'Products', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M9 1v6m6-6v6' },
              { key: 'import', label: 'Data Import', icon: 'M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
                  activeTab === tab.key
                    ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25'
                    : 'text-secondary-600 dark:text-secondary-400 hover:text-secondary-900 dark:hover:text-secondary-100 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                }`}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                </svg>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Modern Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Recipes Tab */}
        {activeTab === 'cuisines' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Modern Add/Edit Recipe Form */}
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-display font-semibold text-secondary-900 dark:text-white">
                    {editingCuisine ? 'Edit Recipe' : 'Add New Recipe'}
                  </h2>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                    {editingCuisine ? 'Update recipe details' : 'Create a new recipe for your store'}
                  </p>
                </div>
                {(showCuisineForm || editingCuisine) && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="btn-secondary text-sm"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Cancel
                  </button>
                )}
              </div>
              {(!showCuisineForm && !editingCuisine) ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">Add New Recipe</h3>
                  <p className="text-secondary-500 dark:text-secondary-400 mb-6">Start creating a new recipe with ingredients and instructions</p>
                  <button
                    onClick={() => setShowCuisineForm(true)}
                    className="btn-primary"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Create Recipe
                  </button>
                </div>
              ) : (
                <form onSubmit={editingCuisine ? handleUpdateCuisine : handleAddCuisine} className="space-y-4">
                <div>
                  <label className="form-label">Recipe Name</label>
                  <input
                    type="text"
                    required
                    value={cuisineForm.TranslatedRecipeName}
                    onChange={(e) => setCuisineForm({...cuisineForm, TranslatedRecipeName: e.target.value})}
                    className="form-input"
                    placeholder="Enter recipe name..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Select Ingredients from Database</label>
                  <div className="mt-2">
                    <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto bg-gray-50 p-3 rounded-md">
                      {availableProducts.map((product) => (
                        <label key={product.id} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedIngredients.includes(product.ingredient_product_name)}
                            onChange={() => handleIngredientSelection(product.ingredient_product_name)}
                            className="mr-2 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                          />
                          <span className="text-sm">{product.ingredient_product_name}</span>
                        </label>
                      ))}
                    </div>
                    {selectedIngredients.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-600 mb-2">Selected ingredients:</p>
                        <div className="flex flex-wrap gap-1">
                          {selectedIngredients.map((ingredient) => (
                            <span
                              key={ingredient}
                              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                            >
                              {ingredient}
                              <button
                                type="button"
                                onClick={() => removeIngredient(ingredient)}
                                className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-primary-200 text-primary-600 hover:bg-primary-300"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={updateIngredientsFromSelection}
                          className="mt-2 text-sm bg-primary-600 text-white px-3 py-1 rounded-md hover:bg-primary-700"
                        >
                          Use Selected Ingredients
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Ingredients (Manual Entry)</label>
                  <textarea
                    required
                    value={cuisineForm.TranslatedIngredients}
                    onChange={(e) => setCuisineForm({...cuisineForm, TranslatedIngredients: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    rows={3}
                    placeholder="Enter ingredients manually or use the selection above"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Cooking Time (mins)</label>
                    <input
                      type="number"
                      value={cuisineForm.TotalTimeInMins}
                      onChange={(e) => setCuisineForm({...cuisineForm, TotalTimeInMins: e.target.value})}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Cuisine Type</label>
                    <input
                      type="text"
                      value={cuisineForm.Cuisine}
                      onChange={(e) => setCuisineForm({...cuisineForm, Cuisine: e.target.value})}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Instructions</label>
                  <textarea
                    value={cuisineForm.TranslatedInstructions}
                    onChange={(e) => setCuisineForm({...cuisineForm, TranslatedInstructions: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    rows={4}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">How to Make Cuisine</label>
                  <textarea
                    value={cuisineForm.howtomakecuisine}
                    onChange={(e) => setCuisineForm({...cuisineForm, howtomakecuisine: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    rows={4}
                    placeholder="Detailed step-by-step instructions on how to make this cuisine..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Cleaned Ingredients (comma separated)</label>
                  <textarea
                    value={cuisineForm.CleanedIngredients}
                    onChange={(e) => setCuisineForm({...cuisineForm, CleanedIngredients: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    rows={2}
                    placeholder="milk, sugar, coffee, water"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Cuisine Image 
                    </label>
                    <div className="mt-1 space-y-2">
                      <input
                        type="text"
                        value={cuisineForm.image_url}
                        onChange={(e) => setCuisineForm({...cuisineForm, image_url: e.target.value})}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                        placeholder="C:\Users\Name\Desktop\image.jpg or /images/cuisines/image.jpg"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              setLoading(true);
                              const imagePath = await uploadCuisineImage(file);
                              setCuisineForm({...cuisineForm, image_url: imagePath});
                              setMessage({ type: 'success', text: 'Cuisine image uploaded successfully!' });
                            } catch (error) {
                              setMessage({ type: 'error', text: 'Failed to upload cuisine image' });
                              console.error('Upload error:', error);
                            } finally {
                              setLoading(false);
                            }
                          }
                        }}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Enter local path manually OR choose image file above
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Ingredient Count</label>
                    <input
                      type="number"
                      value={cuisineForm.Ingredient_count}
                      onChange={(e) => setCuisineForm({...cuisineForm, Ingredient_count: e.target.value})}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 disabled:opacity-50"
                >
                  {loading ? (editingCuisine ? 'Updating...' : 'Adding...') : (editingCuisine ? 'Update Cuisine' : 'Add Cuisine')}
                </button>
              </form>
              )}
            </div>

            {/* Cuisines List */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Recent Cuisines</h2>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {cuisines.map((cuisine) => (
                    <div key={cuisine.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">{cuisine.TranslatedRecipeName}</h3>
                          <p className="text-sm text-gray-600 mt-1">{cuisine.Cuisine}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {cuisine.TotalTimeInMins} mins • {cuisine.Ingredient_count} ingredients
                          </p>
                        </div>
                        <div className="flex space-x-2 ml-4">
                          <button
                            onClick={() => handleEditCuisine(cuisine)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCuisine(cuisine.id!)}
                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Add/Edit Product Form */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                {(showProductForm || editingProduct) && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="text-gray-500 hover:text-gray-700 px-3 py-1 rounded-md border"
                  >
                    Cancel
                  </button>
                )}
              </div>
              {(!showProductForm && !editingProduct) ? (
                <button
                  onClick={() => setShowProductForm(true)}
                  className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700"
                >
                  Add New Product
                </button>
              ) : (
                <form onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Product Name</label>
                <input
                  type="text"
                  required
                  value={productForm.ingredient_product_name}
                  onChange={(e) => setProductForm({...productForm, ingredient_product_name: e.target.value})}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Price (Rs.)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={productForm.ingredient_product_price}
                    onChange={(e) => setProductForm({...productForm, ingredient_product_price: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Stock Quantity</label>
                  <input
                    type="number"
                    value={productForm.stock_quantity}
                    onChange={(e) => setProductForm({...productForm, stock_quantity: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Product Image
                </label>
                <div className="mt-1 space-y-2">
                  <input
                    type="text"
                    value={productForm.ingredient_product_path}
                    onChange={(e) => setProductForm({...productForm, ingredient_product_path: e.target.value})}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    placeholder="C:\Users\Name\Desktop\image.jpg or /images/products/image.jpg"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          setLoading(true);
                          const imagePath = await uploadProductImage(file);
                          setProductForm({...productForm, ingredient_product_path: imagePath});
                          setMessage({ type: 'success', text: 'Product image uploaded successfully!' });
                        } catch (error) {
                          setMessage({ type: 'error', text: 'Failed to upload product image' });
                          console.error('Upload error:', error);
                        } finally {
                          setLoading(false);
                        }
                      }
                    }}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Enter local path manually OR choose image file above
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={productForm.description}
                  onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  rows={3}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 disabled:opacity-50"
              >
                {loading ? (editingProduct ? 'Updating...' : 'Adding...') : (editingProduct ? 'Update Product' : 'Add Product')}
              </button>
            </form>
            )}
            </div>

            {/* Products List */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Available Products</h2>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {availableProducts.map((product) => (
                    <div key={product.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">{product.ingredient_product_name}</h3>
                          <p className="text-sm text-gray-600 mt-1">Rs. {product.ingredient_product_price}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            Stock: {product.stock_quantity} • Status: {product.is_active ? 'Active' : 'Inactive'}
                          </p>
                          {product.description && (
                            <p className="text-sm text-gray-500 mt-1">{product.description}</p>
                          )}
                        </div>
                        <div className="flex space-x-2 ml-4">
                          <button
                            onClick={() => handleEditProduct(product)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Import Data Tab */}
        {activeTab === 'import' && (
          <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
            <h2 className="text-lg font-semibold mb-4">Import Data from CSV</h2>
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-medium text-yellow-800 mb-2">⚠️ Warning</h3>
                <p className="text-sm text-yellow-700">
                  This will replace all existing cuisine data in the database with data from the 
                  <code className="bg-yellow-100 px-1 rounded">Cleaned_Indian_Food_Dataset.csv</code> file.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-800 mb-2">📋 What this does:</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Loads recipes from your existing CSV file</li>
                  <li>• Updates the recommendation engine with new data</li>
                  <li>• Makes recipes available for recommendations</li>
                </ul>
              </div>

              <button
                onClick={handleLoadCSV}
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
              >
                {loading ? 'Loading CSV Data...' : 'Load CSV Data'}
              </button>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-medium text-green-800 mb-2">🍎 Sample Data</h3>
                <p className="text-sm text-green-700 mb-3">
                  Add 5 sample apple-based cuisine dishes for testing purposes.
                </p>
                <button
                  onClick={addSampleCuisines}
                  disabled={loading}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 font-medium"
                >
                  {loading ? 'Adding Sample Cuisines...' : 'Add Sample Cuisines'}
                </button>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h3 className="font-medium text-orange-800 mb-2">🛒 Sample Products</h3>
                <p className="text-sm text-orange-700 mb-3">
                  Add 8 sample ingredient products (apples, flour, etc.) for the store.
                </p>
                <button
                  onClick={addSampleProducts}
                  disabled={loading}
                  className="w-full bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700 disabled:opacity-50 font-medium"
                >
                  {loading ? 'Adding Sample Products...' : 'Add Sample Products'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;