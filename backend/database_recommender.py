import pandas as pd
import re
from collections import Counter
from typing import List, Dict, Tuple
from models import Cuisine, db

class DatabaseRecipeRecommender:
    def __init__(self):
        """Initialize the recipe recommender with database access"""
        self.processed_ingredients = []
        self._load_and_preprocess_recipes()
    
    def _clean_ingredient(self, ingredient: str) -> str:
        """Clean individual ingredient text"""
        ingredient = ingredient.lower().strip()
        # Remove quantities and measurements
        ingredient = re.sub(r'\d+[\s]*[\w/]*[\s]*', '', ingredient)
        # Remove common measurement words
        measurements = ['cup', 'cups', 'tablespoon', 'tablespoons', 'teaspoon', 'teaspoons', 
                       'gram', 'grams', 'kg', 'ml', 'liter', 'litre', 'inch', 'inches',
                       'piece', 'pieces', 'small', 'medium', 'large', 'thin', 'thick',
                       'chopped', 'sliced', 'diced', 'minced', 'crushed', 'grated',
                       'fresh', 'dried', 'powdered', 'ground']
        
        for measure in measurements:
            ingredient = re.sub(r'\b' + measure + r'\b', '', ingredient)
        
        # Remove special characters and extra spaces
        ingredient = re.sub(r'[(),-]', '', ingredient)
        ingredient = re.sub(r'\s+', ' ', ingredient).strip()
        
        return ingredient
    
    def _load_and_preprocess_recipes(self):
        """Load recipes from database and preprocess ingredients"""
        print("Loading recipes from database...")
        
        recipes = Cuisine.query.all()
        self.recipes = recipes
        self.processed_ingredients = []
        
        for recipe in recipes:
            cleaned_ingredients = recipe.CleanedIngredients
            if cleaned_ingredients and cleaned_ingredients.strip():
                ingredients_list = [self._clean_ingredient(ing) for ing in cleaned_ingredients.split(',')]
                ingredients_list = [ing for ing in ingredients_list if ing and len(ing) > 1]
                self.processed_ingredients.append(ingredients_list)
            else:
                self.processed_ingredients.append([])
        
        print(f"Loaded and processed {len(self.processed_ingredients)} recipes from database")
    
    def _calculate_ingredient_match_score(self, user_ingredients: List[str], recipe_ingredients: List[str]) -> Tuple[float, int, int]:
        """
        Calculate match score between user ingredients and recipe ingredients
        Returns: (match_percentage, matched_count, total_recipe_ingredients)
        """
        if not recipe_ingredients:
            return 0.0, 0, 0
        
        user_ingredients_clean = [self._clean_ingredient(ing) for ing in user_ingredients]
        user_ingredients_clean = [ing for ing in user_ingredients_clean if ing and len(ing) > 1]
        
        matched_ingredients = 0
        for recipe_ing in recipe_ingredients:
            for user_ing in user_ingredients_clean:
                if user_ing in recipe_ing or recipe_ing in user_ing:
                    matched_ingredients += 1
                    break
        
        match_percentage = (matched_ingredients / len(recipe_ingredients)) * 100
        return match_percentage, matched_ingredients, len(recipe_ingredients)
    
    def get_missing_ingredients(self, user_ingredients: List[str], recipe_ingredients: List[str]) -> List[str]:
        """Get ingredients that user doesn't have for a specific recipe"""
        if not recipe_ingredients:
            return []
        
        user_ingredients_clean = [self._clean_ingredient(ing) for ing in user_ingredients]
        user_ingredients_clean = [ing for ing in user_ingredients_clean if ing and len(ing) > 1]
        
        missing_ingredients = []
        for recipe_ing in recipe_ingredients:
            is_available = False
            for user_ing in user_ingredients_clean:
                if user_ing in recipe_ing or recipe_ing in user_ing:
                    is_available = True
                    break
            
            if not is_available:
                missing_ingredients.append(recipe_ing)
        
        return missing_ingredients
    
    def recommend_recipes(self, user_ingredients: List[str], top_n: int = 10) -> List[Dict]:
        """
        Recommend recipes based on user ingredients from database
        """
        print(f"Finding recipes for ingredients: {user_ingredients}")
        
        recipe_scores = []
        
        for idx, recipe_ingredients in enumerate(self.processed_ingredients):
            if not recipe_ingredients or idx >= len(self.recipes):
                continue
            
            match_percentage, matched_count, total_ingredients = self._calculate_ingredient_match_score(
                user_ingredients, recipe_ingredients
            )
            
            # Only consider recipes where user has at least some matching ingredients
            if matched_count > 0:
                # Calculate composite score: prioritize high match percentage and low ingredient count
                composite_score = (match_percentage * 2) + (100 - min(total_ingredients, 100))
                
                # Get missing ingredients for this recipe
                missing_ingredients = self.get_missing_ingredients(user_ingredients, recipe_ingredients)
                
                recipe_scores.append({
                    'index': idx,
                    'match_percentage': match_percentage,
                    'matched_count': matched_count,
                    'total_ingredients': total_ingredients,
                    'composite_score': composite_score,
                    'missing_ingredients': missing_ingredients
                })
        
        # Sort by composite score (descending) then by ingredient count (ascending)
        recipe_scores.sort(key=lambda x: (-x['composite_score'], x['total_ingredients']))
        
        # Get top N recommendations
        recommendations = []
        for i, score_info in enumerate(recipe_scores[:top_n]):
            idx = score_info['index']
            recipe = self.recipes[idx]
            
            recommendation = {
                'id': recipe.id,
                'rank': i + 1,
                'TranslatedRecipeName': recipe.TranslatedRecipeName,
                'TranslatedIngredients': recipe.TranslatedIngredients,
                'TotalTimeInMins': recipe.TotalTimeInMins,
                'Cuisine': recipe.Cuisine,
                'TranslatedInstr'
                'uctions': recipe.TranslatedInstructions,
                'URL': recipe.URL,
                'CleanedIngredients': recipe.CleanedIngredients,
                'image_url': recipe.image_url,
                'Ingredient_count': recipe.Ingredient_count,
                'match_percentage': round(score_info['match_percentage'], 2),
                'matched_ingredients': score_info['matched_count'],
                'total_ingredients': score_info['total_ingredients'],
                'missing_ingredients': score_info['missing_ingredients']
            }
            recommendations.append(recommendation)
        
        return recommendations
    
    def refresh_recipes(self):
        """Refresh recipes from database - call this when recipes are added/updated"""
        self._load_and_preprocess_recipes()