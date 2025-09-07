# Recipe Recommendation System - System Architecture & Diagrams

## System Overview
A full-stack web application that combines ingredient shopping with personalized recipe recommendations based on cart contents. The system uses Flask (Python) backend with MySQL database and React (TypeScript) frontend.

## 1. Class Diagram

```mermaid
classDiagram
    %% Backend Models
    class Cuisine {
        +int id
        +string TranslatedRecipeName
        +text TranslatedIngredients
        +int TotalTimeInMins
        +string Cuisine
        +text TranslatedInstructions
        +string URL
        +text CleanedIngredients
        +string image_url
        +int Ingredient_count
        +text howtomakecuisine
        +datetime created_at
        +datetime updated_at
        +to_dict() Dict
    }

    class IngredientProduct {
        +int id
        +string ingredient_product_name
        +decimal ingredient_product_price
        +string ingredient_product_path
        +text description
        +int stock_quantity
        +bool is_active
        +datetime created_at
        +datetime updated_at
        +to_dict() Dict
    }

    class CartSession {
        +int id
        +string session_id
        +datetime created_at
        +datetime updated_at
    }

    class CartItem {
        +int id
        +string session_id
        +int product_id
        +int quantity
        +datetime added_at
        +to_dict() Dict
    }

    class Order {
        +int id
        +string order_number
        +string customer_name
        +string customer_email
        +string customer_phone
        +text delivery_address
        +string payment_method
        +string payment_status
        +string order_status
        +decimal total_amount
        +string session_id
        +text notes
        +datetime created_at
        +datetime updated_at
        +to_dict() Dict
    }

    class OrderItem {
        +int id
        +int order_id
        +int product_id
        +int quantity
        +decimal unit_price
        +decimal total_price
        +to_dict() Dict
    }

    class Payment {
        +int id
        +int order_id
        +string payment_method
        +string payment_status
        +decimal amount
        +string transaction_id
        +string card_last_four
        +datetime payment_date
        +datetime created_at
        +to_dict() Dict
    }

    class DatabaseRecipeRecommender {
        +List processed_ingredients
        +List recipes
        +__init__()
        +_clean_ingredient(ingredient: str) str
        +_load_and_preprocess_recipes() void
        +_calculate_ingredient_match_score() Tuple
        +get_missing_ingredients() List
        +recommend_recipes() List
        +refresh_recipes() void
    }

    %% Frontend Components
    class App {
        +render() JSX.Element
    }

    class ProductList {
        +List products
        +render() JSX.Element
        +handleAddToCart() void
    }

    class ShoppingCart {
        +List cartItems
        +decimal totalAmount
        +render() JSX.Element
        +updateQuantity() void
        +removeItem() void
        +getRecommendations() void
    }

    class RecommendationView {
        +List recommendations
        +render() JSX.Element
        +addMissingIngredient() void
    }

    class CheckoutForm {
        +Object customerData
        +render() JSX.Element
        +handleSubmit() void
        +processPayment() void
    }

    class AdminPanel {
        +render() JSX.Element
        +addProduct() void
        +addCuisine() void
        +loadCSVData() void
    }

    %% API Service
    class ApiService {
        +string BASE_URL
        +getProducts() Promise
        +addToCart() Promise
        +getCart() Promise
        +getRecommendations() Promise
        +checkout() Promise
        +adminAddProduct() Promise
        +adminAddCuisine() Promise
    }

    %% Relationships
    CartSession ||--o{ CartItem : "has many"
    CartItem }o--|| IngredientProduct : "references"
    Order ||--o{ OrderItem : "has many"
    OrderItem }o--|| IngredientProduct : "references"
    Order ||--|| Payment : "has one"
    DatabaseRecipeRecommender --> Cuisine : "processes"

    %% Frontend relationships
    App --> ProductList : "contains"
    App --> ShoppingCart : "contains"
    App --> RecommendationView : "contains"
    App --> CheckoutForm : "contains"
    App --> AdminPanel : "contains"
    ProductList --> ApiService : "uses"
    ShoppingCart --> ApiService : "uses"
    RecommendationView --> ApiService : "uses"
    CheckoutForm --> ApiService : "uses"
    AdminPanel --> ApiService : "uses"
```

## 2. Sequence Diagram - Recipe Recommendation Flow

