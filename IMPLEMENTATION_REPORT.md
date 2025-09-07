# 6.0 Implementation

## 6.1 Technology Stack

### 6.1.1 Frontend Technologies
- **React 18.2.0** with TypeScript for type-safe development
- **Tailwind CSS 3.3.0** for responsive utility-first styling
- **React Router DOM 6.15.0** for client-side routing
- **Axios 1.5.0** for HTTP client API communication
- **React Hot Toast 2.4.1** for user notifications
- **Heroicons React 2.0.18** for consistent iconography
- **EmailJS Browser 4.4.1** for email service integration

### 6.1.2 Backend Technologies
- **Flask 2.x** Python web framework for REST API development
- **SQLAlchemy** Object-Relational Mapping (ORM) for database operations
- **MySQL/MariaDB** relational database management system
- **Flask-CORS** for Cross-Origin Resource Sharing configuration
- **Pandas** for data processing and CSV manipulation
- **Scikit-learn** for machine learning model implementation
- **ReportLab** for PDF receipt generation
- **Python Dotenv** for environment variable management

### 6.1.3 Machine Learning Stack
- **Pandas** for data preprocessing and manipulation
- **NumPy** for numerical computing operations
- **Scikit-learn** for ML algorithm implementation:
  - Decision Tree Classifier
  - Logistic Regression
  - Neural Network (MLP Classifier)
- **CountVectorizer** for text feature extraction
- **StandardScaler** for feature normalization
- **LabelEncoder** for categorical data encoding
- **Joblib** for model serialization and persistence

### 6.1.4 Development Tools
- **Node.js 16+** JavaScript runtime environment
- **Python 3.7+** programming language
- **Git** version control system
- **Jupyter Notebook** for ML model development and testing

## 6.2 Design Patterns

### 6.2.1 Model-View-Controller (MVC) Pattern
The application follows MVC architecture separating concerns:
- **Model**: Database models (`models.py`) and ML recommender classes
- **View**: React components for user interface presentation
- **Controller**: Flask route handlers managing business logic

### 6.2.2 Repository Pattern
Database operations are abstracted through SQLAlchemy ORM, providing a clean interface for data access and manipulation without exposing raw SQL queries.

### 6.2.3 Factory Pattern
The ML model factory creates appropriate model instances based on performance metrics, automatically selecting the best-performing algorithm.

### 6.2.4 Observer Pattern
React's state management system implements observer pattern through hooks and context, updating UI components when state changes occur.

### 6.2.5 Singleton Pattern
The database recommender instance is initialized once and reused throughout the application lifecycle for optimal performance.

### 6.2.6 Strategy Pattern
Different recommendation algorithms (ML-based vs rule-based) can be swapped without changing the client code interface.

## 6.3 Implementation of the Program

### 6.3.1 Machine Learning Model Implementation
The core recommendation engine uses three ML algorithms with hybrid scoring:

**Key Implementation Features:**
- Memory-optimized training to prevent system crashes
- Feature extraction from ingredient text using CountVectorizer
- Hybrid scoring combining ML predictions (60%) with ingredient matching (40%)
- Automatic best model selection based on accuracy metrics
- Model persistence for production deployment

### 6.3.2 Backend API Implementation
Flask-based REST API providing comprehensive e-commerce functionality:

**Core Features:**
- Product management with CRUD operations
- Session-based shopping cart system
- ML-powered recipe recommendations
- Order processing and payment handling
- PDF receipt generation
- Admin panel for content management

### 6.3.3 Frontend React Implementation
Modern React application with TypeScript for type safety:

**Key Features:**
- Responsive design using Tailwind CSS
- Component-based architecture for reusability
- State management through React Context
- Real-time cart updates and recommendations
- Email integration for order confirmations

### 6.3.4 Database Design Implementation
Relational database design optimized for e-commerce and recommendations:

**Schema Features:**
- Normalized table structure preventing data redundancy
- Foreign key relationships ensuring data integrity
- Indexed columns for optimal query performance
- Session-based cart management for guest users

---

# Appendix: Code Snippets

## A.1 Machine Learning Model Training

