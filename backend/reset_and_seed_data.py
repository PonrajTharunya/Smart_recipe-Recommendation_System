#!/usr/bin/env python3
"""
Script to reset and seed fresh data for testing
"""

import os
import pymysql
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database configuration
DB_HOST = os.getenv('DB_HOST', '127.0.0.1')
DB_PORT = int(os.getenv('DB_PORT', '3306'))
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', '')
DB_NAME = os.getenv('DB_NAME', 'product_recommendation_db')

# Sample ingredient products data
INGREDIENT_PRODUCTS = [
    {
        'name': 'Basmati Rice',
        'price': 3.50,
        'path': '/images/products/rice.jpg',
        'description': 'Premium quality basmati rice, perfect for biryanis and curries',
        'stock': 100
    },
    {
        'name': 'Chicken Breast',
        'price': 8.99,
        'path': '/images/products/chicken.jpg',
        'description': 'Fresh boneless chicken breast, ideal for grilling and curries',
        'stock': 50
    },
    {
        'name': 'Coconut Milk',
        'price': 2.25,
        'path': '/images/products/coconut_milk.jpg',
        'description': 'Rich and creamy coconut milk for authentic Asian cuisine',
        'stock': 75
    },
    {
        'name': 'Fresh Ginger',
        'price': 1.80,
        'path': '/images/products/ginger.jpg',
        'description': 'Fresh ginger root for aromatic flavor in cooking',
        'stock': 60
    },
    {
        'name': 'Garlic Cloves',
        'price': 2.10,
        'path': '/images/products/garlic.jpg',
        'description': 'Fresh garlic cloves essential for most cuisines',
        'stock': 80
    },
    {
        'name': 'Tomatoes',
        'price': 2.75,
        'path': '/images/products/tomatoes.jpg',
        'description': 'Fresh red tomatoes perfect for curries and sauces',
        'stock': 90
    },
    {
        'name': 'Onions',
        'price': 1.50,
        'path': '/images/products/onions.jpg',
        'description': 'Fresh yellow onions, a staple ingredient for cooking',
        'stock': 120
    },
    {
        'name': 'Turmeric Powder',
        'price': 3.25,
        'path': '/images/products/turmeric.jpg',
        'description': 'Golden turmeric powder for color and health benefits',
        'stock': 45
    },
    {
        'name': 'Cumin Seeds',
        'price': 4.50,
        'path': '/images/products/cumin.jpg',
        'description': 'Aromatic cumin seeds for authentic Indian flavor',
        'stock': 35
    },
    {
        'name': 'Fresh Cilantro',
        'price': 1.25,
        'path': '/images/products/cilantro.jpg',
        'description': 'Fresh cilantro leaves for garnishing and flavor',
        'stock': 40
    }
]

