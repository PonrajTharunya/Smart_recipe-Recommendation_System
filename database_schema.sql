-- Database Schema for Product Recommendation System
-- Database: product_recommendation_db

USE product_recommendation_db;

-- Table for storing cuisine/recipe data
CREATE TABLE IF NOT EXISTS cuisine (
    id INT AUTO_INCREMENT PRIMARY KEY,
    TranslatedRecipeName VARCHAR(500) NOT NULL,
    TranslatedIngredients TEXT NOT NULL,
    TotalTimeInMins INT,
    Cuisine VARCHAR(100),
    TranslatedInstructions TEXT,
    URL VARCHAR(1000),
    CleanedIngredients TEXT,
    image_url VARCHAR(1000),
    Ingredient_count INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table for storing ingredient products that users can buy
CREATE TABLE IF NOT EXISTS ingredient_product (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ingredient_product_name VARCHAR(255) NOT NULL,
    ingredient_product_price DECIMAL(10, 2) NOT NULL,
    ingredient_product_path VARCHAR(500), -- Local image path
    description TEXT,
    stock_quantity INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_product_name (ingredient_product_name),
    INDEX idx_active (is_active)
);

-- Table for user sessions/carts (simplified for demo)
CREATE TABLE IF NOT EXISTS cart_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table for cart items
CREATE TABLE IF NOT EXISTS cart_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(100) NOT NULL,
    product_id INT NOT NULL,
    quantity INT DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES ingredient_product(id) ON DELETE CASCADE,
    INDEX idx_session (session_id),
    INDEX idx_product (product_id)
);

-- Sample data for ingredient_product table
INSERT IGNORE INTO ingredient_product (ingredient_product_name, ingredient_product_price, ingredient_product_path, description, stock_quantity) VALUES
('Milk', 120.00, '/static/images/products/milk.jpg', 'Fresh dairy milk 1 liter', 50),
('Biscuit', 85.00, '/static/images/products/biscuit.jpg', 'Assorted biscuits pack', 30),
('Lollipop', 25.00, '/static/images/products/lollipop.jpg', 'Colorful fruit lollipops', 100),
('Coffee', 450.00, '/static/images/products/coffee.jpg', 'Premium instant coffee powder', 25),
('Sugar', 95.00, '/static/images/products/sugar.jpg', 'White refined sugar 1kg', 40),
('Tea Leaves', 200.00, '/static/images/products/tea.jpg', 'Premium black tea leaves', 20),
('Honey', 350.00, '/static/images/products/honey.jpg', 'Pure natural honey 500ml', 15),
('Butter', 180.00, '/static/images/products/butter.jpg', 'Fresh dairy butter 200g', 25),
('Bread', 65.00, '/static/images/products/bread.jpg', 'Whole wheat bread loaf', 35),
('Eggs', 15.00, '/static/images/products/eggs.jpg', 'Fresh farm eggs per piece', 60),
('Carrot', 45.00, '/static/images/products/carrot.jpg', 'Fresh organic carrots 1kg', 30),
('Rice', 180.00, '/static/images/products/rice.jpg', 'Premium basmati rice 2kg', 25),
('Onion', 35.00, '/static/images/products/onion.jpg', 'Fresh red onions 1kg', 40),
('Tomato', 60.00, '/static/images/products/tomato.jpg', 'Fresh tomatoes 1kg', 35),
('Chicken', 280.00, '/static/images/products/chicken.jpg', 'Fresh chicken 1kg', 20);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cuisine_name ON cuisine(TranslatedRecipeName);
CREATE INDEX IF NOT EXISTS idx_cuisine_type ON cuisine(Cuisine);
CREATE INDEX IF NOT EXISTS idx_ingredients ON cuisine(CleanedIngredients(255));