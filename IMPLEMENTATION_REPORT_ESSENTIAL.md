# 6.0 Implementation

## 6.1 Technology Stack

### Frontend Technologies
- **React 18.2.0** with TypeScript for component development
- **Tailwind CSS 3.3.0** for responsive styling
- **Axios 1.5.0** for API communication
- **EmailJS Browser 4.4.1** for email integration

### Backend Technologies
- **Flask 2.x** Python web framework
- **SQLAlchemy** for database ORM
- **MySQL** relational database
- **Pandas & Scikit-learn** for ML implementation
- **ReportLab** for PDF generation

### Machine Learning Stack
- **Decision Tree, Logistic Regression, Neural Network**
- **CountVectorizer** for text processing
- **Hybrid scoring system** (60% ML + 40% ingredient matching)

## 6.2 Design Patterns

- **MVC Pattern**: Separation of Model (database), View (React), Controller (Flask routes)
- **Factory Pattern**: Automatic best ML model selection
- **Observer Pattern**: React state management and UI updates
- **Strategy Pattern**: Interchangeable recommendation algorithms

## 6.3 Implementation of the Program

### Core System Architecture
The system implements a hybrid recommendation engine combining machine learning predictions with ingredient similarity matching, integrated with a full e-commerce platform featuring session-based cart management, automated email notifications, and PDF receipt generation.

---

# Appendix: Essential Code Snippets

## A.1 ML Model Training and Selection

```python
class SafeMLRecommender:
    def train_all_models(self):
        X_train, X_test, y_train, y_test = train_test_split(
            self.X, self.y, test_size=0.2, random_state=42, stratify=self.y
        )
        
        # Train Decision Tree
        dt = DecisionTreeClassifier(max_depth=10, min_samples_split=5, random_state=42)
        dt.fit(X_train, y_train)
        dt_acc = accuracy_score(y_test, dt.predict(X_test))
        self.models['Decision Tree'] = dt
        
        # Train Logistic Regression  
        lr = LogisticRegression(C=1.0, solver='liblinear', random_state=42)
        lr.fit(X_train, y_train)
        lr_acc = accuracy_score(y_test, lr.predict(X_test))
        self.models['Logistic Regression'] = lr
        
        # Auto-select best model
        best_model = max(self.model_scores, key=self.model_scores.get)
        return best_model
```
**Description:** Trains multiple ML algorithms and automatically selects the best performing model based on accuracy scores.

## A.2 Hybrid ML Recommendation Engine

```python
def ml_recommend_recipes(self, user_ingredients, top_n=10):
    # Get ML predictions
    ml_predictions = self.best_model.predict_proba(self.ml_recommender.X)[:, 1]
    
    recommendations = []
    for idx, (ml_pred, recipe_ingredients) in enumerate(zip(ml_predictions, self.df['cleaned_ingredients_list'])):
        match_score = self.calculate_ingredient_match(user_ingredients, recipe_ingredients)
        
        if match_score > 0:
            # Hybrid score: 60% ML + 40% ingredient match
            combined_score = (0.6 * ml_pred) + (0.4 * match_score)
            
            recommendations.append({
                'recipe_name': self.df.loc[idx, 'TranslatedRecipeName'],
                'combined_score': combined_score,
                'missing_ingredients': self.get_missing_ingredients(user_ingredients, recipe_ingredients)
            })
    
    recommendations.sort(key=lambda x: x['combined_score'], reverse=True)
    return recommendations[:top_n]
```
**Description:** Combines ML predictions with ingredient matching using hybrid scoring to generate personalized recipe recommendations.

## A.3 Backend Model Integration

```python
@app.route('/api/recommendations', methods=['POST'])
def get_recommendations():
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        
        # Get cart items
        cart_items = CartItem.query.filter_by(session_id=session_id).all()
        user_ingredients = [item.product.ingredient_product_name for item in cart_items]
        
        # Get ML recommendations
        recommendations = recommender.recommend_recipes(user_ingredients, top_n=10)
        
        return jsonify({
            'status': 'success',
            'recommendations': recommendations,
            'user_ingredients': user_ingredients
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500
```
**Description:** Flask API endpoint that processes cart items and returns ML-powered recipe recommendations to the frontend.

## A.4 Frontend Model Integration

```typescript
const getRecommendations = async () => {
  try {
    setLoading(true);
    const response = await api.post('/recommendations', {
      session_id: sessionId
    });

    if (response.data.status === 'success') {
      setRecommendations(response.data.recommendations);
      setShowModal(true);
    }
  } catch (error) {
    toast.error('Failed to get recommendations');
  } finally {
    setLoading(false);
  }
};

// Display recommendations with missing ingredients
{recommendations.map((recipe, index) => (
  <div key={recipe.id} className="border rounded-lg p-4">
    <h3 className="font-semibold">{recipe.TranslatedRecipeName}</h3>
    <div className="text-green-600">Match: {recipe.match_percentage}%</div>
    
    {recipe.missing_ingredients.length > 0 && (
      <div className="mt-2">
        <span className="text-orange-600">Missing: </span>
        {recipe.missing_ingredients.map((ingredient, idx) => (
          <button
            key={idx}
            onClick={() => addMissingToCart(ingredient)}
            className="bg-orange-100 text-orange-800 px-2 py-1 rounded mr-1"
          >
            + {ingredient}
          </button>
        ))}
      </div>
    )}
  </div>
))}
```
**Description:** React component that displays ML recommendations and allows users to add missing ingredients directly to their cart.