### A.1.1 ML Model Factory and Training
```python
class SafeMLRecommender:
    def __init__(self, dataframe):
        self.df = dataframe.copy()
        self.vectorizer = CountVectorizer(max_features=200, stop_words='english')
        self.scaler = StandardScaler()
        self.cuisine_encoder = LabelEncoder()
        self.models = {}
        self.model_scores = {}
        
        print("🔧 Preparing features (memory-safe)...")
        self.prepare_features()
        
    def train_all_models(self):
        """Train all models without GridSearch to prevent memory issues"""
        print("\n🤖 Training ML Models (Memory-Safe)...")
        
        X_train, X_test, y_train, y_test = train_test_split(
            self.X, self.y, test_size=0.2, random_state=42, stratify=self.y
        )
        
        # Decision Tree
        dt = DecisionTreeClassifier(max_depth=10, min_samples_split=5, random_state=42)
        dt.fit(X_train, y_train)
        dt_acc = accuracy_score(y_test, dt.predict(X_test))
        self.models['Decision Tree'] = dt
        self.model_scores['Decision Tree'] = dt_acc
        
        # Logistic Regression
        lr = LogisticRegression(C=1.0, solver='liblinear', random_state=42, max_iter=1000)
        lr.fit(X_train, y_train)
        lr_acc = accuracy_score(y_test, lr.predict(X_test))
        self.models['Logistic Regression'] = lr
        self.model_scores['Logistic Regression'] = lr_acc
        
        # Neural Network
        nn = MLPClassifier(hidden_layer_sizes=(50,), activation='relu', 
                          alpha=0.01, random_state=42, max_iter=500)
        nn.fit(X_train, y_train)
        nn_acc = accuracy_score(y_test, nn.predict(X_test))
        self.models['Neural Network'] = nn
        self.model_scores['Neural Network'] = nn_acc
        
        best_model = max(self.model_scores, key=self.model_scores.get)
        return best_model
```

**Description:** This code implements a memory-safe ML model factory that trains three different algorithms (Decision Tree, Logistic Regression, and Neural Network) and automatically selects the best performing model based on accuracy metrics.

### A.1.2 Enhanced ML Recommendation System
```python
class EnhancedMLRecommender:
    def __init__(self, ml_recommender, best_model_name):
        self.ml_recommender = ml_recommender
        self.best_model = ml_recommender.models[best_model_name]
        self.best_model_name = best_model_name
        self.df = ml_recommender.df
        
    def ml_recommend_recipes(self, user_ingredients, top_n=10):
        """Get ML-enhanced recipe recommendations"""
        ml_predictions = self.best_model.predict_proba(self.ml_recommender.X)[:, 1]
        
        recommendations = []
        user_ingredients_clean = [ing.lower().strip() for ing in user_ingredients]
        
        for idx, (ml_pred, recipe_ingredients) in enumerate(zip(ml_predictions, self.df['cleaned_ingredients_list'])):
            if not recipe_ingredients:
                continue
                
            match_score = self.calculate_ingredient_match(user_ingredients_clean, recipe_ingredients)
            
            if match_score > 0:
                # Hybrid score: 60% ML + 40% ingredient match
                combined_score = (0.6 * ml_pred) + (0.4 * match_score)
                
                recommendations.append({
                    'recipe_name': self.df.loc[idx, 'TranslatedRecipeName'],
                    'ml_prediction': ml_pred,
                    'ingredient_match': match_score,
                    'combined_score': combined_score
                })
        
        recommendations.sort(key=lambda x: x['combined_score'], reverse=True)
        return recommendations[:top_n]
```

**Description:** This enhanced recommender combines ML predictions with ingredient matching using a hybrid scoring system (60% ML prediction + 40% ingredient similarity) to provide more accurate and relevant recipe recommendations.

## A.2 Backend Implementation

### A.2.1 Database Recipe Recommender
```python
class DatabaseRecipeRecommender:
    def __init__(self):
        """Initialize the recipe recommender with database access"""
        self.processed_ingredients = []
        self._load_and_preprocess_recipes()
    
    def _clean_ingredient(self, ingredient: str) -> str:
        """Clean individual ingredient text"""
        ingredient = ingredient.lower().strip()
        # Remove quantities and measurements
        ingredient = re.sub(r'\d+[\s]*[\w/]*[\s]*', '', ingredient)
        
        measurements = ['cup', 'cups', 'tablespoon', 'tablespoons', 'teaspoon', 'teaspoons', 
                       'gram', 'grams', 'kg', 'ml', 'liter', 'litre']
        
        for measure in measurements:
            ingredient = re.sub(r'\b' + measure + r'\b', '', ingredient)
        
        ingredient = re.sub(r'[(),-]', '', ingredient)
        ingredient = re.sub(r'\s+', ' ', ingredient).strip()
        
        return ingredient
    
    def recommend_recipes(self, user_ingredients: List[str], top_n: int = 10) -> List[Dict]:
        """Recommend recipes based on user ingredients from database"""
        recipe_scores = []
        
        for idx, recipe_ingredients in enumerate(self.processed_ingredients):
            if not recipe_ingredients or idx >= len(self.recipes):
                continue
            
            match_percentage, matched_count, total_ingredients = self._calculate_ingredient_match_score(
                user_ingredients, recipe_ingredients
            )
            
            if matched_count > 0:
                composite_score = (match_percentage * 2) + (100 - min(total_ingredients, 100))
                missing_ingredients = self.get_missing_ingredients(user_ingredients, recipe_ingredients)
                
                recipe_scores.append({
                    'index': idx,
                    'match_percentage': match_percentage,
                    'matched_count': matched_count,
                    'composite_score': composite_score,
                    'missing_ingredients': missing_ingredients
                })
        
        recipe_scores.sort(key=lambda x: (-x['composite_score'], x['total_ingredients']))
        return recipe_scores[:top_n]
```