```mermaid
sequenceDiagram
    participant Customer
    participant Frontend
    participant Backend
    participant DB
    participant Recommender

    Customer->>Frontend: Browse products
    Frontend->>Backend: GET /api/products
    Backend->>DB: Query IngredientProduct
    DB-->>Backend: Product list
    Backend-->>Frontend: JSON response
    Frontend-->>Customer: Display products

    Customer->>Frontend: Add items to cart
    Frontend->>Backend: POST /api/cart/add
    Backend->>DB: Insert CartItem
    DB-->>Backend: Success
    Backend-->>Frontend: Cart updated
    Frontend-->>Customer: Show cart items

    Customer->>Frontend: Get recommendations
    Frontend->>Backend: POST /api/recommendations
    Backend->>DB: Get cart items
    DB-->>Backend: Cart items list
    Backend->>Recommender: recommend_recipes(ingredients)
    Recommender->>DB: Query Cuisine table
    DB-->>Recommender: Recipe data
    Recommender->>Recommender: Process & match ingredients
    Recommender-->>Backend: Ranked recommendations
    Backend-->>Frontend: JSON recommendations
    Frontend-->>Customer: Display recipe suggestions

    Customer->>Frontend: Add missing ingredients
    Frontend->>Backend: POST /api/cart/add
    Backend->>DB: Update cart
    DB-->>Backend: Success
    Backend-->>Frontend: Confirmation
    Frontend-->>Customer: Updated cart

    Customer->>Frontend: Proceed to checkout
    Frontend->>Backend: POST /api/checkout
    Backend->>DB: Create Order & Payment
    DB-->>Backend: Order created
    Backend->>DB: Clear cart
    DB-->>Backend: Cart cleared
    Backend-->>Frontend: Order confirmation
    Frontend-->>Customer: Order success page
```

## 3. Use Case Diagram

```mermaid
graph TB
    %% Actors
    Customer((Customer))
    Admin((Admin))
    System((Payment System))

    %% Customer Use Cases
    subgraph "Customer Use Cases"
        UC1[Browse Products]
        UC2[Add to Cart]
        UC3[View Cart]
        UC4[Update Cart Quantity]
        UC5[Remove from Cart]
        UC6[Get Recipe Recommendations]
        UC7[Add Missing Ingredients]
        UC8[Checkout Order]
        UC9[Make Payment]
        UC10[View Order Details]
        UC11[Download Receipt]
    end

    %% Admin Use Cases
    subgraph "Admin Use Cases"
        UC12[Manage Products]
        UC13[Add New Product]
        UC14[Manage Cuisines]
        UC15[Add New Recipe]
        UC16[Import CSV Data]
        UC17[View All Orders]
    end

    %% System Use Cases
    subgraph "System Use Cases"
        UC18[Process Payment]
        UC19[Generate Receipt PDF]
        UC20[Calculate Recommendations]
        UC21[Match Ingredients]
        UC22[Generate Order Number]
    end

    %% Relationships
    Customer --> UC1
    Customer --> UC2
    Customer --> UC3
    Customer --> UC4
    Customer --> UC5
    Customer --> UC6
    Customer --> UC7
    Customer --> UC8
    Customer --> UC9
    Customer --> UC10
    Customer --> UC11

    Admin --> UC12
    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
    Admin --> UC16
    Admin --> UC17

    UC6 --> UC20
    UC20 --> UC21
    UC8 --> UC22
    UC9 --> UC18
    UC11 --> UC19

    System --> UC18
```

## 4. System Architecture Diagram

```mermaid
graph TB
    %% Client Layer
    subgraph "Client Layer"
        Browser[Web Browser]
        Mobile[Mobile Browser]
    end

    %% Frontend Layer
    subgraph "Frontend Layer (React + TypeScript)"
        App[App.tsx]
        Components[Components]
        Pages[Pages]
        Services[API Services]
        Utils[Utilities]
        Contexts[React Contexts]
    end

    %% API Gateway / Load Balancer
    LoadBalancer[Load Balancer / Reverse Proxy]

    %% Backend Layer
    subgraph "Backend Layer (Flask Python)"
        FlaskApp[Flask Application]
        Routes[API Routes]
        Models[Database Models]
        Recommender[Recipe Recommender]
        Utils2[Backend Utils]
    end

    %% Database Layer
    subgraph "Database Layer"
        MySQL[(MySQL Database)]
        Tables[Tables:<br/>- cuisine<br/>- ingredient_product<br/>- cart_sessions<br/>- cart_items<br/>- orders<br/>- order_items<br/>- payments]
    end

    %% External Services
    subgraph "External Services"
        EmailJS[EmailJS<br/>Email Service]
        PaymentGW[Payment Gateway<br/>(Simulated)]
        FileSystem[File System<br/>Static Images]
    end

    %% Data Storage
    subgraph "Data Storage"
        CSV[CSV Dataset<br/>Recipe Data]
        StaticFiles[Static Files<br/>Product Images]
        PDFGen[PDF Generation<br/>Receipts]
    end

    %% Connections
    Browser --> LoadBalancer
    Mobile --> LoadBalancer
    LoadBalancer --> App

    App --> Components
    App --> Pages
    App --> Services
    App --> Contexts
    Services --> Routes

    Routes --> FlaskApp
    FlaskApp --> Models
    FlaskApp --> Recommender
    FlaskApp --> Utils2

    Models --> MySQL
    MySQL --> Tables
    Recommender --> MySQL

    FlaskApp --> EmailJS
    FlaskApp --> PaymentGW
    FlaskApp --> FileSystem
    FlaskApp --> CSV
    FlaskApp --> PDFGen
    FlaskApp --> StaticFiles

    %% Styling
    classDef clientLayer fill:#e1f5fe
    classDef frontendLayer fill:#f3e5f5
    classDef backendLayer fill:#e8f5e8
    classDef databaseLayer fill:#fff3e0
    classDef externalLayer fill:#fce4ec
    classDef storageLayer fill:#f1f8e9

    class Browser,Mobile clientLayer
    class App,Components,Pages,Services,Utils,Contexts frontendLayer
    class FlaskApp,Routes,Models,Recommender,Utils2 backendLayer
    class MySQL,Tables databaseLayer
    class EmailJS,PaymentGW,FileSystem externalLayer
    class CSV,StaticFiles,PDFGen storageLayer
```

