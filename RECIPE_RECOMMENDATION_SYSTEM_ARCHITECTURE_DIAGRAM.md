# Recipe Recommendation System - System Architecture Diagrams

## 1. Overall System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                     Recipe Recommendation System                               │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐   │
│  │                 │         │                 │         │                 │   │
│  │   CLIENT TIER   │◄───────►│  SERVER TIER    │◄───────►│   DATA TIER     │   │
│  │                 │   HTTPS │                 │   API   │                 │   │
│  │                 │  JSON   │                 │  Calls  │                 │   │
│  └─────────────────┘         └─────────────────┘         └─────────────────┘   │
│           │                           │                           │             │
│  ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐   │
│  │ React Frontend  │         │  Flask Backend  │         │  MySQL Database │   │
│  │                 │         │                 │         │  & ML Models    │   │
│  │ • Shopping Cart │         │ • REST APIs     │         │                 │   │
│  │ • Recipe Search │         │ • ML Pipeline   │         │ • Product Data  │   │
│  │ • Checkout Form │         │ • Cart System   │         │ • Recipe Data   │   │
│  │ • Admin Panel   │         │ • Recommender   │         │ • Order Data    │   │
│  │ • Order Mgmt    │         │ • Payment API   │         │ • Cart Sessions │   │
│  │ • PDF Receipt   │         │ • PDF Generator │         │ • Payment Info  │   │
│  └─────────────────┘         └─────────────────┘         └─────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 2. Detailed Frontend Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              REACT FRONTEND                                     │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                           PRESENTATION LAYER                                │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌───────────────┐  │ │
│  │  │  ProductList  │ │ ShoppingCart  │ │Recommendation │ │ CheckoutForm  │  │ │
│  │  │               │ │               │ │    View       │ │               │  │ │
│  │  │ • Grid Layout │ │ • Item List   │ │ • Recipe Cards│ │ • Customer    │  │ │
│  │  │ • Add to Cart │ │ • Quantity    │ │ • Missing     │ │   Details     │  │ │
│  │  │ • Price Disp  │ │ • Remove      │ │   Ingredients │ │ • Payment     │  │ │
│  │  │ • Image View  │ │ • Get Recipes │ │ • Add to Cart │ │ • Validation  │  │ │
│  │  └───────────────┘ └───────────────┘ └───────────────┘ └───────────────┘  │ │
│  │                                                                             │ │
│  │  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌───────────────┐  │ │
│  │  │  AdminPanel   │ │ OrderSuccess  │ │ ReceiptView   │ │ ErrorBoundary │  │ │
│  │  │               │ │               │ │               │ │               │  │ │
│  │  │ • Product Mgmt│ │ • Order Info  │ │ • PDF Display │ │ • Error Handle│  │ │
│  │  │ • Recipe Mgmt │ │ • Receipt Link│ │ • Download    │ │ • Fallback UI │  │ │
│  │  │ • Data Import │ │ • Continue    │ │ • Print View  │ │ • Logging     │  │ │
│  │  │ • Analytics   │ │   Shopping    │ │ • Email Send  │ │ • Recovery    │  │ │
│  │  └───────────────┘ └───────────────┘ └───────────────┘ └───────────────┘  │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                        │                                         │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                            STATE MANAGEMENT                                 │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │  ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐ │ │
│  │  │   Cart Context  │         │   Form State    │         │  Component      │ │ │
│  │  │                 │         │                 │         │  Local State    │ │ │
│  │  │ • cartItems     │         │ • React Hook    │         │                 │ │ │
│  │  │ • sessionId     │         │   Form          │         │ • useState      │ │ │
│  │  │ • totalAmount   │         │ • Form Data     │         │ • useEffect     │ │ │
│  │  │ • addToCart     │         │ • Validation    │         │ • API States    │ │ │
│  │  │ • removeItem    │         │ • Error States  │         │ • Loading       │ │ │
│  │  └─────────────────┘         └─────────────────┘         └─────────────────┘ │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                        │                                         │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                           SERVICE LAYER                                     │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │  ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐ │ │
│  │  │   API Service   │         │ Payment Service │         │ Receipt Service │ │ │
│  │  │                 │         │                 │         │                 │ │ │
│  │  │ • Axios HTTP    │         │ • Card Payment  │         │ • PDF Download  │ │ │
│  │  │ • Error Handle  │         │ • COD Payment   │         │ • Email Receipt │ │ │
│  │  │ • Response Parse│         │ • Validation    │         │ • Print Receipt │ │ │
│  │  │ • Interceptors  │         │ • Security      │         │ • Receipt View  │ │ │
│  │  └─────────────────┘         └─────────────────┘         └─────────────────┘ │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 3. Backend Architecture Detailed

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              FLASK BACKEND                                     │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                              API LAYER                                      │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐               │ │
│  │    │   PRODUCT    │    │     CART     │    │    ORDER     │               │ │
│  │    │  ENDPOINTS   │    │  ENDPOINTS   │    │  ENDPOINTS   │               │ │
│  │    │              │    │              │    │              │               │ │
│  │    │GET /products │    │GET /cart/:id │    │POST /checkout│               │ │
│  │    │GET /product  │    │POST /cart/add│    │GET /orders   │               │ │
│  │    │  /:id        │    │PUT /cart/upd │    │GET /receipt  │               │ │
│  │    └──────────────┘    │DELETE /cart  │    └──────────────┘               │ │
│  │                        │  /remove     │                                   │ │
│  │    ┌──────────────┐    └──────────────┘    ┌──────────────┐               │ │
│  │    │    ADMIN     │                        │  RECOMMEND   │               │ │
│  │    │  ENDPOINTS   │                        │  ENDPOINTS   │               │ │
│  │    │              │                        │              │               │ │
│  │    │POST /admin   │                        │POST /recoms  │               │ │
│  │    │  /products   │                        │GET /health   │               │ │
│  │    │POST /admin   │                        │              │               │ │
│  │    │  /cuisines   │                        └──────────────┘               │ │
│  │    │POST /load-csv│                                                       │ │
│  │    └──────────────┘                                                       │ │
│  │                                   │                                        │ │
│  └───────────────────────────────────┼────────────────────────────────────────┘ │
│                                      │                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                          BUSINESS LOGIC LAYER                              │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │  ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐ │ │
│  │  │ Product Service │         │  Cart Service   │         │  Order Service  │ │ │
│  │  │                 │         │                 │         │                 │ │ │
│  │  │ • Product CRUD  │         │ • Session Mgmt  │         │ • Order Create  │ │ │
│  │  │ • Stock Mgmt    │         │ • Cart CRUD     │         │ • Payment Proc  │ │ │
│  │  │ • Price Mgmt    │         │ • Quantity Upd  │         │ • Receipt Gen   │ │ │
│  │  │ • Image Mgmt    │         │ • Total Calc    │         │ • Email Send    │ │ │
│  │  └─────────────────┘         └─────────────────┘         └─────────────────┘ │ │
│  │                                      │                                      │ │
│  │  ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐ │ │
│  │  │Recipe Recommender│        │  Admin Service  │         │ Payment Service │ │ │
│  │  │                 │         │                 │         │                 │ │ │
│  │  │ • Ingredient    │         │ • Product Mgmt  │         │ • Card Process  │ │ │
│  │  │   Matching      │         │ • Recipe Mgmt   │         │ • COD Handle    │ │ │
│  │  │ • ML Algorithm  │         │ • CSV Import    │         │ • Transaction   │ │ │
│  │  │ • Score Calc    │         │ • Data Validate │         │ • Security      │ │ │
│  │  │ • Missing Items │         │ • Analytics     │         │ • Receipt       │ │ │
│  │  └─────────────────┘         └─────────────────┘         └─────────────────┘ │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                      │                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                             DATA ACCESS LAYER                              │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │  ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐ │ │
│  │  │  Product Data   │         │   Cart Data     │         │   Order Data    │ │ │
│  │  │   Manager       │         │    Manager      │         │    Manager      │ │ │
│  │  │                 │         │                 │         │                 │ │ │
│  │  │ • Product CRUD  │         │ • Cart CRUD     │         │ • Order CRUD    │ │ │
│  │  │ • Stock Queries │         │ • Session Mgmt  │         │ • Payment CRUD  │ │ │
│  │  │ • Price Updates │         │ • Item Queries  │         │ • Receipt Gen   │ │ │
│  │  │ • Search Queries│         │ • Total Calc    │         │ • Status Track  │ │ │
│  │  └─────────────────┘         └─────────────────┘         └─────────────────┘ │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 4. Machine Learning Pipeline

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          MACHINE LEARNING PIPELINE                             │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                              DATA FLOW                                      │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │              │    │              │    │              │    │              │  │
│  │   RAW DATA   │───►│    DATA      │───►│   FEATURE    │───►│   TRAINED    │  │
│  │              │    │ PREPROCESSING│    │ ENGINEERING  │    │    MODEL     │  │
│  │              │    │              │    │              │    │              │  │
│  └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘  │
│         │                     │                     │                    │      │
│         ▼                     ▼                     ▼                    ▼      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │• Recipe Data │    │• Text Clean  │    │• Ingredient  │    │• Decision Tree│ │
│  │• Ingredients │    │• Missing Val │    │  Vectorization│    │• Log Regression│ │
│  │• Instructions│    │• Outlier Rm  │    │• TF-IDF      │    │• Neural Net   │ │
│  │• Cuisine Type│    │• Normalization│    │• Feature Sel │    │• Validation   │ │
│  │• Cook Time   │    │• Validation  │    │• Scaling     │    │• Confidence   │ │
│  │• Image URLs  │    │• Type Check  │    │• Transform   │    │• Pickle Save  │ │
│  └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘  │
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                        RECOMMENDATION FLOW                                  │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │              │    │              │    │              │    │              │  │
│  │  CART INPUT  │───►│  VALIDATION  │───►│  MATCHING    │───►│   OUTPUT     │  │
│  │   (ITEMS)    │    │ & PROCESSING │    │   ENGINE     │    │ GENERATION   │  │
│  │              │    │              │    │              │    │              │  │
│  └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘  │
│         │                     │                     │                    │      │
│         ▼                     ▼                     ▼                    ▼      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │• Tomatoes    │    │• Name Clean  │    │• Ingredient  │    │• Recipe List │  │
│  │• Onions      │    │• Text Process│    │  Similarity  │    │• Match Score │  │
│  │• Rice        │    │• Required    │    │• Score Calc  │    │• Missing     │  │
│  │• Chicken     │    │  Fields      │    │• Recipe Rank │    │  Ingredients │  │
│  │• Spices      │    │• Sanitization│    │• Confidence  │    │• Cook Time   │  │
│  │• Oil         │    │• Format Check│    │• Missing Det │    │• Instructions│  │
│  │• Salt        │    │• Error Handle│    │• Product Link│    │• Image URLs  │  │
│  └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘  │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 5. Database Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            DATABASE ARCHITECTURE                               │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                          CORE DATA ENTITIES                                 │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │    ┌──────────────────┐              ┌──────────────────┐                   │ │
│  │    │     CUISINE      │              │INGREDIENT_PRODUCT│                   │ │
│  │    │                  │              │                  │                   │ │
│  │    │ • id (PK)        │              │ • id (PK)        │                   │ │
│  │    │ • TranslatedName │              │ • name           │                   │ │
│  │    │ • Ingredients    │              │ • price          │                   │ │
│  │    │ • Instructions   │              │ • image_path     │                   │ │
│  │    │ • TotalTime      │              │ • description    │                   │ │
│  │    │ • CuisineType    │              │ • stock_quantity │                   │ │
│  │    │ • URL            │              │ • is_active      │                   │ │
│  │    │ • CleanedIng     │              │ • created_at     │                   │ │
│  │    │ • image_url      │              │ • updated_at     │                   │ │
│  │    │ • IngCount       │              └──────────────────┘                   │ │
│  │    │ • howtomake      │                        │                            │ │
│  │    │ • created_at     │                        │ *                          │ │
│  │    │ • updated_at     │                        │                            │ │
│  │    └──────────────────┘                        │                            │ │
│  │                                                 │ contains                   │ │
│  │                                                 │                            │ │
│  │    ┌──────────────────┐   1      *              ▼                            │ │
│  │    │  CART_SESSIONS   │─────────────────► ┌──────────────────┐              │ │
│  │    │                  │                   │   CART_ITEMS     │              │ │
│  │    │ • id (PK)        │                   │                  │              │ │
│  │    │ • session_id(UK) │                   │ • id (PK)        │              │ │
│  │    │ • created_at     │                   │ • session_id(FK) │              │ │
│  │    │ • updated_at     │                   │ • product_id(FK) │              │ │
│  │    └──────────────────┘                   │ • quantity       │              │ │
│  │                                           │ • added_at       │              │ │
│  │                                           └──────────────────┘              │ │
│  │                                                     │                       │ │
│  │                                                     │ 1                     │ │
│  │                                                     │                       │ │
│  │                                             creates │                       │ │
│  │                                                     │                       │ │
│  │                                                     │ *                     │ │
│  │    ┌──────────────────┐   1      *                  ▼                       │ │
│  │    │     ORDERS       │─────────────────► ┌──────────────────┐              │ │
│  │    │                  │                   │   ORDER_ITEMS    │              │ │
│  │    │ • id (PK)        │                   │                  │              │ │
│  │    │ • order_number   │                   │ • id (PK)        │              │ │
│  │    │ • customer_name  │                   │ • order_id (FK)  │              │ │
│  │    │ • customer_email │                   │ • product_id(FK) │              │ │
│  │    │ • customer_phone │                   │ • quantity       │              │ │
│  │    │ • delivery_addr  │                   │ • unit_price     │              │ │
│  │    │ • payment_method │                   │ • total_price    │              │ │
│  │    │ • payment_status │                   └──────────────────┘              │ │
│  │    │ • order_status   │                                                     │ │
│  │    │ • total_amount   │                                                     │ │
│  │    │ • session_id     │                                                     │ │
│  │    │ • notes          │                                                     │ │
│  │    │ • created_at     │                                                     │ │
│  │    │ • updated_at     │                                                     │ │
│  │    └──────────────────┘                                                     │ │
│  │            │                                                                │ │
│  │            │ 1                                                              │ │
│  │            │                                                                │ │
│  │            │ has_payment                                                    │ │
│  │            │                                                                │ │
│  │            │ 1                                                              │ │
│  │            ▼                                                                │ │
│  │    ┌──────────────────┐                                                     │ │
│  │    │     PAYMENTS     │                                                     │ │
│  │    │                  │                                                     │ │
│  │    │ • id (PK)        │                                                     │ │
│  │    │ • order_id (FK)  │                                                     │ │
│  │    │ • payment_method │                                                     │ │
│  │    │ • payment_status │                                                     │ │
│  │    │ • amount         │                                                     │ │
│  │    │ • transaction_id │                                                     │ │
│  │    │ • card_last_four │                                                     │ │
│  │    │ • payment_date   │                                                     │ │
│  │    │ • created_at     │                                                     │ │
│  │    └──────────────────┘                                                     │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                        DATA RELATIONSHIPS                                   │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │  • CartSessions (1:N) CartItems      - Session can have multiple items     │ │
│  │  • IngredientProduct (1:N) CartItems - Product can be in multiple carts    │ │
│  │  • Orders (1:N) OrderItems           - Order contains multiple items       │ │
│  │  • IngredientProduct (1:N) OrderItems- Product can be in multiple orders   │ │
│  │  • Orders (1:1) Payments             - Each order has one payment record   │ │
│  │                                                                             │ │
│  │  Key Features:                                                              │ │
│  │  • Auto-increment primary keys for simplicity                              │ │
│  │  • Session-based cart management (no user authentication)                  │ │
│  │  • Comprehensive order and payment tracking                                │ │
│  │  • Recipe recommendation based on cart contents                            │ │
│  │  • Foreign key constraints for data integrity                              │ │
│  │  • Timestamps for audit trails                                             │ │
│  │  • Decimal precision for monetary values                                   │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 6. Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DATA FLOW DIAGRAM                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐                                     ┌─────────────────┐   │
│  │                 │          1. Browse Products         │                 │   │
│  │    CUSTOMER     │◄───────────────────────────────────►│   FLASK API     │   │
│  │   (React App)   │          Request (GET)              │   (Products)    │   │
│  │                 │◄───────────────────────────────────►│                 │   │
│  └─────────────────┘          2. Product List            └─────────────────┘   │
│           │                     Response                           │            │
│           │                                                        │            │
│           │  3. Add Items to Cart                                 │            │
│           │     (Session-based)                                   │            │
│           ▼                                                        ▼            │
│  ┌─────────────────┐                                     ┌─────────────────┐   │
│  │  SHOPPING CART  │          4. Cart Operations         │   CART SERVICE  │   │
│  │     VIEW        │────────────────────────────────────►│                 │   │
│  │                 │          (POST/PUT/DELETE)          │                 │   │
│  └─────────────────┘                                     └─────────────────┘   │
│                                                                   │            │
│                                                                   │            │
│                                          5. Get Recommendations  │            │
│                                                                   ▼            │
│                                                         ┌─────────────────┐   │
│                                                         │   RECOMMENDER   │   │
│                                                         │    ENGINE       │   │
│                                                         │                 │   │
│                                                         │ • Load Recipes  │   │
│                                                         │ • Match Ingred  │   │
│                                                         │ • Score Calc    │   │
│                                                         │ • Rank Results  │   │
│                                                         │ • Missing Items │   │
│                                                         └─────────────────┘   │
│                                                                   │            │
│                                          6. Recipe Suggestions   │            │
│                                                                   ▼            │
│  ┌─────────────────┐          7. Recipe Display         ┌─────────────────┐   │
│  │ RECOMMENDATION  │◄────────────────────────────────────│  RECIPE LOOKUP  │   │
│  │     VIEW        │         (JSON Response)             │    SERVICE      │   │
│  │                 │                                     │                 │   │
│  └─────────────────┘                                     │ • Recipe Match  │   │
│           │                                              │ • Instructions  │   │
│           │                                              │ • Cook Time     │   │
│           ▼                                              │ • Missing List  │   │
│  ┌─────────────────┐          8. Add Missing Items      │ • Product Links │   │
│  │                 │                                     └─────────────────┘   │
│  │ MISSING INGRED  │          9. Proceed to Checkout                           │
│  │   SUGGESTIONS   │                                                           │
│  │                 │          ┌─────────────────┐                             │
│  │ • Auto-Add      │─────────►│ CHECKOUT FORM   │                             │
│  │ • Price Display │          │                 │                             │
│  │ • Availability  │          │ • Customer Info │                             │
│  └─────────────────┘          │ • Payment Form  │                             │
│                               │ • Order Summary │                             │
│                               └─────────────────┘                             │
│                                        │                                       │
│                               10. Order Processing                            │
│                                        ▼                                       │
│                              ┌─────────────────┐                             │
│                              │ PAYMENT SERVICE │                             │
│                              │                 │                             │
│                              │ • Card Process  │                             │
│                              │ • COD Handle    │                             │
│                              │ • Transaction   │                             │
│                              │ • Receipt Gen   │                             │
│                              │ • Email Send    │                             │
│                              └─────────────────┘                             │
│                                        │                                       │
│                               11. Database Updates                            │
│                                        ▼                                       │
│                              ┌─────────────────┐                             │
│                              │  MYSQL DATABASE │                             │
│                              │                 │                             │
│                              │ • Products      │                             │
│                              │ • Cart Items    │                             │
│                              │ • Orders        │                             │
│                              │ • Payments      │                             │
│                              │ • Recipes       │                             │
│                              └─────────────────┘                             │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 7. Security Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                             SECURITY ARCHITECTURE                              │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                           FRONTEND SECURITY                                 │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐         │ │
│  │  │   SESSION       │    │  INPUT VALID    │    │  HTTPS/TLS      │         │ │
│  │  │   MANAGEMENT    │    │   ATION         │    │  ENCRYPTION     │         │ │
│  │  │                 │    │                 │    │                 │         │ │
│  │  │ • Session ID    │    │ • Form Valid    │    │ • Secure Trans  │         │ │
│  │  │ • Local Storage │    │ • XSS Prevent   │    │ • Certificate   │         │ │
│  │  │ • Cart Persist  │    │ • Sanitization  │    │ • Data Integrity│         │ │
│  │  │ • CSRF Tokens   │    │ • Type Checking │    │ • MITM Prevent  │         │ │
│  │  └─────────────────┘    └─────────────────┘    └─────────────────┘         │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                        │                                         │
│                                        ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                           BACKEND SECURITY                                  │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐         │ │
│  │  │   SESSION       │    │  AUTHORIZATION  │    │  DATA PROTECTION│         │ │
│  │  │  VALIDATION     │    │                 │    │                 │         │ │
│  │  │                 │    │                 │    │                 │         │ │
│  │  │ • Session Check │    │ • Admin Routes  │    │ • Input Sanitize│         │ │
│  │  │ • Cart Security │    │ • API Protection│    │ • SQL Injection │         │ │
│  │  │ • Timeout Handle│    │ • Role Based    │    │ • Data Validation│        │ │
│  │  │ • Session Expire│    │ • Permission    │    │ • Error Handling│         │ │
│  │  └─────────────────┘    └─────────────────┘    └─────────────────┘         │ │
│  │                                                                             │ │
│  │  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐         │ │
│  │  │ PAYMENT SECURITY│    │ CORS PROTECTION │    │  RATE LIMITING  │         │ │
│  │  │                 │    │                 │    │                 │         │ │
│  │  │ • Card Validate │    │ • Origin Check  │    │ • Request Limit │         │ │
│  │  │ • PCI Compliance│    │ • Method Allow  │    │ • IP Tracking   │         │ │
│  │  │ • Encryption    │    │ • Header Valid  │    │ • Abuse Prevent │         │ │
│  │  │ • Secure Storage│    │ • Secure Headers│    │ • API Throttle  │         │ │
│  │  └─────────────────┘    └─────────────────┘    └─────────────────┘         │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                        │                                         │
│                                        ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                          DATABASE SECURITY                                  │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐         │ │
│  │  │  ACCESS CONTROL │    │  DATA INTEGRITY │    │  AUDIT LOGGING  │         │ │
│  │  │                 │    │                 │    │                 │         │ │
│  │  │ • Connection    │    │ • Foreign Keys  │    │ • Access Logs   │         │ │
│  │  │   Security      │    │ • Constraints   │    │ • Change Track  │         │ │
│  │  │ • Query Limits  │    │ • Validation    │    │ • Error Logging │         │ │
│  │  │ • Privilege Mgmt│    │ • Backup Policy │    │ • Transaction   │         │ │
│  │  └─────────────────┘    └─────────────────┘    └─────────────────┘         │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 8. Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            DEPLOYMENT ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                           DEVELOPMENT ENVIRONMENT                           │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │    ┌─────────────────┐              ┌─────────────────┐                     │ │
│  │    │                 │   Proxy      │                 │                     │ │
│  │    │ React Dev Server│◄────────────►│ Flask Dev Server│                     │ │
│  │    │  (Port 3000)    │   API Calls  │  (Port 5000)    │                     │ │
│  │    │                 │              │                 │                     │ │
│  │    │ • Hot Reload    │              │ • Debug Mode    │                     │ │
│  │    │ • Dev Tools     │              │ • Auto Restart  │                     │ │
│  │    │ • Source Maps   │              │ • Error Traces  │                     │ │
│  │    │ • Fast Refresh  │              │ • SQL Logging   │                     │ │
│  │    └─────────────────┘              └─────────────────┘                     │ │
│  │             │                                │                              │ │
│  │             ▼                                ▼                              │ │
│  │    ┌─────────────────┐              ┌─────────────────┐                     │ │
│  │    │  Node Modules   │              │  Python Env     │                     │ │
│  │    │  React Libs     │              │  Flask/ML Libs  │                     │ │
│  │    │                 │              │                 │                     │ │
│  │    │ • React 18      │              │ • Flask 2.x     │                     │ │
│  │    │ • TypeScript    │              │ • SQLAlchemy    │                     │ │
│  │    │ • Axios         │              │ • Pandas        │                     │ │
│  │    │ • React Router  │              │ • Scikit-learn  │                     │ │
│  │    │ • Tailwind CSS  │              │ • ReportLab     │                     │ │
│  │    │ • React Hot     │              │ • MySQL Conn    │                     │ │
│  │    │   Toast         │              │ • EmailJS       │                     │ │
│  │    └─────────────────┘              └─────────────────┘                     │ │
│  │                                               │                             │ │
│  │                                               ▼                             │ │
│  │                                     ┌─────────────────┐                     │ │
│  │                                     │  MySQL Database │                     │ │
│  │                                     │   (Local Dev)   │                     │ │
│  │                                     └─────────────────┘                     │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                           PRODUCTION ENVIRONMENT                            │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │ ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐           │ │
│  │ │                 │    │                 │    │                 │           │ │
│  │ │  LOAD BALANCER  │───►│   WEB SERVER    │───►│  APP SERVER     │           │ │
│  │ │    (Nginx)      │    │    (Nginx)      │    │  (Gunicorn)     │           │ │
│  │ │                 │    │                 │    │                 │           │ │
│  │ │ • SSL Terminate │    │ • Static Files  │    │ • Flask App     │           │ │
│  │ │ • Request Route │    │ • Gzip Compress │    │ • Multiple      │           │ │
│  │ │ • Health Check  │    │ • React Build   │    │   Workers       │           │ │
│  │ │ • Rate Limiting │    │ • API Proxy     │    │ • Process Mgmt  │           │ │
│  │ │ • SSL Certs     │    │ • Cache Control │    │ • ML Models     │           │ │
│  │ └─────────────────┘    └─────────────────┘    └─────────────────┘           │ │
│  │          │                       │                       │                  │ │
│  │          ▼                       ▼                       ▼                  │ │
│  │ ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐           │ │
│  │ │   CDN/STATIC    │    │  REACT BUILD    │    │   ML MODELS     │           │ │
│  │ │    ASSETS       │    │   (Production)  │    │   (In Memory)   │           │ │
│  │ │                 │    │                 │    │                 │           │ │
│  │ │ • Product Images│    │ • Minified JS   │    │ • Pickle Files  │           │ │
│  │ │ • Recipe Images │    │ • CSS Bundle    │    │ • Vectorizers   │           │ │
│  │ │ • CSS/JS Cache  │    │ • Asset Hash    │    │ • Encoders      │           │ │
│  │ │ • Global Distrib│    │ • Service Worker│    │ • Model Cache   │           │ │
│  │ │ • Fast Delivery │    │ • PWA Support   │    │ • Preprocessing │           │ │
│  │ └─────────────────┘    └─────────────────┘    └─────────────────┘           │ │
│  │                                                         │                  │ │
│  │                                                         ▼                  │ │
│  │                                               ┌─────────────────┐           │ │
│  │                                               │  MYSQL DATABASE │           │ │
│  │                                               │   (Production)  │           │ │
│  │                                               │                 │           │ │
│  │                                               │ • Product Data  │           │ │
│  │                                               │ • Recipe Data   │           │ │
│  │                                               │ • Cart Data     │           │ │
│  │                                               │ • Order Data    │           │ │
│  │                                               │ • Payment Data  │           │ │
│  │                                               │ • Session Data  │           │ │
│  │                                               │ • Search Indices│           │ │
│  │                                               │ • Audit Logs    │           │ │
│  │                                               └─────────────────┘           │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 9. Sequence Diagrams