# Sample cuisines data with howtomakecuisine
CUISINES = [
    {
        'name': 'Chicken Biryani',
        'ingredients': 'Basmati Rice, Chicken Breast, Onions, Garlic Cloves, Fresh Ginger, Turmeric Powder, Cumin Seeds, Fresh Cilantro',
        'time': 90,
        'cuisine': 'Indian',
        'instructions': 'Layer marinated chicken with partially cooked rice and cook on low heat until done.',
        'url': 'https://example.com/chicken-biryani',
        'cleaned_ingredients': 'basmati rice, chicken breast, onions, garlic cloves, fresh ginger, turmeric powder, cumin seeds, fresh cilantro',
        'image_url': '/images/cuisines/chicken_biryani.jpg',
        'ingredient_count': 8,
        'howtomakecuisine': '''1. Soak basmati rice for 30 minutes, then drain.
2. Marinate chicken pieces with yogurt, ginger-garlic paste, red chili powder, turmeric, and salt for at least 1 hour.
3. Slice onions thinly and deep fry until golden brown. Remove and drain on paper towels.
4. In the same oil, cook marinated chicken until 80% done. Set aside.
5. In a heavy-bottomed pot, bring water to boil with whole spices, salt, and a few drops of oil.
6. Add soaked rice to boiling water and cook until 70% done. Drain immediately.
7. Layer the partially cooked rice over the chicken.
8. Sprinkle fried onions, mint leaves, and cilantro on top.
9. Cover with aluminum foil, then place the lid tightly.
10. Cook on high heat for 3-4 minutes, then reduce to lowest heat and cook for 45 minutes.
11. Turn off heat and let it rest for 10 minutes before opening.
12. Gently mix and serve hot with raita and boiled eggs.'''
    },
    {
        'name': 'Coconut Rice',
        'ingredients': 'Basmati Rice, Coconut Milk, Onions, Garlic Cloves, Fresh Ginger, Turmeric Powder, Fresh Cilantro',
        'time': 45,
        'cuisine': 'South Indian',
        'instructions': 'Cook rice with coconut milk and aromatic spices for a fragrant dish.',
        'url': 'https://example.com/coconut-rice',
        'cleaned_ingredients': 'basmati rice, coconut milk, onions, garlic cloves, fresh ginger, turmeric powder, fresh cilantro',
        'image_url': '/images/cuisines/coconut_rice.jpg',
        'ingredient_count': 7,
        'howtomakecuisine': '''1. Wash and soak basmati rice for 20 minutes, then drain.
2. Heat oil in a heavy-bottomed pan and add cumin seeds, let them splutter.
3. Add finely chopped onions and sauté until translucent.
4. Add ginger-garlic paste and cook for 1 minute until fragrant.
5. Add turmeric powder and mix well.
6. Add the drained rice and gently mix to coat with the spice mixture.
7. Pour coconut milk and add salt to taste. The liquid should be about 1.5 times the rice level.
8. Bring to a boil, then reduce heat to low, cover and cook for 18-20 minutes.
9. Once cooked, let it rest for 5 minutes without opening the lid.
10. Gently mix and garnish with fresh cilantro and toasted coconut flakes.
11. Serve hot with pickle or curry of your choice.'''
    },
    {
        'name': 'Tomato Garlic Curry',
        'ingredients': 'Tomatoes, Garlic Cloves, Onions, Fresh Ginger, Turmeric Powder, Cumin Seeds, Fresh Cilantro',
        'time': 35,
        'cuisine': 'Indian',
        'instructions': 'A tangy and flavorful tomato-based curry with aromatic garlic.',
        'url': 'https://example.com/tomato-garlic-curry',
        'cleaned_ingredients': 'tomatoes, garlic cloves, onions, fresh ginger, turmeric powder, cumin seeds, fresh cilantro',
        'image_url': '/images/cuisines/tomato_curry.jpg',
        'ingredient_count': 7,
        'howtomakecuisine': '''1. Blanch tomatoes in boiling water for 2 minutes, then peel and chop them.
2. Heat oil in a pan and add cumin seeds, let them crackle.
3. Add finely chopped garlic cloves and sauté until golden and fragrant.
4. Add chopped onions and cook until soft and translucent.
5. Add ginger paste and cook for 1 minute.
6. Add turmeric powder and mix well.
7. Add chopped tomatoes and cook until they break down and become mushy.
8. Add salt, red chili powder, and a pinch of sugar to balance the acidity.
9. Simmer for 15-20 minutes until the curry thickens and oil separates.
10. Taste and adjust seasoning as needed.
11. Garnish with fresh cilantro leaves.
12. Serve hot with rice or Indian bread.'''
    },
    {
        'name': 'Spiced Coconut Chicken',
        'ingredients': 'Chicken Breast, Coconut Milk, Onions, Garlic Cloves, Fresh Ginger, Turmeric Powder, Cumin Seeds, Tomatoes, Fresh Cilantro',
        'time': 60,
        'cuisine': 'South Asian',
        'instructions': 'Tender chicken cooked in aromatic coconut curry with traditional spices.',
        'url': 'https://example.com/coconut-chicken',
        'cleaned_ingredients': 'chicken breast, coconut milk, onions, garlic cloves, fresh ginger, turmeric powder, cumin seeds, tomatoes, fresh cilantro',
        'image_url': '/images/cuisines/coconut_chicken.jpg',
        'ingredient_count': 9,
        'howtomakecuisine': '''1. Cut chicken breast into bite-sized pieces and marinate with salt, turmeric, and lemon juice for 15 minutes.
2. Heat oil in a deep pan and add cumin seeds, let them splutter.
3. Add finely chopped onions and cook until golden brown.
4. Add ginger-garlic paste and sauté until the raw smell disappears.
5. Add marinated chicken pieces and cook on medium heat until they change color.
6. Add chopped tomatoes and cook until they become soft and mushy.
7. Add turmeric powder, red chili powder, coriander powder, and salt. Mix well.
8. Cook for 5 minutes, then add half of the coconut milk. Bring to a gentle simmer.
9. Cover and cook for 15-20 minutes until chicken is fully cooked and tender.
10. Add the remaining coconut milk and simmer for 5 more minutes.
11. Taste and adjust seasoning. The curry should have a creamy consistency.
12. Garnish with fresh cilantro and serve hot with steamed rice or naan bread.'''
    }
]

