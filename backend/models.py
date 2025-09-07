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

class IngredientProduct(db.Model):
    __tablename__ = 'ingredient_product'
    
    id = db.Column(db.Integer, primary_key=True)
    ingredient_product_name = db.Column(db.String(255), nullable=False)
    ingredient_product_price = db.Column(db.Numeric(10, 2), nullable=False)
    ingredient_product_path = db.Column(db.String(500))
    description = db.Column(db.Text)
    stock_quantity = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'ingredient_product_name': self.ingredient_product_name,
            'ingredient_product_price': float(self.ingredient_product_price),
            'ingredient_product_path': self.ingredient_product_path,
            'description': self.description,
            'stock_quantity': self.stock_quantity,
            'is_active': self.is_active
        }

class CartSession(db.Model):
    __tablename__ = 'cart_sessions'
    
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.String(100), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    cart_items = db.relationship('CartItem', backref='cart_session', lazy=True, cascade='all, delete-orphan')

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

class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(50), unique=True, nullable=False)
    customer_name = db.Column(db.String(255), nullable=False)
    customer_email = db.Column(db.String(255), nullable=False)
    customer_phone = db.Column(db.String(20), nullable=False)
    delivery_address = db.Column(db.Text, nullable=False)
    payment_method = db.Column(db.String(50), nullable=False)  # 'card' or 'cash_on_delivery'
    payment_status = db.Column(db.String(50), default='pending')  # 'pending', 'completed', 'failed'
    order_status = db.Column(db.String(50), default='placed')  # 'placed', 'processing', 'shipped', 'delivered', 'cancelled'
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

class OrderItem(db.Model):
    __tablename__ = 'order_items'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('ingredient_product.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    unit_price = db.Column(db.Numeric(10, 2), nullable=False)
    total_price = db.Column(db.Numeric(10, 2), nullable=False)
    
    # Relationships
    product = db.relationship('IngredientProduct', backref='order_items', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'order_id': self.order_id,
            'product_id': self.product_id,
            'quantity': self.quantity,
            'unit_price': float(self.unit_price),
            'total_price': float(self.total_price),
            'product': self.product.to_dict() if self.product else None
        }

class Payment(db.Model):
    __tablename__ = 'payments'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    payment_method = db.Column(db.String(50), nullable=False)
    payment_status = db.Column(db.String(50), default='pending')
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    transaction_id = db.Column(db.String(255))
    card_last_four = db.Column(db.String(4))  # For card payments
    payment_date = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'order_id': self.order_id,
            'payment_method': self.payment_method,
            'payment_status': self.payment_status,
            'amount': float(self.amount),
            'transaction_id': self.transaction_id,
            'card_last_four': self.card_last_four,
            'payment_date': self.payment_date.isoformat() if self.payment_date else None,
            'created_at': self.created_at.isoformat()
        }