### 9.1 Shopping Cart and Product Browsing Sequence

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Customer  │    │   React     │    │   Flask     │    │   Database  │
│             │    │   Frontend  │    │   Backend   │    │             │
└──────┬──────┘    └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
       │                  │                  │                  │
       │  1. Browse        │                  │                  │
       │     Products      │                  │                  │
       ├─────────────────►│                  │                  │
       │                  │                  │                  │
       │                  │  2. GET          │                  │
       │                  │     /api/products│                  │
       │                  ├─────────────────►│                  │
       │                  │                  │                  │
       │                  │                  │  3. Query        │
       │                  │                  │     Products     │
       │                  │                  ├─────────────────►│
       │                  │                  │                  │
       │                  │                  │  4. Product List │
       │                  │                  │◄─────────────────┤
       │                  │                  │                  │
       │                  │  5. JSON         │                  │
       │                  │     Response     │                  │
       │                  │◄─────────────────┤                  │
       │                  │                  │                  │
       │  6. Display      │                  │                  │
       │     Products     │                  │                  │
       │◄─────────────────┤                  │                  │
       │                  │                  │                  │
       │  7. Add to Cart  │                  │                  │
       ├─────────────────►│                  │                  │
       │                  │                  │                  │
       │                  │  8. POST         │                  │
       │                  │     /api/cart/add│                  │
       │                  ├─────────────────►│                  │
       │                  │  {session_id,    │                  │
       │                  │   product_id,    │                  │
       │                  │   quantity}      │                  │
       │                  │                  │                  │
       │                  │                  │  9. Create       │
       │                  │                  │     Cart Item    │
       │                  │                  ├─────────────────►│
       │                  │                  │                  │
       │                  │                  │ 10. Success      │
       │                  │                  │◄─────────────────┤
       │                  │                  │                  │
       │                  │ 11. Cart         │                  │
       │                  │     Updated      │                  │
       │                  │◄─────────────────┤                  │
       │                  │                  │                  │
       │ 12. Show         │                  │                  │
       │     Success      │                  │                  │
       │◄─────────────────┤                  │                  │
       │                  │                  │                  │
