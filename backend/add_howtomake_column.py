#!/usr/bin/env python3
"""
Migration script to add howtomakecuisine column to existing cuisine table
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

def add_howtomake_column():
    """Add howtomakecuisine column to cuisine table if it doesn't exist"""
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
            # Check if column already exists
            cursor.execute("""
                SELECT COLUMN_NAME 
                FROM INFORMATION_SCHEMA.COLUMNS 
                WHERE TABLE_SCHEMA = %s 
                AND TABLE_NAME = 'cuisine' 
                AND COLUMN_NAME = 'howtomakecuisine'
            """, (DB_NAME,))
            
            result = cursor.fetchone()
            
            if not result:
                print("Adding howtomakecuisine column to cuisine table...")
                cursor.execute("""
                    ALTER TABLE cuisine 
                    ADD COLUMN howtomakecuisine TEXT AFTER Ingredient_count
                """)
                connection.commit()
                print("Successfully added howtomakecuisine column!")
            else:
                print("Column howtomakecuisine already exists!")
                
    except Exception as e:
        print(f"Error: {e}")
        if connection:
            connection.rollback()
    finally:
        if connection:
            connection.close()

if __name__ == "__main__":
    print("Running migration to add howtomakecuisine column...")
    add_howtomake_column()
    print("Migration completed!")