**Description:** This database-integrated recommender processes ingredients from the database, calculates similarity scores between user cart items and recipe ingredients, and returns ranked recommendations with missing ingredient suggestions.

### A.2.2 Flask API Routes
```python
@app.route('/api/recommendations', methods=['POST'])
def get_recommendations():
    """Get recipe recommendations based on cart items"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        
        if not session_id:
            return jsonify({'status': 'error', 'message': 'Session ID required'}), 400
        
        # Get cart items
        cart_items = CartItem.query.filter_by(session_id=session_id).all()
        if not cart_items:
            return jsonify({'status': 'error', 'message': 'Cart is empty'}), 400
        
        # Extract ingredient names from cart
        user_ingredients = [item.product.ingredient_product_name for item in cart_items]
        
        if not recommender:
            return jsonify({'status': 'error', 'message': 'Recommendation engine not available'}), 500
        
        # Get recommendations
        recommendations = recommender.recommend_recipes(user_ingredients, top_n=10)
        
        return jsonify({
            'status': 'success',
            'user_ingredients': user_ingredients,
            'recommendations': recommendations,
            'total_recommendations': len(recommendations)
        })
        
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/cart/add', methods=['POST'])
def add_to_cart():
    """Add item to cart"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        product_id = data.get('product_id')
        quantity = data.get('quantity', 1)
        
        if not session_id:
            session_id = str(uuid.uuid4())
        
        # Create session if it doesn't exist
        session = CartSession.query.filter_by(session_id=session_id).first()
        if not session:
            session = CartSession(session_id=session_id)
            db.session.add(session)
            db.session.commit()
        
        # Check if item already in cart
        existing_item = CartItem.query.filter_by(session_id=session_id, product_id=product_id).first()
        
        if existing_item:
            existing_item.quantity += quantity
        else:
            cart_item = CartItem(
                session_id=session_id,
                product_id=product_id,
                quantity=quantity
            )
            db.session.add(cart_item)
        
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Item added to cart',
            'session_id': session_id
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'status': 'error', 'message': str(e)}), 500
```

**Description:** These Flask API routes handle the core recommendation functionality and cart management. The recommendations endpoint processes user cart items and returns ML-powered recipe suggestions, while the cart endpoint manages session-based shopping cart operations.

### A.2.3 PDF Receipt Generation
```python
@app.route('/api/orders/<order_number>/receipt', methods=['GET'])
def generate_receipt(order_number):
    """Generate and download PDF receipt"""
    try:
        order = Order.query.filter_by(order_number=order_number).first()
        if not order:
            return jsonify({'status': 'error', 'message': 'Order not found'}), 404
        
        # Create PDF in memory
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=72, leftMargin=72, topMargin=72, bottomMargin=18)
        
        elements = []
        styles = getSampleStyleSheet()
        
        # Header
        elements.append(Paragraph("🍳 RECIPE INGREDIENTS STORE", title_style))
        elements.append(Paragraph("Official Purchase Receipt", styles['Normal']))
        elements.append(Spacer(1, 20))
        
        # Order Info
        elements.append(Paragraph("ORDER DETAILS", heading_style))
        order_info = [
            ['Order Number:', order.order_number],
            ['Date:', order.created_at.strftime('%B %d, %Y at %I:%M %p')],
            ['Payment Method:', 'Card Payment' if order.payment_method == 'card' else 'Cash on Delivery'],
            ['Payment Status:', order.payment_status.title()],
            ['Order Status:', order.order_status.title()]
        ]
        
        order_table = Table(order_info, colWidths=[2*inch, 3*inch])
        order_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        elements.append(order_table)
        
        # Order Items
        items_data = [['Item', 'Qty', 'Unit Price', 'Total']]
        
        for item in order.order_items:
            items_data.append([
                item.product.ingredient_product_name,
                str(item.quantity),
                f"Rs. {item.unit_price:.2f}",
                f"Rs. {item.total_price:.2f}"
            ])
        
        items_data.append(['', '', 'TOTAL:', f"Rs. {order.total_amount:.2f}"])
        
        items_table = Table(items_data, colWidths=[3*inch, 1*inch, 1.2*inch, 1.2*inch])
        items_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.darkblue),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ]))
        elements.append(items_table)
        
        doc.build(elements)
        buffer.seek(0)
        
        return send_file(
            buffer,
            as_attachment=True,
            download_name=f"Receipt_{order.order_number}.pdf",
            mimetype='application/pdf'
        )
        
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500
```

