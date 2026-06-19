from transformers import pipeline

print("Loading Advanced 28-Emotion NLP Model... This might take a moment on the first run.")
# Load the GoEmotions classification pipeline
emotion_classifier = pipeline("text-classification", model="SamLowe/roberta-base-go_emotions", top_k=None)
print("Model loaded successfully!")

def analyze_text(text: str):
    # Get all scores (top_k=None returns all 28 emotions)
    predictions = emotion_classifier(text)[0]
    
    # Sort emotions by score
    sorted_emotions = sorted(predictions, key=lambda x: x['score'], reverse=True)
    
    # Calculate distress score based on weighted 28 emotions
    # Positive/Neutral emotions act as a dampener (negative weights) 
    # to prevent false positives in jokes/sarcasm
    distress_weights = {
        # High distress indicators
        'grief': 1.0,
        'fear': 0.9,
        'sadness': 0.9,
        'nervousness': 0.8,
        'remorse': 0.7,
        'anger': 0.7,
        'disappointment': 0.6,
        'disgust': 0.6,
        'annoyance': 0.5,
        'confusion': 0.3,
        
        # Dampeners (Positive/Safe context)
        'amusement': -0.8,
        'joy': -0.8,
        'approval': -0.6,
        'gratitude': -0.5,
        'love': -0.5,
        'optimism': -0.5,
        'relief': -0.5,
        'caring': -0.4,
        'excitement': -0.4,
        'neutral': -0.2
    }
    
    raw_distress = 0
    for pred in predictions:
        label = pred['label']
        score = pred['score']
        weight = distress_weights.get(label, 0)
        raw_distress += score * weight
        
    # The raw_distress could theoretically range from roughly -1 to +1 
    # Let's map it to a 0-100 scale safely
    # If raw is < 0, it's very safe. If > 0, we scale it.
    
    # Max possible raw_distress is theoretically around 1.0 (if model is 100% sure it's pure grief)
    # Let's normalize it to 100.
    distress_score = max(0, min(raw_distress * 100, 100))
    
    # Fine-tuning thresholds
    level = "Low"
    if distress_score > 55:
        level = "High"
    elif distress_score > 25:
        level = "Medium"
        
    return {
        "distress_score": round(distress_score, 1),
        "distress_level": level,
        "emotions": [{"name": p['label'].capitalize(), "score": round(p['score'] * 100, 1)} for p in sorted_emotions[:4]] # top 4 emotions for more context
    }
