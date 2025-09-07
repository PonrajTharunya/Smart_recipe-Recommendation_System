# Recipe ML Model Performance Summary

## Dataset Info
- Total Recipes: 5,938
- Average Ingredients: 11.8
- Average Cook Time: 59.8 minutes
- Unique Cuisines: 82

## Model Performance
- Decision Tree: 1.0000 (BEST)
- Logistic Regression: 0.9992
- Neural Network: 0.9983

## Best Model: Decision Tree
- Accuracy: 1.0000
- Features: 203 dimensions
- Hybrid Scoring: 60% ML + 40% Ingredient Match

## Usage
```python
recommendations = enhanced_recommender.ml_recommend_recipes(['milk', 'sugar'], top_n=10)
enhanced_recommender.display_ml_recommendations(recommendations)
```

Generated: 2025-08-30 13:49:34