**Description:** This Flask endpoint generates professional PDF receipts using ReportLab library. It creates a formatted document with order details, customer information, itemized purchase list, and payment details, then returns it as a downloadable PDF file.

## A.3 Frontend Implementation

### A.3.1 React Product Card Component
```typescript
interface Product {
  id: number;
  ingredient_product_name: string;
  ingredient_product_price: number;
  ingredient_product_path: string;
  description: string;
  stock_quantity: number;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      await onAddToCart(product.id);
      toast.success(`${product.ingredient_product_name} added to cart!`);
    } catch (error) {
      toast.error('Failed to add item to cart');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="h-48 bg-gray-200 flex items-center justify-center">
        {product.ingredient_product_path ? (
          <img
            src={product.ingredient_product_path}
            alt={product.ingredient_product_name}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <div className="text-gray-400">
            <ShoppingBagIcon className="h-12 w-12" />
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {product.ingredient_product_name}
        </h3>
        
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {product.description || 'Fresh ingredient for your cooking needs'}
        </p>
        
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-green-600">
            Rs. {product.ingredient_product_price.toFixed(2)}
          </span>
          
          <button
            onClick={handleAddToCart}
            disabled={loading || product.stock_quantity === 0}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 
                     disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : product.stock_quantity === 0 ? (
              'Out of Stock'
            ) : (
              'Add to Cart'
            )}
          </button>
        </div>
        
        <div className="mt-2 text-sm text-gray-500">
          Stock: {product.stock_quantity} available
        </div>
      </div>
    </div>
  );
};
```

**Description:** This React TypeScript component displays individual product cards with image, pricing, stock information, and add-to-cart functionality. It includes loading states, error handling, and responsive design using Tailwind CSS classes.

### A.3.2 Shopping Cart Context
```typescript
interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  product: Product;
  added_at: string;
}

interface CartContextType {
  cartItems: CartItem[];
  totalAmount: number;
  totalItems: number;
  sessionId: string;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  getRecommendations: () => Promise<any[]>;
  loading: boolean;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [sessionId, setSessionId] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Initialize session ID
    let storedSessionId = localStorage.getItem('cart_session_id');
    if (!storedSessionId) {
      storedSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('cart_session_id', storedSessionId);
    }
    setSessionId(storedSessionId);
    loadCart(storedSessionId);
  }, []);

  const loadCart = async (sessionId: string) => {
    try {
      const response = await api.get(`/cart/${sessionId}`);
      if (response.data.status === 'success') {
        setCartItems(response.data.cart_items);
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
    }
  };

  const addToCart = async (productId: number, quantity: number = 1) => {
    setLoading(true);
    try {
      const response = await api.post('/cart/add', {
        session_id: sessionId,
        product_id: productId,
        quantity: quantity
      });

      if (response.data.status === 'success') {
        await loadCart(sessionId);
        toast.success('Item added to cart!');
      }
    } catch (error) {
      toast.error('Failed to add item to cart');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getRecommendations = async () => {
    try {
      setLoading(true);
      const response = await api.post('/recommendations', {
        session_id: sessionId
      });

      if (response.data.status === 'success') {
        return response.data.recommendations;
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      toast.error('Failed to get recommendations');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = cartItems.reduce((sum, item) => 
    sum + (item.product.ingredient_product_price * item.quantity), 0
  );

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const value: CartContextType = {
    cartItems,
    totalAmount,
    totalItems,
    sessionId,
    addToCart,
    removeFromCart,
    updateQuantity,
    getRecommendations,
    loading
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
```