```

### 9.2 Recipe Recommendation Generation Sequence

```
┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│  Customer   │  │ ShoppingCart│  │   Flask     │  │Recommender  │  │  Database   │
│             │  │   Component │  │   API       │  │   Engine    │  │             │
└──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘
       │                │                │                │                │
       │ 1. Get Recipe  │                │                │                │
       │    Recommend   │                │                │                │
       ├───────────────►│                │                │                │
       │                │                │                │                │
       │                │ 2. Validate    │                │                │
       │                │    Cart Items  │                │                │
       │                │                │                │                │
       │                │ 3. POST        │                │                │
       │                │   /api/        │                │                │
       │                │   recommend    │                │                │
       │                ├───────────────►│                │                │
       │                │ + Session ID   │                │                │
       │                │                │                │                │
       │                │                │ 4. Get Cart    │                │
       │                │                │    Items       │                │
       │                │                ├───────────────────────────────►│
       │                │                │                │                │
       │                │                │ 5. Cart Items  │                │
       │                │                │    with Names  │                │
       │                │                │◄───────────────────────────────┤
       │                │                │                │                │
       │                │                │ 6. Load ML     │                │
       │                │                │    Model       │                │
       │                │                ├───────────────►│                │
       │                │                │                │                │
       │                │                │                │ 7. Load Recipes│
       │                │                │                │    from DB     │
       │                │                │                ├───────────────►│
       │                │                │                │                │
       │                │                │                │ 8. Recipe Data │
       │                │                │                │◄───────────────┤
       │                │                │                │                │
       │                │                │                │ 9. Process     │
       │                │                │                │    Ingredients │
       │                │                │                │                │
       │                │                │                │10. Calculate   │
       │                │                │                │    Match Score │
       │                │                │                │                │
       │                │                │                │11. Rank        │
       │                │                │                │    Recipes     │
       │                │                │                │                │
       │                │                │                │12. Find Missing│
       │                │                │                │    Ingredients │
       │                │                │                │                │
       │                │                │13. Recipe List │                │
       │                │                │    + Missing   │                │
       │                │                │◄───────────────┤                │
       │                │                │                │                │
       │                │14. Complete    │                │                │
       │                │    Response    │                │                │
       │                │◄───────────────┤                │                │
       │                │                │                │                │
       │15. Display     │                │                │                │
       │    Recipes     │                │                │                │
       │◄───────────────┤                │                │                │
       │                │                │                │                │
       │16. Add Missing │                │                │                │
       │    Ingredients │                │                │                │
       ├───────────────►│                │                │                │
       │                │                │                │                │
