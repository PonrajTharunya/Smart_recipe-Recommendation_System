import pandas as pd
import re
from collections import Counter
from typing import List, Dict, Tuple

class RecipeRecommender:
    def __init__(self, csv_file_path: str):
        """Initialize the recipe recommender with the dataset"""
        self.df = pd.read_csv(csv_file_path)
        self.processed_ingredients = []
        self._preprocess_ingredients()
    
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
    
    def _preprocess_ingredients(self):
        """Preprocess all ingredients in the dataset"""
        print("Preprocessing ingredients...")
        
        for idx, row in self.df.iterrows():
            cleaned_ingredients = str(row['Cleaned-Ingredients'])
            if cleaned_ingredients and cleaned_ingredients != 'nan':
                ingredients_list = [self._clean_ingredient(ing) for ing in cleaned_ingredients.split(',')]
                ingredients_list = [ing for ing in ingredients_list if ing and len(ing) > 1]
                self.processed_ingredients.append(ingredients_list)
            else:
                self.processed_ingredients.append([])
        
        print(f"Processed {len(self.processed_ingredients)} recipes")
    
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
    
    def recommend_recipes(self, user_ingredients: List[str], top_n: int = 10) -> List[Dict]:
        """
        Recommend recipes based on user ingredients
        Prioritizes recipes with fewer total ingredients and higher match percentage
        """
        print(f"Finding recipes for ingredients: {user_ingredients}")
        
        recipe_scores = []
        
        for idx, recipe_ingredients in enumerate(self.processed_ingredients):
            if not recipe_ingredients:
                continue
            
            match_percentage, matched_count, total_ingredients = self._calculate_ingredient_match_score(
                user_ingredients, recipe_ingredients
            )
            
            # Only consider recipes where user has at least some matching ingredients
            if matched_count > 0:
                # Calculate composite score: prioritize high match percentage and low ingredient count
                # Higher match percentage gets higher score, lower ingredient count gets higher score
                composite_score = (match_percentage * 2) + (100 - min(total_ingredients, 100))
                
                recipe_scores.append({
                    'index': idx,
                    'match_percentage': match_percentage,
                    'matched_count': matched_count,
                    'total_ingredients': total_ingredients,
                    'composite_score': composite_score
                })
        
        # Sort by composite score (descending) then by ingredient count (ascending)
        recipe_scores.sort(key=lambda x: (-x['composite_score'], x['total_ingredients']))
        
        # Get top N recommendations
        recommendations = []
        for i, score_info in enumerate(recipe_scores[:top_n]):
            idx = score_info['index']
            recipe = self.df.iloc[idx]
            
            recommendation = {
                'rank': i + 1,
                'TranslatedRecipeName': recipe['TranslatedRecipeName'],
                'TranslatedIngredients': recipe['TranslatedIngredients'],
                'TotalTimeInMins': recipe['TotalTimeInMins'],
                'Cuisine': recipe['Cuisine'],
                'TranslatedInstructions': recipe['TranslatedInstructions'],
                'URL': recipe['URL'],
                'Cleaned-Ingredients': recipe['Cleaned-Ingredients'],
                'image-url': recipe['image-url'],
                'Ingredient-count': recipe['Ingredient-count'],
                'match_percentage': round(score_info['match_percentage'], 2),
                'matched_ingredients': score_info['matched_count'],
                'total_ingredients': score_info['total_ingredients']
            }
            recommendations.append(recommendation)
        
        return recommendations
    
    def display_recommendations(self, recommendations: List[Dict]):
        """Display recommendations in a formatted way"""
        if not recommendations:
            print("No matching recipes found!")
            return
        
        print(f"\n🍽️  Top {len(recommendations)} Recipe Recommendations:\n")
        print("=" * 100)
        
        for rec in recommendations:
            print(f"\n#{rec['rank']} {rec['TranslatedRecipeName']}")
            print(f"   Cuisine: {rec['Cuisine']}")
            print(f"   Time: {rec['TotalTimeInMins']} minutes")
            print(f"   Match: {rec['match_percentage']}% ({rec['matched_ingredients']}/{rec['total_ingredients']} ingredients)")
            print(f"   Ingredients: {rec['TranslatedIngredients'][:100]}...")
            print(f"   URL: {rec['URL']}")
            print("-" * 100)

def main():
    # Initialize the recommender
    csv_path = r"C:\Users\chan-shinan\Documents\icbt\final project\tharnya\Cleaned_Indian_Food_Dataset.csv"
    recommender = RecipeRecommender(csv_path)
    
    # Example usage
    user_ingredients = ["milk", "sugar", "coffee"]
    recommendations = recommender.recommend_recipes(user_ingredients, top_n=10)
    recommender.display_recommendations(recommendations)

if __name__ == "__main__":
    main()