## 5. Entity Relationship (ER) Diagram

```mermaid
erDiagram
    CUISINE {
        int id PK
        varchar TranslatedRecipeName
        text TranslatedIngredients
        int TotalTimeInMins
        varchar Cuisine
        text TranslatedInstructions
        varchar URL
        text CleanedIngredients
        varchar image_url
        int Ingredient_count
        text howtomakecuisine
        timestamp created_at
        timestamp updated_at
    }

    INGREDIENT_PRODUCT {
        int id PK
        varchar ingredient_product_name
        decimal ingredient_product_price
        varchar ingredient_product_path
        text description
        int stock_quantity
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    CART_SESSIONS {
        int id PK
        varchar session_id UK
        timestamp created_at
        timestamp updated_at
    }

    CART_ITEMS {
        int id PK
        varchar session_id FK
        int product_id FK
        int quantity
        timestamp added_at
    }

    ORDERS {
        int id PK
        varchar order_number UK
        varchar customer_name
        varchar customer_email
        varchar customer_phone
        text delivery_address
        varchar payment_method
        varchar payment_status
        varchar order_status
        decimal total_amount
        varchar session_id
        text notes
        timestamp created_at
        timestamp updated_at
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal unit_price
        decimal total_price
    }

    PAYMENTS {
        int id PK
        int order_id FK
        varchar payment_method
        varchar payment_status
        decimal amount
        varchar transaction_id
        varchar card_last_four
        timestamp payment_date
        timestamp created_at
    }

    %% Relationships
    CART_SESSIONS ||--o{ CART_ITEMS : "has"
    INGREDIENT_PRODUCT ||--o{ CART_ITEMS : "contains"
    INGREDIENT_PRODUCT ||--o{ ORDER_ITEMS : "contains"
    ORDERS ||--o{ ORDER_ITEMS : "has"
    ORDERS ||--|| PAYMENTS : "has"
```

## 6. Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Routing**: React Router DOM v6
- **UI Components**: Heroicons React
- **Notifications**: React Hot Toast
- **Email Service**: EmailJS Browser

### Backend
- **Framework**: Flask (Python)
- **Database ORM**: SQLAlchemy
- **Database**: MySQL/MariaDB
- **CORS**: Flask-CORS
- **Data Processing**: Pandas
- **PDF Generation**: ReportLab
- **Environment**: Python Dotenv
- **Machine Learning**: Scikit-learn (for recommendations)

### Database
- **Primary Database**: MySQL
- **Tables**: 7 main tables
- **Indexes**: Optimized for search and joins
- **Relationships**: Foreign key constraints

## 7. Key Features

### Customer Features
1. **Product Browsing**: View ingredient products with prices and images
2. **Shopping Cart Management**: Add, remove, update quantities
3. **Recipe Recommendations**: ML-powered suggestions based on cart
4. **Missing Ingredients**: Smart suggestions for completing recipes
5. **Checkout System**: Complete order with customer details
6. **Payment Processing**: Card payment or Cash on Delivery
7. **Receipt Generation**: PDF receipt download

### Admin Features
1. **Product Management**: Add new ingredient products
2. **Recipe Management**: Add new cuisines/recipes
3. **CSV Data Import**: Bulk import of recipe data
4. **Order Management**: View all customer orders

### System Features
1. **Intelligent Matching**: Advanced algorithm for ingredient-recipe matching
2. **Session Management**: Cart persistence across sessions
3. **Real-time Updates**: Dynamic recommendations
4. **PDF Generation**: Professional receipts
5. **Email Integration**: Order confirmations

## 8. Data Flow

1. **Product Discovery**: Customer browses available ingredients
2. **Cart Building**: Items added to session-based cart
3. **Recommendation Engine**: ML algorithm processes cart contents
4. **Recipe Matching**: System finds compatible recipes
5. **Missing Ingredient Suggestions**: Smart recommendations for completion
6. **Order Processing**: Checkout with customer details and payment
7. **Order Fulfillment**: Receipt generation and email notification

## 9. Security Features

- Session-based cart management
- Input validation and sanitization
- SQL injection prevention through ORM
- XSS protection
- CORS configuration
- Environment variable configuration
- Secure payment processing simulation

## 10. Performance Considerations

- Database indexing for fast queries
- Efficient ingredient matching algorithm
- Pagination for large datasets
- Optimized API responses
- Static file serving
- Connection pooling
- Caching strategies

This system demonstrates a complete e-commerce solution with intelligent recommendation capabilities, showcasing modern web development practices and machine learning integration.