```

### 9.3 Checkout and Payment Processing Sequence

```
┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│  Customer   │ │ CheckoutForm│ │   Flask     │ │  Payment    │ │  Database   │
│             │ │  Component  │ │   API       │ │  Service    │ │             │
└──────┬──────┘ └──────┬──────┘ └──────┬──────┘ └──────┬──────┘ └──────┬──────┘
       │               │               │               │               │
       │ 1. Proceed to │               │               │               │
       │    Checkout   │               │               │               │
       ├──────────────►│               │               │               │
       │               │               │               │               │
       │ 2. Fill       │               │               │               │
       │    Customer   │               │               │               │
       │    Details    │               │               │               │
       ├──────────────►│               │               │               │
       │               │               │               │               │
       │ 3. Select     │               │               │               │
       │    Payment    │               │               │               │
       │    Method     │               │               │               │
       ├──────────────►│               │               │               │
       │               │               │               │               │
       │ 4. Submit     │               │               │               │
       │    Order      │               │               │               │
       ├──────────────►│               │               │               │
       │               │               │               │               │
       │               │ 5. Validate   │               │               │
       │               │    Form Data  │               │               │
       │               │               │               │               │
       │               │ 6. POST       │               │               │
       │               │   /api/       │               │               │
       │               │   checkout    │               │               │
       │               ├──────────────►│               │               │
       │               │               │               │               │
       │               │               │ 7. Validate   │               │
       │               │               │    Order Data │               │
       │               │               │               │               │
       │               │               │ 8. Create     │               │
       │               │               │    Order      │               │
       │               │               ├──────────────────────────────►│
       │               │               │               │               │
       │               │               │ 9. Order ID   │               │
       │               │               │◄──────────────────────────────┤
       │               │               │               │               │
       │               │               │10. Process    │               │
       │               │               │    Payment    │               │
       │               │               ├──────────────►│               │
       │               │               │               │               │
       │               │               │               │11. Validate   │
       │               │               │               │    Payment    │
       │               │               │               │               │
       │               │               │               │12. Create     │
       │               │               │               │    Transaction│
       │               │               │               ├──────────────►│
       │               │               │               │               │
       │               │               │               │13. Payment    │
       │               │               │               │    Success    │
       │               │               │               │◄──────────────┤
       │               │               │               │               │
       │               │               │14. Payment    │               │
       │               │               │    Confirmed  │               │
       │               │               │◄──────────────┤               │
       │               │               │               │               │
       │               │               │15. Clear Cart │               │
       │               │               ├──────────────────────────────►│
       │               │               │               │               │
       │               │               │16. Generate   │               │
       │               │               │    Receipt    │               │
       │               │               │               │               │
       │               │17. Order      │               │               │
       │               │    Success    │               │               │
       │               │◄──────────────┤               │               │
       │               │               │               │               │
       │18. Show       │               │               │               │
       │    Success    │               │               │               │
       │    + Receipt  │               │               │               │
       │◄──────────────┤               │               │               │
       │               │               │               │               │
```

### 9.4 Admin Product and Recipe Management Sequence

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│    Admin    │    │   Admin     │    │   Flask     │    │  Database   │
│             │    │   Panel     │    │   API       │    │             │
└──────┬──────┘    └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
       │                  │                  │                  │
       │ 1. Access        │                  │                  │
       │    Admin Panel   │                  │                  │
       ├─────────────────►│                  │                  │
       │                  │                  │                  │
       │ 2. Add New       │                  │                  │
       │    Product       │                  │                  │
       ├─────────────────►│                  │                  │
       │                  │                  │                  │
       │                  │ 3. POST          │                  │
       │                  │   /api/admin/    │                  │
       │                  │   products       │                  │
       │                  ├─────────────────►│                  │
       │                  │                  │                  │
       │                  │                  │ 4. Validate      │
       │                  │                  │    Product Data  │
       │                  │                  │                  │
       │                  │                  │ 5. Create        │
       │                  │                  │    Product       │
       │                  │                  ├─────────────────►│
       │                  │                  │                  │
       │                  │                  │ 6. Success       │
       │                  │                  │◄─────────────────┤
       │                  │                  │                  │
       │                  │ 7. Product       │                  │
       │                  │    Added         │                  │
       │                  │◄─────────────────┤                  │
       │                  │                  │                  │
       │ 8. Import CSV    │                  │                  │
       │    Data          │                  │                  │
       ├─────────────────►│                  │                  │
       │                  │                  │                  │
       │                  │ 9. POST          │                  │
       │                  │   /api/load-csv  │                  │
       │                  ├─────────────────►│                  │
       │                  │                  │                  │
       │                  │                  │10. Read CSV File │
       │                  │                  │                  │
       │                  │                  │11. Parse Data    │
       │                  │                  │                  │
       │                  │                  │12. Clear Existing│
       │                  │                  │    Recipes       │
       │                  │                  ├─────────────────►│
       │                  │                  │                  │
       │                  │                  │13. Insert New    │
       │                  │                  │    Recipe Data   │
       │                  │                  ├─────────────────►│
       │                  │                  │                  │
       │                  │                  │14. Update        │
       │                  │                  │    Recommender   │
       │                  │                  │                  │
       │                  │                  │15. Success       │
       │                  │                  │◄─────────────────┤
       │                  │                  │                  │
       │                  │16. Data Loaded   │                  │
       │                  │    Successfully  │                  │
       │                  │◄─────────────────┤                  │
       │                  │                  │                  │
       │17. Confirm       │                  │                  │
       │    Data Import   │                  │                  │
       │◄─────────────────┤                  │                  │
       │                  │                  │                  │
```

## 10. Implementation Guidelines

### Recommended Tools:
1. **Draw.io (Diagrams.net)** - Free, web-based
2. **Lucidchart** - Professional diagramming
3. **Microsoft Visio** - Enterprise standard
4. **Miro** - Collaborative diagramming
5. **PlantUML** - Code-based diagrams

### Diagram Elements to Include:
1. **System Components**: Clearly labeled boxes/rectangles
2. **Data Flow**: Arrows showing direction and type
3. **Technology Labels**: React, Flask, MySQL, ML models
4. **Security Boundaries**: Dashed lines or special colors
5. **External Services**: Different styling for external APIs
6. **Database Symbols**: Cylinder shapes for data storage
7. **User Icons**: Human figures for user interactions
8. **Network Boundaries**: Cloud shapes or network symbols