**Description:** This React Context provides global cart state management across the application. It handles session persistence, cart operations (add, remove, update), and integrates with the backend API for recipe recommendations based on cart contents.

### A.3.3 Recommendation Modal Component
```typescript
interface RecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  recommendations: any[];
  onAddMissingIngredient: (productName: string) => void;
}

const RecommendationModal: React.FC<RecommendationModalProps> = ({
  isOpen,
  onClose,
  recommendations,
  onAddMissingIngredient
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center">
              🍽️ Recipe Recommendations
            </h2>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          <p className="text-green-100 mt-2">
            Based on your cart ingredients, here are the perfect recipes for you!
          </p>
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {recommendations.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ChefHatIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg">No recipe recommendations found</p>
              <p className="text-sm">Try adding more ingredients to your cart</p>
            </div>
          ) : (
            <div className="space-y-6">
              {recommendations.map((recipe, index) => (
                <div
                  key={recipe.id}
                  className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded-full mr-2">
                          #{recipe.rank}
                        </span>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {recipe.TranslatedRecipeName}
                        </h3>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                        <span className="flex items-center">
                          <ClockIcon className="h-4 w-4 mr-1" />
                          {recipe.TotalTimeInMins} min
                        </span>
                        <span className="flex items-center">
                          🌍 {recipe.Cuisine}
                        </span>
                        <span className="flex items-center">
                          📝 {recipe.Ingredient_count} ingredients
                        </span>
                      </div>

                      <div className="flex items-center space-x-4 mb-3">
                        <div className="bg-green-100 px-2 py-1 rounded text-sm">
                          <span className="text-green-800 font-medium">
                            {recipe.match_percentage}% match
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          {recipe.matched_ingredients}/{recipe.total_ingredients} ingredients available
                        </div>
                      </div>

                      {recipe.missing_ingredients && recipe.missing_ingredients.length > 0 && (
                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-3">
                          <h4 className="text-sm font-medium text-orange-800 mb-2">
                            Missing Ingredients:
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {recipe.missing_ingredients.slice(0, 5).map((ingredient, idx) => (
                              <button
                                key={idx}
                                onClick={() => onAddMissingIngredient(ingredient)}
                                className="bg-orange-100 hover:bg-orange-200 text-orange-800 text-xs 
                                         px-2 py-1 rounded-full transition-colors cursor-pointer"
                                title="Click to add to cart"
                              >
                                + {ingredient}
                              </button>
                            ))}
                            {recipe.missing_ingredients.length > 5 && (
                              <span className="text-orange-600 text-xs px-2 py-1">
                                +{recipe.missing_ingredients.length - 5} more...
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {recipe.image_url && (
                      <div className="ml-4">
                        <img
                          src={recipe.image_url}
                          alt={recipe.TranslatedRecipeName}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                      </div>
                    )}
                  </div>

                  {recipe.URL && (
                    <div className="flex justify-end">
                      <a
                        href={recipe.URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 
                                 transition-colors text-sm flex items-center"
                      >
                        <ExternalLinkIcon className="h-4 w-4 mr-1" />
                        View Full Recipe
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
```

**Description:** This modal component displays ML-powered recipe recommendations in an elegant interface. It shows recipe details, match percentages, missing ingredients with clickable buttons to add them to cart, and links to full recipe instructions.

## A.4 Email Integration

### A.4.1 EmailJS Integration Component
```typescript
import emailjs from '@emailjs/browser';

interface EmailData {
  to_email: string;
  customer_name: string;
  order_number: string;
  order_total: string;
  order_items: string;
  order_date: string;
}

const EmailService = {
  sendOrderConfirmation: async (emailData: EmailData): Promise<boolean> => {
    try {
      const serviceID = process.env.REACT_APP_EMAILJS_SERVICE_ID!;
      const templateID = process.env.REACT_APP_EMAILJS_TEMPLATE_ID!;
      const publicKey = process.env.REACT_APP_EMAILJS_PUBLIC_KEY!;

      const templateParams = {
        to_email: emailData.to_email,
        customer_name: emailData.customer_name,
        order_number: emailData.order_number,
        order_total: emailData.order_total,
        order_items: emailData.order_items,
        order_date: emailData.order_date,
        company_name: "Recipe Ingredients Store",
        support_email: "support@recipestore.com"
      };

      const response = await emailjs.send(
        serviceID,
        templateID,
        templateParams,
        publicKey
      );

      if (response.status === 200) {
        console.log('Order confirmation email sent successfully');
        return true;
      } else {
        console.error('Failed to send email:', response);
        return false;
      }
    } catch (error) {
      console.error('Email service error:', error);
      return false;
    }
  }
};

// Usage in checkout component
const handleOrderSuccess = async (orderData: any) => {
  try {
    // Send order confirmation email
    const emailData: EmailData = {
      to_email: orderData.customer_email,
      customer_name: orderData.customer_name,
      order_number: orderData.order_number,
      order_total: `Rs. ${orderData.total_amount.toFixed(2)}`,
      order_items: orderData.order_items.map((item: any) => 
        `${item.product.ingredient_product_name} (${item.quantity})`
      ).join(', '),
      order_date: new Date().toLocaleDateString()
    };

    const emailSent = await EmailService.sendOrderConfirmation(emailData);
    
    if (emailSent) {
      toast.success('Order confirmation sent to your email!');
    } else {
      toast.warning('Order placed successfully, but email confirmation failed');
    }
  } catch (error) {
    console.error('Error sending confirmation email:', error);
    toast.error('Failed to send order confirmation');
  }
};
```