## A.5 PDF Receipt Generation

```python
@app.route('/api/orders/<order_number>/receipt', methods=['GET'])
def generate_receipt(order_number):
    try:
        order = Order.query.filter_by(order_number=order_number).first()
        
        # Create PDF
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4)
        elements = []
        
        # Header
        elements.append(Paragraph("🍳 RECIPE INGREDIENTS STORE", title_style))
        elements.append(Paragraph("Official Purchase Receipt", styles['Normal']))
        
        # Order details table
        order_info = [
            ['Order Number:', order.order_number],
            ['Date:', order.created_at.strftime('%B %d, %Y')],
            ['Total:', f"Rs. {order.total_amount:.2f}"]
        ]
        order_table = Table(order_info)
        elements.append(order_table)
        
        # Items table
        items_data = [['Item', 'Qty', 'Price', 'Total']]
        for item in order.order_items:
            items_data.append([
                item.product.ingredient_product_name,
                str(item.quantity),
                f"Rs. {item.unit_price:.2f}",
                f"Rs. {item.total_price:.2f}"
            ])
        
        items_table = Table(items_data)
        elements.append(items_table)
        
        doc.build(elements)
        buffer.seek(0)
        
        return send_file(buffer, as_attachment=True, 
                        download_name=f"Receipt_{order.order_number}.pdf")
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500
```
**Description:** Generates professional PDF receipts with order details, customer information, and itemized purchase list using ReportLab.

## A.6 Email Integration

```typescript
import emailjs from '@emailjs/browser';

const EmailService = {
  sendOrderConfirmation: async (emailData: EmailData): Promise<boolean> => {
    try {
      const templateParams = {
        to_email: emailData.to_email,
        customer_name: emailData.customer_name,
        order_number: emailData.order_number,
        order_total: emailData.order_total,
        order_items: emailData.order_items,
        company_name: "Recipe Ingredients Store"
      };

      const response = await emailjs.send(
        process.env.REACT_APP_EMAILJS_SERVICE_ID!,
        process.env.REACT_APP_EMAILJS_TEMPLATE_ID!,
        templateParams,
        process.env.REACT_APP_EMAILJS_PUBLIC_KEY!
      );

      return response.status === 200;
    } catch (error) {
      console.error('Email service error:', error);
      return false;
    }
  }
};

// Usage in checkout
const handleOrderSuccess = async (orderData: any) => {
  const emailSent = await EmailService.sendOrderConfirmation({
    to_email: orderData.customer_email,
    customer_name: orderData.customer_name,
    order_number: orderData.order_number,
    order_total: `Rs. ${orderData.total_amount.toFixed(2)}`,
    order_items: orderData.order_items.map((item: any) => 
      `${item.product.ingredient_product_name} (${item.quantity})`
    ).join(', ')
  });
  
  if (emailSent) {
    toast.success('Order confirmation sent to your email!');
  }
};
```
**Description:** EmailJS integration for automated order confirmation emails with formatted order details and error handling.

## A.7 Database Models (Core)

```python
class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(50), unique=True, nullable=False)
    customer_name = db.Column(db.String(255), nullable=False)
    customer_email = db.Column(db.String(255), nullable=False)
    total_amount = db.Column(db.Numeric(10, 2), nullable=False)
    payment_method = db.Column(db.String(50), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    order_items = db.relationship('OrderItem', backref='order', cascade='all, delete-orphan')
    payment = db.relationship('Payment', backref='order', uselist=False)

class CartItem(db.Model):
    __tablename__ = 'cart_items'
    
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.String(100), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('ingredient_product.id'))
    quantity = db.Column(db.Integer, default=1)
    
    product = db.relationship('IngredientProduct', backref='cart_items')
```
**Description:** Core database models handling order management and session-based cart functionality with proper relationships.

## A.8 Shopping Cart State Management

```typescript
const CartProvider: React.FC = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [sessionId, setSessionId] = useState<string>('');

  const addToCart = async (productId: number) => {
    try {
      const response = await api.post('/cart/add', {
        session_id: sessionId,
        product_id: productId,
        quantity: 1
      });

      if (response.data.status === 'success') {
        await loadCart(sessionId);
        toast.success('Item added to cart!');
      }
    } catch (error) {
      toast.error('Failed to add item to cart');
    }
  };

  const value = {
    cartItems,
    addToCart,
    getRecommendations: async () => {
      const response = await api.post('/recommendations', { session_id: sessionId });
      return response.data.recommendations;
    }
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
```
**Description:** React Context providing global cart state management with session persistence and ML recommendation integration.