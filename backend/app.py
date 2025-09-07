from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
import os
from dotenv import load_dotenv
import uuid
import pandas as pd
from datetime import datetime
import secrets
from decimal import Decimal
import io
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-key')

# Database configuration
DB_HOST = os.getenv('DB_HOST', '127.0.0.1')
DB_PORT = os.getenv('DB_PORT', '3306')
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', '')
DB_NAME = os.getenv('DB_NAME', 'product_recommendation_db')

app.config['SQLALCHEMY_DATABASE_URI'] = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize extensions
CORS(app)

# Import models after app configuration
from models import db, Cuisine, IngredientProduct, CartSession, CartItem, Order, OrderItem, Payment
from database_recommender import DatabaseRecipeRecommender

db.init_app(app)

# Initialize recommender
recommender = None

def init_recommender():
    global recommender
    with app.app_context():
        try:
            recommender = DatabaseRecipeRecommender()
        except Exception as e:
            print(f"Warning: Could not initialize recommender: {e}")
            recommender = None

def create_tables():
    try:
        db.create_all()
        init_recommender()
        print("Database tables created and recommender initialized successfully!")
    except Exception as e:
        print(f"Error creating tables or initializing recommender: {e}")

# Routes

@app.route('/api/products', methods=['GET'])
def get_products():
    """Get all active ingredient products"""
    try:
        products = IngredientProduct.query.filter_by(is_active=True).all()
        return jsonify({
            'status': 'success',
            'products': [product.to_dict() for product in products]
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """Get a specific product by ID"""
    try:
        product = IngredientProduct.query.get_or_404(product_id)
        return jsonify({
            'status': 'success',
            'product': product.to_dict()
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 404

@app.route('/api/cart/<session_id>', methods=['GET'])
def get_cart(session_id):
    """Get cart items for a session"""
    try:
        cart_items = CartItem.query.filter_by(session_id=session_id).all()
        total_amount = sum(item.product.ingredient_product_price * item.quantity for item in cart_items)
        
        return jsonify({
            'status': 'success',
            'cart_items': [item.to_dict() for item in cart_items],
            'total_amount': float(total_amount),
            'total_items': len(cart_items)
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
        
        # Check if product exists
        product = IngredientProduct.query.get_or_404(product_id)
        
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

@app.route('/api/cart/remove', methods=['DELETE'])
def remove_from_cart():
    """Remove item from cart"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        product_id = data.get('product_id')
        
        cart_item = CartItem.query.filter_by(session_id=session_id, product_id=product_id).first()
        if cart_item:
            db.session.delete(cart_item)
            db.session.commit()
            
        return jsonify({
            'status': 'success',
            'message': 'Item removed from cart'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/cart/update', methods=['PUT'])
def update_cart_item():
    """Update cart item quantity"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        product_id = data.get('product_id')
        quantity = data.get('quantity', 1)
        
        cart_item = CartItem.query.filter_by(session_id=session_id, product_id=product_id).first()
        if cart_item:
            if quantity > 0:
                cart_item.quantity = quantity
            else:
                db.session.delete(cart_item)
            
            db.session.commit()
            
        return jsonify({
            'status': 'success',
            'message': 'Cart updated'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'status': 'error', 'message': str(e)}), 500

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

@app.route('/api/admin/cuisines', methods=['GET'])
def get_cuisines():
    """Get all cuisines (admin)"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        cuisines = Cuisine.query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'status': 'success',
            'cuisines': [cuisine.to_dict() for cuisine in cuisines.items],
            'total': cuisines.total,
            'pages': cuisines.pages,
            'current_page': page
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/admin/cuisines', methods=['POST'])
def add_cuisine():
    """Add new cuisine (admin)"""
    try:
        data = request.get_json()
        
        cuisine = Cuisine(
            TranslatedRecipeName=data.get('TranslatedRecipeName'),
            TranslatedIngredients=data.get('TranslatedIngredients'),
            TotalTimeInMins=data.get('TotalTimeInMins'),
            Cuisine=data.get('Cuisine'),
            TranslatedInstructions=data.get('TranslatedInstructions'),
            URL=data.get('URL', ''),
            CleanedIngredients=data.get('CleanedIngredients'),
            image_url=data.get('image_url', ''),
            Ingredient_count=data.get('Ingredient_count'),
            howtomakecuisine=data.get('howtomakecuisine', '')
        )
        
        db.session.add(cuisine)
        db.session.commit()
        
        # Refresh recommender
        if recommender:
            recommender.refresh_recipes()
        
        return jsonify({
            'status': 'success',
            'message': 'Cuisine added successfully',
            'cuisine_id': cuisine.id
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/admin/products', methods=['GET'])
def get_available_products():
    """Get all available ingredient products for selection"""
    try:
        products = IngredientProduct.query.filter_by(is_active=True).all()
        return jsonify({
            'status': 'success',
            'products': [product.to_dict() for product in products]
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/admin/products', methods=['POST'])
def add_product():
    """Add new product (admin)"""
    try:
        data = request.get_json()
        
        product = IngredientProduct(
            ingredient_product_name=data.get('ingredient_product_name'),
            ingredient_product_price=data.get('ingredient_product_price'),
            ingredient_product_path=data.get('ingredient_product_path', ''),
            description=data.get('description', ''),
            stock_quantity=data.get('stock_quantity', 0)
        )
        
        db.session.add(product)
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Product added successfully',
            'product_id': product.id
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/load-csv-data', methods=['POST'])
def load_csv_data():
    """Load data from CSV file to database"""
    try:
        csv_path = os.path.join(os.path.dirname(__file__), '..', 'Cleaned_Indian_Food_Dataset.csv')
        
        if not os.path.exists(csv_path):
            return jsonify({'status': 'error', 'message': 'CSV file not found'}), 404
        
        # Read CSV
        df = pd.read_csv(csv_path)
        
        # Clear existing cuisine data
        Cuisine.query.delete()
        
        # Load data
        for _, row in df.iterrows():
            cuisine = Cuisine(
                TranslatedRecipeName=str(row.get('TranslatedRecipeName', '')),
                TranslatedIngredients=str(row.get('TranslatedIngredients', '')),
                TotalTimeInMins=int(row.get('TotalTimeInMins', 0)) if pd.notna(row.get('TotalTimeInMins')) else None,
                Cuisine=str(row.get('Cuisine', '')),
                TranslatedInstructions=str(row.get('TranslatedInstructions', '')),
                URL=str(row.get('URL', '')),
                CleanedIngredients=str(row.get('Cleaned-Ingredients', '')),
                image_url=str(row.get('image-url', '')),
                Ingredient_count=int(row.get('Ingredient-count', 0)) if pd.notna(row.get('Ingredient-count')) else None,
                howtomakecuisine=str(row.get('howtomakecuisine', ''))
            )
            db.session.add(cuisine)
        
        db.session.commit()
        
        # Refresh recommender
        if recommender:
            recommender.refresh_recipes()
        
        return jsonify({
            'status': 'success',
            'message': f'Loaded {len(df)} recipes from CSV',
            'records_loaded': len(df)
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'success',
        'message': 'Recipe Recommendation API is running',
        'recommender_status': 'active' if recommender else 'inactive'
    })

# Payment and Order Endpoints

def generate_order_number():
    """Generate unique order number"""
    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    random_part = secrets.token_hex(3).upper()
    return f"ORD-{timestamp}-{random_part}"

def generate_transaction_id():
    """Generate transaction ID for payments"""
    return f"TXN-{secrets.token_hex(8).upper()}"

@app.route('/api/checkout', methods=['POST'])
def checkout():
    """Create order from cart"""
    try:
        data = request.get_json()
        
        # Required fields validation
        required_fields = ['session_id', 'customer_name', 'customer_email', 'customer_phone', 'delivery_address', 'payment_method']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'status': 'error', 'message': f'{field} is required'}), 400
        
        session_id = data.get('session_id')
        payment_method = data.get('payment_method')
        
        if payment_method not in ['card', 'cash_on_delivery']:
            return jsonify({'status': 'error', 'message': 'Invalid payment method'}), 400
        
        # Get cart items
        cart_items = CartItem.query.filter_by(session_id=session_id).all()
        if not cart_items:
            return jsonify({'status': 'error', 'message': 'Cart is empty'}), 400
        
        # Calculate total
        total_amount = sum(item.product.ingredient_product_price * item.quantity for item in cart_items)
        
        # Create order
        order = Order(
            order_number=generate_order_number(),
            customer_name=data.get('customer_name'),
            customer_email=data.get('customer_email'),
            customer_phone=data.get('customer_phone'),
            delivery_address=data.get('delivery_address'),
            payment_method=payment_method,
            total_amount=total_amount,
            session_id=session_id,
            notes=data.get('notes', '')
        )
        
        db.session.add(order)
        db.session.flush()  # Get the order ID
        
        # Create order items
        for cart_item in cart_items:
            order_item = OrderItem(
                order_id=order.id,
                product_id=cart_item.product_id,
                quantity=cart_item.quantity,
                unit_price=cart_item.product.ingredient_product_price,
                total_price=cart_item.product.ingredient_product_price * cart_item.quantity
            )
            db.session.add(order_item)
        
        # Create payment record
        payment = Payment(
            order_id=order.id,
            payment_method=payment_method,
            amount=total_amount,
            transaction_id=generate_transaction_id()
        )
        
        # Handle payment processing
        if payment_method == 'card':
            # Simulate card payment processing
            card_number = data.get('card_number', '')
            if len(card_number) >= 4:
                payment.card_last_four = card_number[-4:]
            payment.payment_status = 'completed'
            payment.payment_date = datetime.utcnow()
            order.payment_status = 'completed'
        else:  # cash_on_delivery
            payment.payment_status = 'pending'
            order.payment_status = 'pending'
        
        db.session.add(payment)
        db.session.commit()
        
        # Clear cart
        CartItem.query.filter_by(session_id=session_id).delete()
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Order placed successfully',
            'order': order.to_dict(),
            'payment': payment.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/orders/<order_number>', methods=['GET'])
def get_order(order_number):
    """Get order by order number"""
    try:
        order = Order.query.filter_by(order_number=order_number).first()
        if not order:
            return jsonify({'status': 'error', 'message': 'Order not found'}), 404
        
        return jsonify({
            'status': 'success',
            'order': order.to_dict()
        })
        
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/orders/<order_number>/receipt', methods=['GET'])
def generate_receipt(order_number):
    """Generate and download PDF receipt"""
    try:
        order = Order.query.filter_by(order_number=order_number).first()
        if not order:
            return jsonify({'status': 'error', 'message': 'Order not found'}), 404
        
        # Create PDF in memory
        buffer = io.BytesIO()
        
        # Create PDF document
        doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=72, leftMargin=72, topMargin=72, bottomMargin=18)
        
        # Container for PDF elements
        elements = []
        styles = getSampleStyleSheet()
        
        # Custom styles
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=24,
            spaceAfter=30,
            alignment=TA_CENTER,
            textColor=colors.darkblue
        )
        
        heading_style = ParagraphStyle(
            'CustomHeading',
            parent=styles['Heading2'],
            fontSize=14,
            spaceAfter=12,
            textColor=colors.darkblue
        )
        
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
        elements.append(Spacer(1, 20))
        
        # Customer Info
        elements.append(Paragraph("CUSTOMER INFORMATION", heading_style))
        customer_info = [
            ['Name:', order.customer_name],
            ['Email:', order.customer_email],
            ['Phone:', order.customer_phone],
            ['Delivery Address:', order.delivery_address]
        ]
        
        customer_table = Table(customer_info, colWidths=[2*inch, 4*inch])
        customer_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ]))
        elements.append(customer_table)
        elements.append(Spacer(1, 20))
        
        # Order Items
        elements.append(Paragraph("ITEMS PURCHASED", heading_style))
        
        # Table headers
        items_data = [['Item', 'Qty', 'Unit Price', 'Total']]
        
        for item in order.order_items:
            items_data.append([
                item.product.ingredient_product_name,
                str(item.quantity),
                f"Rs. {item.unit_price:.2f}",
                f"Rs. {item.total_price:.2f}"
            ])
        
        # Add total row
        items_data.append(['', '', 'TOTAL:', f"Rs. {order.total_amount:.2f}"])
        
        items_table = Table(items_data, colWidths=[3*inch, 1*inch, 1.2*inch, 1.2*inch])
        items_table.setStyle(TableStyle([
            # Header row
            ('BACKGROUND', (0, 0), (-1, 0), colors.darkblue),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            
            # Data rows
            ('ALIGN', (1, 1), (-1, -2), 'CENTER'),
            ('FONTNAME', (0, 1), (-1, -2), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -2), 10),
            
            # Total row
            ('BACKGROUND', (0, -1), (-1, -1), colors.lightgrey),
            ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
            ('ALIGN', (2, -1), (-1, -1), 'RIGHT'),
            
            # Grid
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('LINEBELOW', (0, 0), (-1, 0), 2, colors.darkblue),
        ]))
        elements.append(items_table)
        elements.append(Spacer(1, 30))
        
        # Payment Info
        if order.payment:
            elements.append(Paragraph("PAYMENT INFORMATION", heading_style))
            payment_info = []
            payment_info.append(['Transaction ID:', order.payment.transaction_id])
            if order.payment.card_last_four:
                payment_info.append(['Card (Last 4 digits):', f"**** **** **** {order.payment.card_last_four}"])
            if order.payment.payment_date:
                payment_info.append(['Payment Date:', order.payment.payment_date.strftime('%B %d, %Y at %I:%M %p')])
            
            payment_table = Table(payment_info, colWidths=[2*inch, 3*inch])
            payment_table.setStyle(TableStyle([
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, -1), 10),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ]))
            elements.append(payment_table)
            elements.append(Spacer(1, 30))
        
        # Footer
        elements.append(Spacer(1, 20))
        elements.append(Paragraph("Thank you for your purchase! 🙏", styles['Normal']))
        elements.append(Paragraph("We hope you enjoy cooking with these fresh ingredients!", styles['Normal']))
        elements.append(Spacer(1, 10))
        elements.append(Paragraph("For any queries, contact us at support@recipestore.com", styles['Normal']))
        
        # Build PDF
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

if __name__ == '__main__':
    with app.app_context():
        create_tables()
    app.run(debug=True, host='0.0.0.0', port=5000)