def reset_and_seed_data():
    """Clear existing data and add fresh data"""
    connection = None
    try:
        # Connect to database
        connection = pymysql.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME,
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor
        )
        
        with connection.cursor() as cursor:
            print("Clearing existing data...")
            
            # Clear existing data in proper order (child tables first)
            cursor.execute("DELETE FROM cart_items")
            cursor.execute("DELETE FROM cart_sessions")
            cursor.execute("DELETE FROM cuisine")
            cursor.execute("DELETE FROM ingredient_product")
            print("Successfully cleared all existing data!")
            
            # Reset auto increment
            cursor.execute("ALTER TABLE cuisine AUTO_INCREMENT = 1")
            cursor.execute("ALTER TABLE ingredient_product AUTO_INCREMENT = 1")
            
            print("Adding fresh ingredient products...")
            # Insert ingredient products
            for product in INGREDIENT_PRODUCTS:
                cursor.execute("""
                    INSERT INTO ingredient_product 
                    (ingredient_product_name, ingredient_product_price, ingredient_product_path, 
                     description, stock_quantity, is_active) 
                    VALUES (%s, %s, %s, %s, %s, %s)
                """, (product['name'], product['price'], product['path'], 
                      product['description'], product['stock'], True))
            
            print(f"Successfully added {len(INGREDIENT_PRODUCTS)} ingredient products!")
            
            print("Adding fresh cuisines...")
            # Insert cuisines
            for cuisine in CUISINES:
                cursor.execute("""
                    INSERT INTO cuisine 
                    (TranslatedRecipeName, TranslatedIngredients, TotalTimeInMins, 
                     Cuisine, TranslatedInstructions, URL, CleanedIngredients, 
                     image_url, Ingredient_count, howtomakecuisine) 
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """, (cuisine['name'], cuisine['ingredients'], cuisine['time'],
                      cuisine['cuisine'], cuisine['instructions'], cuisine['url'],
                      cuisine['cleaned_ingredients'], cuisine['image_url'],
                      cuisine['ingredient_count'], cuisine['howtomakecuisine']))
            
            print(f"Successfully added {len(CUISINES)} cuisines!")
            
            connection.commit()
            print("Data reset and seeding completed successfully!")
            
            # Show summary
            cursor.execute("SELECT COUNT(*) as count FROM ingredient_product")
            product_count = cursor.fetchone()['count']
            
            cursor.execute("SELECT COUNT(*) as count FROM cuisine")
            cuisine_count = cursor.fetchone()['count']
            
            print(f"\nSummary:")
            print(f"- Ingredient Products: {product_count}")
            print(f"- Cuisines: {cuisine_count}")
            
    except Exception as e:
        print(f"Error: {e}")
        if connection:
            connection.rollback()
    finally:
        if connection:
            connection.close()

if __name__ == "__main__":
    print("Starting data reset and seeding process...")
    reset_and_seed_data()
    print("Process completed!")