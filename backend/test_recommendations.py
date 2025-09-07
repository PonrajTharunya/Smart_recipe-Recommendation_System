from models import db, Cuisine, IngredientProduct, CartSession, CartItem
from app import app
from database_recommender import DatabaseRecipeRecommender

app.app_context().push()

# Test with the example: customer has milk and apples
print('=== TESTING RECOMMENDATION SYSTEM ===')
print('Customer cart: milk, apples')
print()

# Create test cart items
test_ingredients = ['milk', 'apples']

# Initialize recommender (should be already initialized)
recommender = DatabaseRecipeRecommender()

# Get recommendations
recommendations = recommender.recommend_recipes(test_ingredients, top_n=5)

print(f'Found {len(recommendations)} recommendations:')
print()

for rec in recommendations:
    print(f'Recipe: {rec["TranslatedRecipeName"]}')
    print(f'Match: {rec["match_percentage"]}% ({rec["matched_ingredients"]}/{rec["total_ingredients"]} ingredients)')
    print(f'Missing ingredients: {rec["missing_ingredients"]}')
    print(f'Cuisine: {rec["Cuisine"]} | Time: {rec["TotalTimeInMins"]} mins')
    print('-' * 60)