### Color Coding Suggestions:
- **Frontend**: Blue tones (#3B82F6)
- **Backend**: Green tones (#10B981)
- **Database**: Orange tones (#F59E0B)
- **ML Models**: Purple tones (#8B5CF6)
- **Security**: Red tones (#EF4444)
- **Data Flow**: Gray arrows (#6B7280)

### Export Formats:
- **PNG**: High resolution for documents
- **SVG**: Scalable vector graphics
- **PDF**: Professional reports
- **JSON**: Editable format for future updates

## 11. System Architecture Summary

This comprehensive architecture documentation for the Recipe Recommendation System provides:

1. **Overall System Architecture**: Three-tier architecture with clear separation of concerns
2. **Frontend Architecture**: React-based presentation layer with TypeScript and Tailwind CSS
3. **Backend Architecture**: Flask-based API layer with ML integration and business logic
4. **ML Pipeline**: Complete machine learning workflow for recipe recommendations
5. **Database Architecture**: MySQL-based data tier with comprehensive entity relationships
6. **Data Flow**: Clear data movement patterns throughout the system
7. **Security Architecture**: Multi-layered security approach across all tiers
8. **Deployment Architecture**: Development and production environment configurations
9. **Sequence Diagrams**: Key system interaction flows and processes

The system integrates modern web technologies with machine learning to provide a complete e-commerce solution for ingredient shopping with intelligent recipe recommendations, supporting cart management, payment processing, and comprehensive order management with PDF receipt generation.

## 12. Entity-Relationship (ER) Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          ENTITY-RELATIONSHIP DIAGRAM                           │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                              ENTITIES                                       │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │    ┌──────────────────┐         ┌──────────────────┐                        │ │
│  │    │     CUISINE      │         │INGREDIENT_PRODUCT│                        │ │
│  │    ├──────────────────┤         ├──────────────────┤                        │ │
│  │    │ id (PK)          │         │ id (PK)          │                        │ │
│  │    │ TranslatedName   │         │ name (UK)        │                        │ │
│  │    │ Ingredients      │         │ price            │                        │ │
│  │    │ Instructions     │         │ image_path       │                        │ │
│  │    │ TotalTimeInMins  │         │ description      │                        │ │
│  │    │ Cuisine          │         │ stock_quantity   │                        │ │
│  │    │ URL              │         │ is_active        │                        │ │
│  │    │ CleanedIng       │         │ created_at       │                        │ │
│  │    │ image_url        │         │ updated_at       │                        │ │
│  │    │ Ingredient_count │         └──────────────────┘                        │ │
│  │    │ howtomakecuisine │                   │                                 │ │
│  │    │ created_at       │                   │ *                               │ │
│  │    │ updated_at       │                   │                                 │ │
│  │    └──────────────────┘                   │ in_cart                         │ │
│  │                                           │                                 │ │
│  │                                           │ 1                               │ │
│  │                                           ▼                                 │ │
│  │    ┌──────────────────┐         ┌──────────────────┐                        │ │
│  │    │  CART_SESSIONS   │         │   CART_ITEMS     │                        │ │
│  │    ├──────────────────┤   1   * ├──────────────────┤                        │ │
│  │    │ id (PK)          │────────►│ id (PK)          │                        │ │
│  │    │ session_id (UK)  │         │ session_id (FK)  │                        │ │
│  │    │ created_at       │         │ product_id (FK)  │                        │ │
│  │    │ updated_at       │         │ quantity         │                        │ │
│  │    └──────────────────┘         │ added_at         │                        │ │
│  │                                  └──────────────────┘                        │ │
│  │                                           │                                 │ │
│  │                                           │ creates                         │ │
│  │                                           │                                 │ │
│  │                                           │ 1                               │ │
│  │                                           ▼                                 │ │
│  │    ┌──────────────────┐         ┌──────────────────┐                        │ │
│  │    │     ORDERS       │         │   ORDER_ITEMS    │                        │ │
│  │    ├──────────────────┤   1   * ├──────────────────┤                        │ │
│  │    │ id (PK)          │────────►│ id (PK)          │                        │ │
│  │    │ order_number(UK) │         │ order_id (FK)    │                        │ │
│  │    │ customer_name    │         │ product_id (FK)  │                        │ │
│  │    │ customer_email   │         │ quantity         │                        │ │
│  │    │ customer_phone   │         │ unit_price       │                        │ │
│  │    │ delivery_address │         │ total_price      │                        │ │
│  │    │ payment_method   │         └──────────────────┘                        │ │
│  │    │ payment_status   │                                                     │ │
│  │    │ order_status     │                                                     │ │
│  │    │ total_amount     │                                                     │ │
│  │    │ session_id       │                                                     │ │
│  │    │ notes            │                                                     │ │
│  │    │ created_at       │                                                     │ │
│  │    │ updated_at       │                                                     │ │
│  │    └──────────────────┘                                                     │ │
│  │            │                                                                │ │
│  │            │ 1                                                              │ │
│  │            │                                                                │ │
│  │            │ has_payment                                                    │ │
│  │            │                                                                │ │
│  │            │ 1                                                              │ │
│  │            ▼                                                                │ │
│  │    ┌──────────────────┐                                                     │ │
│  │    │     PAYMENTS     │                                                     │ │
│  │    ├──────────────────┤                                                     │ │
│  │    │ id (PK)          │                                                     │ │
│  │    │ order_id (FK)    │                                                     │ │
│  │    │ payment_method   │                                                     │ │
│  │    │ payment_status   │                                                     │ │
│  │    │ amount           │                                                     │ │
│  │    │ transaction_id   │                                                     │ │
│  │    │ card_last_four   │                                                     │ │
│  │    │ payment_date     │                                                     │ │
│  │    │ created_at       │                                                     │ │
│  │    └──────────────────┘                                                     │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                            RELATIONSHIPS                                    │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │  • CART_SESSIONS (1:N) CART_ITEMS                                          │ │
│  │    - One session can have multiple cart items                              │ │
│  │    - Session-based shopping without user authentication                    │ │
│  │                                                                             │ │
│  │  • INGREDIENT_PRODUCT (1:N) CART_ITEMS                                     │ │
│  │    - One product can be in multiple shopping carts                         │ │
│  │    - Products available for purchase                                       │ │
│  │                                                                             │ │
│  │  • ORDERS (1:N) ORDER_ITEMS                                                │ │
│  │    - One order contains multiple items                                     │ │
│  │    - Complete order management with customer details                       │ │
│  │                                                                             │ │
│  │  • INGREDIENT_PRODUCT (1:N) ORDER_ITEMS                                    │ │
│  │    - One product can be ordered multiple times                             │ │
│  │    - Links products to specific orders with quantities                     │ │
│  │                                                                             │ │
│  │  • ORDERS (1:1) PAYMENTS                                                   │ │
│  │    - Each order has exactly one payment record                             │ │
│  │    - Supports card payment and cash on delivery                            │ │
│  │                                                                             │ │
│  │  Key Features:                                                              │ │
│  │  • Auto-increment primary keys for performance                             │ │
│  │  • Session-based cart system for guest shopping                            │ │
│  │  • Comprehensive order tracking and payment processing                     │ │
│  │  • Recipe recommendation engine integration                                │ │
│  │  • Foreign key constraints for referential integrity                       │ │
│  │  • Timestamps for complete audit trail                                     │ │
│  │  • Decimal precision for accurate financial calculations                   │ │
│  │  • PDF receipt generation capability                                       │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 13. Class Diagrams

### 13.1 Frontend React Components Class Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           REACT COMPONENT CLASSES                              │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────┐
│         App                 │
├─────────────────────────────┤
│ + routes: Route[]           │
│ + cartProvider: CartProvider│
│ - currentRoute: string      │
├─────────────────────────────┤
│ + render(): JSX.Element     │
│ + setupRoutes(): void       │
│ + handleRouteChange(): void │
└─────────────────────────────┘
               │
               │ provides context
               ▼
┌─────────────────────────────┐         ┌─────────────────────────────┐
│      CartContext            │◄────────│      CartProvider           │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + cartItems: CartItem[]     │         │ - sessionId: string         │
│ + totalAmount: decimal      │         │ - loading: boolean          │
│ + totalItems: number        │         │ - cartItems: CartItem[]     │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + addToCart(): Promise<void>│         │ + addToCart(): Promise<void>│
│ + removeFromCart(): void    │         │ + loadCart(): Promise<void> │
│ + updateQuantity(): void    │         │ - setCartItems(): void      │
│ + getRecommendations(): List│         │ + getRecommendations(): List│
└─────────────────────────────┘         └─────────────────────────────┘
               │
               │ consumes context
               ▼
┌─────────────────────────────┐         ┌─────────────────────────────┐
│     ProductListing          │         │        ProductCard          │
├─────────────────────────────┤         ├─────────────────────────────┤
│ - products: Product[]       │         │ - product: Product          │
│ - loading: boolean          │         │ - loading: boolean          │
│ - searchTerm: string        │         │ + onAddToCart: function     │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + loadProducts(): void      │         │ + handleAddToCart(): void   │
│ + handleSearch(): void      │         │ + render(): JSX.Element     │
│ + filterProducts(): Product[]│         │ - formatPrice(): string     │
│ + render(): JSX.Element     │         │ - checkAvailability(): bool │
└─────────────────────────────┘         └─────────────────────────────┘

┌─────────────────────────────┐         ┌─────────────────────────────┐
│       ShoppingCart          │         │    RecommendationModal      │
├─────────────────────────────┤         ├─────────────────────────────┤
│ - cartItems: CartItem[]     │         │ - isOpen: boolean           │
│ - totalAmount: decimal      │         │ - recommendations: Recipe[] │
│ - isLoading: boolean        │         │ + onClose: function         │
├─────────────────────────────┤         │ + onAddMissingIngredient:   │
│ + updateQuantity(): void    │         │   function                  │
│ + removeItem(): void        │         ├─────────────────────────────┤
│ + clearCart(): void         │         │ + handleAddMissing(): void  │
│ + getRecommendations(): void│         │ + render(): JSX.Element     │
│ + render(): JSX.Element     │         │ - formatMatchScore(): string│
└─────────────────────────────┘         │ - displayRecipeCard(): JSX  │
               │                        └─────────────────────────────┘
               │ opens                                │
               ▼                                    │ used by
┌─────────────────────────────┐                   ▼
│       CheckoutForm          │         ┌─────────────────────────────┐
├─────────────────────────────┤         │        AdminPanel           │
│ - customerData: Customer    │         ├─────────────────────────────┤
│ - paymentData: Payment      │         │ - products: Product[]       │
│ - loading: boolean          │         │ - cuisines: Cuisine[]       │
│ - validationErrors: Error[] │         │ - loading: boolean          │
├─────────────────────────────┤         │ - activeTab: string         │
│ + handleSubmit(): void      │         ├─────────────────────────────┤
│ + validateForm(): boolean   │         │ + addProduct(): Promise<void>│
│ + processPayment(): Promise │         │ + addCuisine(): Promise<void>│
│ - formatCustomerData(): Dict│         │ + loadCSVData(): Promise<void>│
│ + render(): JSX.Element     │         │ - validateData(): boolean   │
└─────────────────────────────┘         │ + render(): JSX.Element     │
                                        └─────────────────────────────┘
```

### 13.2 Frontend Service Layer Class Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            SERVICE LAYER CLASSES                               │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────┐         ┌─────────────────────────────┐
│       EmailService          │         │       PDFService            │
├─────────────────────────────┤         ├─────────────────────────────┤
│ - serviceID: string         │         │ - jsPDF: jsPDF              │
│ - templateID: string        │         │ - html2canvas: Html2Canvas  │
│ - publicKey: string         │         ├─────────────────────────────┤
├─────────────────────────────┤         │ + generateReceiptPDF():     │
│ + sendOrderConfirmation():  │         │   Promise<void>             │
│   Promise<boolean>          │         │ + downloadReceipt(): void   │
│ + formatEmailTemplate():    │         │ - formatReceiptData():      │
│   string                    │         │   FormattedData             │
│ - validateEmailData():      │         │ - addReceiptHeader(): void  │
│   boolean                   │         │ - addOrderDetails(): void   │
└─────────────────────────────┘         └─────────────────────────────┘
               │                                      │
               │ uses EmailJS                         │ implements
               ▼                                      ▼
┌─────────────────────────────┐         ┌─────────────────────────────┐
│        EmailJS              │         │      DocumentGenerator      │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + serviceId: string         │         │ <<interface>>               │
│ + templateId: string        │         │ + generateDocument(): void  │
│ + publicKey: string         │         │ + exportDocument(): void    │
├─────────────────────────────┤         │ + formatData(): Data        │
│ + send(): Promise<Response> │         └─────────────────────────────┘
│ + init(): void              │
└─────────────────────────────┘

┌─────────────────────────────┐
│         ApiService          │
├─────────────────────────────┤
│ - BASE_URL: string          │
│ - httpClient: AxiosInstance │
│ - defaultHeaders: Headers   │
├─────────────────────────────┤
│ + getProducts(): Promise<   │
│   Product[]>                │
│ + addToCart(): Promise<Dict>│
│ + getCart(): Promise<Cart>  │
│ + getRecommendations():     │
│   Promise<Recipe[]>         │
│ + checkout(): Promise<Order>│
│ + adminAddProduct():        │
│   Promise<Dict>             │
│ + adminAddCuisine():        │
│   Promise<Dict>             │
│ - handleError(): Error      │
│ - setAuthHeaders(): void    │
└─────────────────────────────┘
```

### 13.3 Backend Flask Application Class Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          FLASK BACKEND CLASSES                                 │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────┐
│         FlaskApp            │
├─────────────────────────────┤
│ + app: Flask                │
│ + config: Config            │
│ - db: SQLAlchemy            │
│ - cors: CORS                │
├─────────────────────────────┤
│ + create_app(): Flask       │
│ + register_routes(): void   │
│ + configure_cors(): void    │
│ - setup_database(): void    │
│ + run(): void               │
└─────────────────────────────┘
               │
               │ contains
               ▼
┌─────────────────────────────┐         ┌─────────────────────────────┐
│    ProductController        │         │   RecommendationController  │
├─────────────────────────────┤         ├─────────────────────────────┤
│ - productService: Service   │         │ - mlService: MLService      │
│ - validator: Validator      │         │ - recommender: Recommender  │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + get_products(): Response  │         │ + get_recommendations():    │
│ + add_product(): Response   │         │   Response                  │
│ + update_product(): Response│         │ + get_missing_ingredients():│
│ + delete_product(): Response│         │   Response                  │
│ - validate_product(): bool  │         │ - process_cart_data(): Dict │
│ + search_products(): Response│         │ - format_results(): List   │
└─────────────────────────────┘         └─────────────────────────────┘
               │                                      │
               │ uses                                 │ uses
               ▼                                      ▼
┌─────────────────────────────┐         ┌─────────────────────────────┐
│     ProductService          │         │        MLService            │
├─────────────────────────────┤         ├─────────────────────────────┤
│ - repository: Repository    │         │ - model: MLModel            │
│ - validator: Validator      │         │ - preprocessor: Processor   │
│ - cache: Cache              │         │ - recommender: Recommender  │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + create_product(): Product │         │ + load_model(): MLModel     │
│ + get_all(): List<Product>  │         │ + predict_recipes(): List   │
│ + get_by_id(): Product      │         │ + calculate_scores(): Dict  │
│ + update(): Product         │         │ - preprocess_data(): Data   │
│ + delete(): boolean         │         │ + get_recommendations(): List│
│ + search(): List<Product>   │         └─────────────────────────────┘
└─────────────────────────────┘
               │
               │ uses
               ▼
┌─────────────────────────────┐         ┌─────────────────────────────┐
│      CartController         │         │      OrderController        │
├─────────────────────────────┤         ├─────────────────────────────┤
│ - cartService: CartService  │         │ - orderService: OrderService│
│ - sessionManager: Manager   │         │ - paymentService: Payment   │
├─────────────────────────────┤         │ - emailService: EmailService│
│ + add_to_cart(): Response   │         ├─────────────────────────────┤
│ + get_cart(): Response      │         │ + create_order(): Response  │
│ + update_quantity(): Response│         │ + get_order(): Response     │
│ + remove_item(): Response   │         │ + process_payment(): Response│
│ + clear_cart(): Response    │         │ + generate_receipt(): Response│
│ - validate_session(): bool  │         │ + send_confirmation(): void │
└─────────────────────────────┘         │ - validate_order(): boolean │
               │                        └─────────────────────────────┘
               │ manages                               │
               ▼                                      │ uses
┌─────────────────────────────┐                     ▼
│       CartService           │         ┌─────────────────────────────┐
├─────────────────────────────┤         │      PaymentService         │
│ - repository: CartRepository│         ├─────────────────────────────┤
│ - sessionManager: Manager   │         │ - gateway: PaymentGateway   │
│ - productService: Service   │         │ - validator: Validator      │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + addItem(): CartItem       │         │ + processCardPayment():     │
│ + getItems(): List<CartItem>│         │   PaymentResult             │
│ + updateQuantity(): void    │         │ + processCODPayment():      │
│ + removeItem(): boolean     │         │   PaymentResult             │
│ + clearCart(): void         │         │ + validatePayment(): boolean│
│ + calculateTotal(): decimal │         │ - generateTransactionId():  │
│ - validateItem(): boolean   │         │   string                    │
└─────────────────────────────┘         └─────────────────────────────┘
```

### 13.4 Machine Learning Model Classes

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         MACHINE LEARNING CLASSES                               │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────┐
│    SafeMLRecommender        │
├─────────────────────────────┤
│ - df: DataFrame             │
│ - vectorizer: CountVectorizer│
│ - scaler: StandardScaler    │
│ - cuisine_encoder: LabelEncoder│
│ - models: Dict<string, Model>│
│ - model_scores: Dict<string,│
│   float>                    │
│ - X: ndarray                │
│ - y: ndarray                │
├─────────────────────────────┤
│ + __init__(): void          │
│ + prepare_features(): void  │
│ + create_quality_target():  │
│   ndarray                   │
│ + train_all_models(): string│
│ + get_best_model(): Model   │
│ + save_models(): void       │
│ - _train_decision_tree():   │
│   DecisionTreeClassifier    │
│ - _train_logistic_regression()│
│   LogisticRegression        │
│ - _train_neural_network():  │
│   MLPClassifier             │
└─────────────────────────────┘
               │
               │ extends
               ▼
┌─────────────────────────────┐
│  EnhancedMLRecommender      │
├─────────────────────────────┤
│ - ml_recommender:           │
│   SafeMLRecommender         │
│ - best_model: Model         │
│ - best_model_name: string   │
│ - df: DataFrame             │
├─────────────────────────────┤
│ + __init__(): void          │
│ + ml_recommend_recipes():   │
│   List<Dict>                │
│ + calculate_ingredient_match()│
│   float                     │
│ + display_ml_recommendations()│
│   void                      │
│ - _generate_hybrid_score(): │
│   float                     │
└─────────────────────────────┘
               │
               │ integrates with
               ▼
┌─────────────────────────────┐
│ DatabaseRecipeRecommender   │
├─────────────────────────────┤
│ - processed_ingredients:    │
│   List<List<string>>        │
│ - recipes: List<Cuisine>    │
│ - db: SQLAlchemy            │
├─────────────────────────────┤
│ + __init__(): void          │
│ + recommend_recipes():      │
│   List<Dict>                │
│ + get_missing_ingredients():│
│   List<string>              │
│ + refresh_recipes(): void   │
│ - _clean_ingredient():      │
│   string                    │
│ - _load_and_preprocess_recipes()│
│   void                      │
│ - _calculate_ingredient_match_score()│
│   Tuple<float, int, int>    │
└─────────────────────────────┘

┌─────────────────────────────┐         ┌─────────────────────────────┐
│      MLModelFactory         │         │     FeatureProcessor        │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + model_types: List<string> │         │ - vectorizer: CountVectorizer│
│ - trained_models: Dict      │         │ - scaler: StandardScaler    │
├─────────────────────────────┤         │ - encoder: LabelEncoder     │
│ + create_model(): Model     │         ├─────────────────────────────┤
│ + get_available_models():   │         │ + process_ingredients():    │
│   List<string>              │         │   ndarray                   │
│ + select_best_model():      │         │ + scale_features(): ndarray │
│   string                    │         │ + encode_labels(): ndarray  │
│ + evaluate_model(): float   │         │ + transform_data(): ndarray │
│ - _validate_model(): boolean│         │ - _clean_text(): string     │
└─────────────────────────────┘         └─────────────────────────────┘
```

### 13.5 Data Model Classes

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DATA MODEL CLASSES                                │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────┐         ┌─────────────────────────────┐
│         Cuisine             │         │    IngredientProduct        │
├─────────────────────────────┤         ├─────────────────────────────┤
│ - id: int                   │         │ - id: int                   │
│ - TranslatedRecipeName: str │         │ - ingredient_product_name:  │
│ - TranslatedIngredients: text│         │   string                    │
│ - TotalTimeInMins: int      │         │ - ingredient_product_price: │
│ - Cuisine: string           │         │   decimal                   │
│ - TranslatedInstructions:   │         │ - ingredient_product_path:  │
│   text                      │         │   string                    │
│ - URL: string               │         │ - description: text         │
│ - CleanedIngredients: text  │         │ - stock_quantity: int       │
│ - image_url: string         │         │ - is_active: boolean        │
│ - Ingredient_count: int     │         │ - created_at: datetime      │
│ - created_at: datetime      │         │ - updated_at: datetime      │
│ - updated_at: datetime      │         ├─────────────────────────────┤
├─────────────────────────────┤         │ + __init__(): void          │
│ + __init__(): void          │         │ + to_dict(): Dict           │
│ + to_dict(): Dict           │         │ + update_stock(): void      │
│ + validate_data(): boolean  │         │ + is_available(): boolean   │
│ + search_by_ingredients():  │         │ + calculate_total_price():  │
│   List<Cuisine>             │         │   decimal                   │
│ + get_by_id(): Cuisine      │         │ + get_active_products():    │
└─────────────────────────────┘         │   List<IngredientProduct>   │
               │                        └─────────────────────────────┘
               │ many-to-many                      │
               │ (through recipes)                 │ one-to-many
               ▼                                   ▼
┌─────────────────────────────┐         ┌─────────────────────────────┐
│       CartSession           │         │        CartItem             │
├─────────────────────────────┤         ├─────────────────────────────┤
│ - id: int                   │         │ - id: int                   │
│ - session_id: string        │         │ - session_id: string        │
│ - created_at: datetime      │         │ - product_id: int           │
│ - updated_at: datetime      │         │ - quantity: int             │
├─────────────────────────────┤         │ - added_at: datetime        │
│ + __init__(): void          │         ├─────────────────────────────┤
│ + create_session(): string  │         │ + __init__(): void          │
│ + is_valid(): boolean       │         │ + to_dict(): Dict           │
│ + cleanup_expired(): void   │         │ + update_quantity(): void   │
│ + get_session_by_id():      │         │ + calculate_line_total():   │
│   CartSession               │         │   decimal                   │
└─────────────────────────────┘         │ + get_cart_items(): List    │
               │                        │ + clear_cart(): void        │
               │ one-to-many             └─────────────────────────────┘
               ▼                                   │
┌─────────────────────────────┐                  │ belongs-to
│         Order               │                  ▼
├─────────────────────────────┤         ┌─────────────────────────────┐
│ - id: int                   │         │        OrderItem            │
│ - order_number: string      │         ├─────────────────────────────┤
│ - customer_name: string     │         │ - id: int                   │
│ - customer_email: string    │         │ - order_id: int             │
│ - customer_phone: string    │         │ - product_id: int           │
│ - delivery_address: text    │         │ - quantity: int             │
│ - payment_method: string    │         │ - unit_price: decimal       │
│ - payment_status: string    │         │ - total_price: decimal      │
│ - order_status: string      │         ├─────────────────────────────┤
│ - total_amount: decimal     │         │ + __init__(): void          │
│ - session_id: string        │         │ + to_dict(): Dict           │
│ - created_at: datetime      │         │ + calculate_total(): decimal│
│ - updated_at: datetime      │         │ + get_items_by_order():     │
├─────────────────────────────┤         │   List<OrderItem>           │
│ + __init__(): void          │         └─────────────────────────────┘
│ + to_dict(): Dict           │                   │
│ + generate_order_number():  │                   │ belongs-to
│   string                    │                   ▼
│ + calculate_total(): decimal│         ┌─────────────────────────────┐
│ + create_from_cart(): Order │         │        Payment              │
│ + update_status(): void     │         ├─────────────────────────────┤
└─────────────────────────────┘         │ - id: int                   │
               │                        │ - order_id: int             │
               │ one-to-one              │ - payment_method: string    │
               ▼                        │ - payment_status: string    │
┌─────────────────────────────┐         │ - amount: decimal           │
│    BaseModel (Abstract)     │         │ - transaction_id: string    │
├─────────────────────────────┤         │ - card_last_four: string    │
│ - id: int                   │         │ - payment_date: datetime    │
│ - created_at: datetime      │         │ - created_at: datetime      │
│ - updated_at: datetime      │         ├─────────────────────────────┤
├─────────────────────────────┤         │ + __init__(): void          │
│ + save(): void              │         │ + to_dict(): Dict           │
│ + delete(): boolean         │         │ + process_payment(): boolean│
│ + update(): void            │         │ + validate_payment_data():  │
│ + to_dict(): Dict           │         │   boolean                   │
│ + validate(): boolean       │         │ + generate_transaction_id():│
└─────────────────────────────┘         │   string                    │
                                        └─────────────────────────────┘
```

## 14. Use Case Diagram with UML Notation

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           USE CASE DIAGRAM                                     │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│                                                                                 │
│     👤                                                                          │
│   Customer                     SYSTEM BOUNDARY                                 │
│     │                     ┌─────────────────────────────────────────────────────┐│
│     │                     │      Recipe Recommendation System               │ │
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Browse       │             │                                       ││
│     │      │ Products     │             │                                       ││
│     │      └──────────────┼─────────────┘                                       ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Add to       │             │ <<include>>                           ││
│     │      │ Shopping     │             │     │                               ││
│     │      │ Cart         │             │     ▼                               ││
│     │      └──────────────┼─────────────┘ ┌──────────────────┐                ││
│     │                     │               │ Create/Update    │                ││
│     │                     │               │ Cart Session    │                ││
│     │                     │               └──────────────────┘                ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Manage       │             │ <<extend>>                            ││
│     │      │ Cart Items   │             │     │                               ││
│     │      └──────────────┼─────────────┘     ▼                               ││
│     │                     │               ┌──────────────────┐                ││
│     │                     │               │   Update         │                ││
│     │                     │               │   Quantities     │                ││
│     │                     │               └──────────────────┘                ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Get Recipe   │             │ <<include>>                           ││
│     │      │Recommendatns │             │     │                               ││
│     │      └──────────────┼─────────────┘     ▼                               ││
│     │                     │               ┌──────────────────┐                ││
│     │                     │               │  Process ML      │                ││
│     │                     │               │  Algorithm       │                ││
│     │                     │               └──────────────────┘                ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ View Recipe  │             │ <<extend>>                            ││
│     │      │ Details      │             │     │                               ││
│     │      └──────────────┼─────────────┘     ▼                               ││
│     │                     │               ┌──────────────────┐                ││
│     │                     │               │   Display        │                ││
│     │                     │               │   Instructions   │                ││
│     │                     │               └──────────────────┘                ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Add Missing  │             │                                       ││
│     │      │ Ingredients  │             │                                       ││
│     │      └──────────────┼─────────────┘                                       ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Checkout     │             │ <<include>>                           ││
│     │      │ Order        │             │     │                               ││
│     │      └──────────────┼─────────────┘     ▼                               ││
│     │                     │               ┌──────────────────┐                ││
│     │                     │               │   Validate       │                ││
│     │                     │               │ Customer Data    │                ││
│     │                     │               └──────────────────┘                ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Make         │             │ <<extend>>                            ││
│     │      │ Payment      │             │     │                               ││
│     │      └──────────────┼─────────────┘     ▼                               ││
│     │                     │               ┌──────────────────┐                ││
│     │                     │               │ Process Card or  │                ││
│     │                     │               │ Cash on Delivery │                ││
│     │                     │               └──────────────────┘                ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     └─────►│ Download     │             │ <<include>>                           ││
│            │ Receipt      │             │     │                               ││
│            └──────────────┼─────────────┘     ▼                               ││
│                           │               ┌──────────────────┐                ││
│                           │               │  Generate PDF    │                ││
│                           │               │    Receipt       │                ││
│                           │               └──────────────────┘                ││
│                           │                                                     ││
│     👨‍💼                    │                                                     ││
│   Admin                   │                                                     ││
│   User                    │                                                     ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Manage       │             │ <<extend>>                            ││
│     │      │ Products     │             │     │                               ││
│     │      └──────────────┼─────────────┘     ▼                               ││
│     │                     │               ┌──────────────────┐                ││
│     │                     │               │ Add/Edit/Delete  │                ││
│     │                     │               │    Products      │                ││
│     │                     │               └──────────────────┘                ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Manage       │             │ <<extend>>                            ││
│     │      │ Recipes      │             │     │                               ││
│     │      └──────────────┼─────────────┘     ▼                               ││
│     │                     │               ┌──────────────────┐                ││
│     │                     │               │ Add/Edit Recipe  │                ││
│     │                     │               │    Information   │                ││
│     │                     │               └──────────────────┘                ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Import       │             │ <<include>>                           ││
│     │      │ CSV Data     │             │     │                               ││
│     │      └──────────────┼─────────────┘     ▼                               ││
│     │                     │               ┌──────────────────┐                ││
│     │                     │               │  Parse and       │                ││
│     │                     │               │  Validate Data   │                ││
│     │                     │               └──────────────────┘                ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     └─────►│ View         │             │                                       ││
│            │ Analytics    │             │                                       ││
│            └──────────────┼─────────────┘                                       ││
│                           │                                                     ││
│     🤖                    │                                                     ││
│ ML Recommendation        │                                                     ││
│   System                 │                                                     ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Process      │             │                                       ││
│     │      │ Ingredient   │             │                                       ││
│     │      │ Matching     │             │                                       ││
│     │      └──────────────┼─────────────┘                                       ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Calculate    │             │                                       ││
│     │      │ Recipe       │             │                                       ││
│     │      │ Scores       │             │                                       ││
│     │      └──────────────┼─────────────┘                                       ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     ├─────►│ Find Missing │             │                                       ││
│     │      │ Ingredients  │             │                                       ││
│     │      └──────────────┼─────────────┘                                       ││
│     │                     │                                                     ││
│     │      ┌──────────────┼─────────────┐                                       ││
│     └─────►│ Update Model │             │                                       ││
│            │ Cache        │             │                                       ││
│            └──────────────┼─────────────┘                                       ││
│                           │                                                     ││
│                           └─────────────────────────────────────────────────────┘│
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │                           UML RELATIONSHIPS LEGEND                          │ │
│  ├─────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                             │ │
│  │  <<include>>  - Mandatory behavior that is always executed                 │ │
│  │               - Base use case cannot complete without included use case     │ │
│  │               - Examples: Checkout includes Validate Customer Data         │ │
│  │                                                                             │ │
│  │  <<extend>>   - Optional behavior that may be executed under conditions    │ │
│  │               - Extension points define where behavior can be inserted     │ │
│  │               - Examples: Manage Cart extends with Update Quantities       │ │
│  │                                                                             │ │
│  │  Actor ────► Use Case  - Association (actor participates in use case)      │ │
│  │                                                                             │ │
│  │  System Boundary - Defines the scope of the recipe recommendation system  │ │
│  │                                                                             │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 14. Comprehensive Test Case Chart

| **Page / Feature** | **Objectives** | **Scope** | **Responsibility** |
|-------------------|----------------|-----------|-------------------|
| **Product Browsing** | Display all active products; product details view; image loading; price display | Product catalog display, product detail modals, image optimization, responsive design | QA (UI testing), Frontend Dev (component development), Backend Dev (product API), Database Admin (product data integrity) |
| **Shopping Cart** | Add/remove items; quantity updates; session persistence; total calculation | Cart state management, session storage, quantity validation, price calculations | QA (cart functionality), Frontend Dev (cart components), Backend Dev (cart API), Session management (persistence) |
| **Recipe Recommendations** | ML accuracy; ingredient matching; missing ingredient detection; recipe ranking | Ingredient similarity algorithms, recipe scoring, missing ingredient suggestions, recommendation relevance | QA (recommendation testing), Data Science (ML model validation), Backend Dev (recommendation API), Algorithm validation (accuracy metrics) |
| **Checkout Process** | Customer information validation; payment method selection; order creation; cart clearing | Form validation, payment processing, order generation, inventory updates | QA (checkout flow), Backend Dev (checkout API), Payment Service (transaction processing), Frontend Dev (form validation) |
| **Payment Processing** | Card payment simulation; COD handling; transaction logging; receipt generation | Payment method handling, transaction security, receipt PDF generation, email integration | QA (payment testing), Backend Dev (payment API), PDF Service (receipt generation), Email Service (confirmation sending) |
| **Order Management** | Order tracking; status updates; receipt download; order history | Order lifecycle management, status tracking, PDF receipt access, customer order history | QA (order testing), Backend Dev (order API), PDF Service (receipt generation), Admin (order processing) |
| **Admin Product Management** | Add/edit/delete products; image upload; stock management; pricing updates | Product CRUD operations, image handling, inventory tracking, price management | QA (admin testing), Backend Dev (admin API), Admin User (content management), File Service (image storage) |
| **Admin Recipe Management** | Add/edit recipes; ingredient mapping; CSV import; recipe validation | Recipe CRUD operations, ingredient relationship management, bulk data import, data validation | QA (recipe management), Backend Dev (recipe API), Admin User (recipe content), Data validation (ingredient mapping) |
| **CSV Data Import** | File upload; data parsing; validation; database population; error handling | CSV file processing, data transformation, bulk insert operations, error reporting | QA (import testing), Backend Dev (import API), Data validation (CSV parsing), Database Admin (bulk operations) |
| **ML Model Integration** | Model loading; ingredient preprocessing; similarity calculation; recommendation generation | Model initialization, text processing, feature engineering, prediction algorithms | Data Science (model development), QA (model testing), Backend Dev (ML integration), Performance team (model optimization) |
| **Session Management** | Session creation; cart persistence; session expiry; cross-browser compatibility | Session lifecycle, cart data persistence, timeout handling, browser storage | QA (session testing), Backend Dev (session API), Frontend Dev (session handling), Security (session security) |
| **Receipt Generation** | PDF creation; receipt formatting; download functionality; email delivery | PDF document generation, receipt template design, file download, email integration | QA (PDF testing), Backend Dev (PDF API), PDF Service (document generation), Email Service (delivery) |
| **Search and Filtering** | Recipe search; ingredient filtering; cuisine filtering; sorting options | Text search algorithms, filter combinations, result sorting, search performance | QA (search testing), Backend Dev (search API), Database Admin (search optimization), Frontend Dev (filter UI) |
| **Responsive Design** | Mobile compatibility; tablet compatibility; desktop optimization; touch interactions | Cross-device testing, responsive breakpoints, touch-friendly UI, performance optimization | Frontend Dev (responsive design), QA (device testing), UI/UX (mobile experience), Performance team (optimization) |
| **API Security** | Input validation; SQL injection prevention; XSS protection; rate limiting | API endpoint security, parameter sanitization, request throttling, error handling | Security (penetration testing), Backend Dev (security implementation), QA (security testing), DevOps (rate limiting) |
| **Performance Testing** | Page load times; API response times; database query optimization; concurrent users | Load testing, response time measurement, database performance, scalability testing | Performance team (load testing), Backend Dev (optimization), Database Admin (query tuning), DevOps (scaling) |
| **Email Integration** | Order confirmations; receipt delivery; email formatting; delivery reliability | Email service integration, template design, delivery tracking, bounce handling | Backend Dev (email API), Email Service (delivery), QA (email testing), Admin (template management) |
| **Error Handling** | API error responses; user-friendly messages; logging; recovery mechanisms | Error response formatting, user experience during errors, system logging, graceful degradation | Backend Dev (error handling), Frontend Dev (error UI), QA (error testing), DevOps (monitoring) |
| **Data Validation** | Input sanitization; business rule validation; data type checking; constraint enforcement | Form validation, API validation, database constraints, data integrity | Backend Dev (validation logic), Frontend Dev (form validation), Database Admin (constraints), QA (validation testing) |
| **Analytics and Monitoring** | Usage tracking; performance metrics; error monitoring; business insights | System metrics collection, user behavior tracking, error logging, dashboard reporting | Backend Dev (analytics API), DevOps (monitoring setup), Business Analyst (metrics definition), Admin (dashboard management) |

### **Additional Test Categories & Specifications:**

#### **Functional Testing Details:**

| **Category** | **Test Cases** | **Acceptance Criteria** | **Priority** |
|--------------|----------------|------------------------|--------------|
| **E-commerce Flow** | Product browsing → cart → checkout → payment → receipt | Complete purchase flow success rate >95%, <5 sec total flow time | High |
| **Recipe Recommendations** | ML prediction accuracy, ingredient matching, missing suggestions | >80% user satisfaction with recommendations, relevant missing ingredients | High |
| **Cart Management** | Add/remove/update items, session persistence, total calculation | 100% cart accuracy, persistent across browser sessions | High |
| **Payment Processing** | Card payment simulation, COD handling, receipt generation | 100% payment processing success, PDF receipt generation | High |
| **Admin Management** | Product/recipe CRUD, CSV import, data validation | Zero data corruption, successful bulk operations | High |

#### **Non-Functional Testing Details:**

| **Category** | **Metrics** | **Target** | **Tools** |
|--------------|-------------|------------|-----------|
| **Performance** | Page load time, API response time, recommendation speed | <3s page load, <2s recommendation generation | Lighthouse, JMeter |
| **Security** | Input validation, session security, payment security | Zero security vulnerabilities, secure payment processing | OWASP ZAP, Burp Suite |
| **Usability** | User task completion, recommendation relevance, checkout ease | >90% task completion, intuitive recipe discovery | User testing, Analytics |
| **Reliability** | System uptime, error rates, data consistency | 99% uptime, <2% error rate, data integrity | Monitoring tools, Logging |
| **Scalability** | Concurrent users, data volume, recommendation performance | Support 1,000 concurrent users, 100K products/recipes | Load testing, Performance monitoring |

#### **Test Environment Requirements:**

| **Environment** | **Purpose** | **Configuration** | **Data** |
|-----------------|-------------|-------------------|----------|
| **Development** | Feature development, unit testing | Local React/Flask setup | Mock products and recipes |
| **Testing** | Integration testing, QA validation | Docker containers, test database | Realistic test data set |
| **UAT** | User acceptance testing | Production-like environment | Sanitized production data |
| **Production** | Live system, real users | Full production stack | Real product and recipe data |

#### **Automation Strategy:**

| **Test Type** | **Automation Level** | **Tools** | **Frequency** |
|---------------|----------------------|-----------|---------------|
| **Unit Tests** | 100% | Jest (Frontend), PyTest (Backend) | Every commit |
| **Integration Tests** | 85% | Cypress, API testing | Daily build |
| **API Tests** | 90% | Postman, REST Assured | Continuous |
| **UI Tests** | 70% | Selenium, Cypress | Nightly |
| **ML Model Tests** | 80% | Custom Python scripts | Model updates |

This comprehensive architecture documentation provides complete coverage of your Recipe Recommendation System with detailed diagrams, clear component relationships, and thorough testing strategies for successful implementation and deployment.