# Recipe Recommendation System with E-commerce

A full-stack web application that combines ingredient shopping with personalized recipe recommendations based on your cart contents.

## Features

### Customer Features
- **Browse Ingredients**: View available ingredient products with prices and images
- **Shopping Cart**: Add/remove items, adjust quantities
- **Recipe Recommendations**: Get personalized recipe suggestions based on cart items
- **Missing Ingredients**: System suggests additional ingredients needed for recommended recipes
- **Smart Matching**: Advanced algorithm matches your ingredients with recipes

### Admin Features
- **Manage Cuisines**: Add new recipes with ingredients and instructions
- **Manage Products**: Add new ingredient products with pricing
- **Import Data**: Load recipe data from CSV files
- **Real-time Updates**: Changes reflect immediately in recommendations

## Technology Stack

### Backend
- **Flask**: Python web framework
- **SQLAlchemy**: Database ORM
- **MySQL/MariaDB**: Database
- **Pandas & Scikit-learn**: Data processing and ML
- **Flask-CORS**: Cross-origin resource sharing

### Frontend
- **React**: JavaScript library with TypeScript
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client
- **React Router**: Client-side routing

## Installation & Setup

### Prerequisites
- Python 3.7+
- Node.js 16+
- MySQL/MariaDB server
- Git

### 1. Database Setup

1. Start your MySQL/MariaDB server
2. Create the database:
```sql
CREATE DATABASE product_recommendation_db;
```

3. Run the schema:
```bash
mysql -u root -p product_recommendation_db < database_schema.sql
```

### 2. Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r ../backend_requirements.txt
```

4. Configure environment variables in `backend/.env`:
```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=product_recommendation_db
SECRET_KEY=your-secret-key-here
FLASK_ENV=development
```

5. Start the backend server:
```bash
python app.py
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Usage Guide

### For Customers

1. **Browse Products**: Visit the main page to see available ingredients
2. **Add to Cart**: Click "Add to Cart" on desired products
3. **View Cart**: Click the cart icon to see your items
4. **Get Recommendations**: In the cart, click "Get Recipe Recommendations"
5. **Add Missing Ingredients**: Click "Add to Cart" for suggested missing ingredients
6. **Checkout**: Proceed to payment (integration coming soon)

### For Admins

1. **Access Admin Panel**: Visit `http://localhost:3000/admin`
2. **Load Initial Data**: Go to "Import Data" tab and click "Load CSV Data"
3. **Add Cuisines**: Use the "Cuisines" tab to add new recipes
4. **Add Products**: Use the "Products" tab to add new ingredient products

## API Endpoints

### Public Endpoints
- `GET /api/products` - Get all active products
- `GET /api/products/{id}` - Get specific product
- `GET /api/cart/{session_id}` - Get cart items
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update cart item quantity
- `DELETE /api/cart/remove` - Remove item from cart
- `POST /api/recommendations` - Get recipe recommendations

### Admin Endpoints
- `GET /api/admin/cuisines` - Get all cuisines
- `POST /api/admin/cuisines` - Add new cuisine
- `POST /api/admin/products` - Add new product
- `POST /api/load-csv-data` - Import CSV data

## Database Schema

### Tables
1. **cuisine** - Recipe data (name, ingredients, instructions, etc.)
2. **ingredient_product** - Products available for purchase
3. **cart_sessions** - User shopping sessions
4. **cart_items** - Items in shopping carts

## Recommendation Algorithm

The system uses an intelligent matching algorithm that:

1. **Ingredient Matching**: Compares cart items with recipe ingredients
2. **Score Calculation**: Prioritizes recipes with high match percentage
3. **Missing Ingredients**: Identifies what's needed to complete recipes
4. **Smart Suggestions**: Recommends products available in store

## File Structure

```
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── models.py              # Database models
│   ├── database_recommender.py # Recommendation engine
│   └── .env                   # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API service
│   │   └── index.tsx         # Entry point
│   └── package.json          # Dependencies
├── database_schema.sql       # Database schema
├── Cleaned_Indian_Food_Dataset.csv # Recipe dataset
└── README.md                # This file
```

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check MySQL/MariaDB is running
   - Verify credentials in `.env` file
   - Ensure database exists

2. **Recommendation Engine Not Working**
   - Make sure CSV data is loaded via admin panel
   - Check if recipes exist in database

3. **CORS Errors**
   - Ensure Flask-CORS is installed
   - Check API base URL in `frontend/src/services/api.ts`

4. **Frontend Build Issues**
   - Delete `node_modules` and run `npm install` again
   - Check Node.js version compatibility

### Development Tips

- Use browser developer tools to debug API calls
- Check backend console for error logs
- Use MySQL Workbench or similar tool to inspect database
- Enable Flask debug mode for detailed error messages

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## Future Enhancements

- Payment gateway integration
- User authentication and profiles
- Order history and tracking
- Recipe ratings and reviews
- Advanced filtering and search
- Mobile app development
- Nutritional information
- Inventory management

## License

This project is for educational purposes. Feel free to modify and use as needed.

## Support

For issues and questions:
1. Check this README
2. Review the troubleshooting section
3. Check existing issues in the repository
4. Create a new issue if needed

---

Built with ❤️ using Flask, React, and modern web technologies.