**Description:** This EmailJS integration service handles automated order confirmation emails. It formats order data, sends professional email confirmations to customers using EmailJS service, and provides proper error handling with user feedback through toast notifications.

## A.5 Database Models

### A.5.1 SQLAlchemy Models
```python
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Cuisine(db.Model):
    __tablename__ = 'cuisine'
    
    id = db.Column(db.Integer, primary_key=True)
    TranslatedRecipeName = db.Column(db.String(500), nullable=False)
    TranslatedIngredients = db.Column(db.Text, nullable=False)
    TotalTimeInMins = db.Column(db.Integer)
    Cuisine = db.Column(db.String(100))
    TranslatedInstructions = db.Column(db.Text)
    URL = db.Column(db.String(1000))
    CleanedIngredients = db.Column(db.Text)
    image_url = db.Column(db.String(1000))
    Ingredient_count = db.Column(db.Integer)
    howtomakecuisine = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'TranslatedRecipeName': self.TranslatedRecipeName,
            'TranslatedIngredients': self.TranslatedIngredients,
            'TotalTimeInMins': self.TotalTimeInMins,
            'Cuisine': self.Cuisine,
            'TranslatedInstructions': self.TranslatedInstructions,
            'URL': self.URL,
            'CleanedIngredients': self.CleanedIngredients,
            'image_url': self.image_url,
            'Ingredient_count': self.Ingredient_count,
            'howtomakecuisine': self.howtomakecuisine
        }

class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(50), unique=True, nullable=False)
    customer_name = db.Column(db.String(255), nullable=False)
    customer_email = db.Column(db.String(255), nullable=False)
    customer_phone = db.Column(db.String(20), nullable=False)
    delivery_address = db.Column(db.Text, nullable=False)
    payment_method = db.Column(db.String(50), nullable=False)
    payment_status = db.Column(db.String(50), default='pending')
    order_status = db.Column(db.String(50), default='placed')
    total_amount = db.Column(db.Numeric(10, 2), nullable=False)
    session_id = db.Column(db.String(100), nullable=True)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    order_items = db.relationship('OrderItem', backref='order', lazy=True, cascade='all, delete-orphan')
    payment = db.relationship('Payment', backref='order', uselist=False, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'order_number': self.order_number,
            'customer_name': self.customer_name,
            'customer_email': self.customer_email,
            'customer_phone': self.customer_phone,
            'delivery_address': self.delivery_address,
            'payment_method': self.payment_method,
            'payment_status': self.payment_status,
            'order_status': self.order_status,
            'total_amount': float(self.total_amount),
            'session_id': self.session_id,
            'notes': self.notes,
            'created_at': self.created_at.isoformat(),
            'order_items': [item.to_dict() for item in self.order_items]
        }

class CartItem(db.Model):
    __tablename__ = 'cart_items'
    
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.String(100), db.ForeignKey('cart_sessions.session_id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('ingredient_product.id'), nullable=False)
    quantity = db.Column(db.Integer, default=1)
    added_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    product = db.relationship('IngredientProduct', backref='cart_items', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'product_id': self.product_id,
            'quantity': self.quantity,
            'product': self.product.to_dict() if self.product else None,
            'added_at': self.added_at.isoformat()
        }
```

**Description:** These SQLAlchemy models define the database schema for the recipe recommendation system. They include the Cuisine model for recipe data, Order model for e-commerce transactions, and CartItem model for session-based shopping cart functionality with proper relationships and serialization methods.