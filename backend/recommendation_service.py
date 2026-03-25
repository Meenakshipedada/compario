import requests
import os
import re
from dotenv import load_dotenv
from urllib.parse import urlparse

load_dotenv()

SERP_API_KEY = os.getenv("SERP_API_KEY")

# Category to search query mapping
CATEGORY_QUERIES = {
    "mobiles": "best smartphones under",
    "laptops": "best laptops under",
    "tvs": "best smart TVs under",
    "acs": "best air conditioners under",
    "headphones": "best wireless headphones under",
    "tablets": "best tablets under",
    "cameras": "best digital cameras under",
    "refrigerators": "best refrigerators under",
    "washing machines": "best washing machines under"
}

# Category-specific feature keywords to look for
CATEGORY_FEATURES = {
    "mobiles": ["camera", "battery", "processor", "display", "5g", "ram", "storage"],
    "laptops": ["processor", "ram", "storage", "display", "battery life", "graphics"],
    "tvs": ["display", "smart", "hdr", "hdmi", "resolution", "size"],
    "acs": ["capacity", "star rating", "inverter", "cooling", "energy"],
    "headphones": ["wireless", "noise cancelling", "battery", "sound"],
    "tablets": ["display", "processor", "battery", "pen support", "ram"],
    "cameras": ["megapixel", "zoom", "sensor", "video", "wifi"],
    "refrigerators": ["capacity", "inverter", "frost free", "energy"],
    "washing machines": ["capacity", "fully automatic", "inverter", "dryer"]
}

def get_category_query(category, max_price):
    """Generate search query based on category and price"""
    base_query = CATEGORY_QUERIES.get(category.lower(), f"best {category} under")
    return f"{base_query} ₹{max_price}"

def clean_price(price_text):
    """Extract numeric price from text"""
    if not price_text:
        return None
    price_text = str(price_text)
    price_text = re.sub(r'[^\d.]', '', price_text)
    try:
        return int(float(price_text))
    except:
        return None

def extract_domain(url):
    """Extract domain name from URL"""
    if not url or url == '#':
        return "store"
    try:
        domain = urlparse(url).netloc
        domain = domain.replace('www.', '')
        return domain.split('.')[0]
    except:
        return "store"

def extract_features(product_title, category):
    """Extract relevant features from product title"""
    features = []
    title_lower = product_title.lower()
    
    feature_keywords = CATEGORY_FEATURES.get(category.lower(), [])
    
    for keyword in feature_keywords:
        if keyword in title_lower:
            words = title_lower.split()
            for i, word in enumerate(words):
                if keyword in word:
                    if i > 0 and words[i-1].replace(',', '').isdigit():
                        features.append(f"{words[i-1]} {keyword}")
                    else:
                        features.append(keyword)
                    break
    
    return list(set(features))[:3]

def calculate_score(product, category, min_price, max_price):
    """Calculate recommendation score based on multiple factors"""
    score = 0
    reasons = []
    
    price = product.get('price_value', 0)
    if price:
        price_range = max_price - min_price
        if price_range > 0:
            price_score = ((max_price - price) / price_range) * 40
            score += price_score
    
    rating = product.get('rating', 0)
    if rating:
        rating_score = (rating / 5) * 30
        score += rating_score
        if rating >= 4.5:
            reasons.append("Excellent ratings")
        elif rating >= 4.0:
            reasons.append("Great reviews")
    
    reviews = product.get('reviews', 0)
    if reviews:
        if reviews > 1000:
            score += 20
            reasons.append("Highly reviewed")
        elif reviews > 500:
            score += 15
            reasons.append("Well-reviewed")
        elif reviews > 100:
            score += 10
    
    features = extract_features(product.get('title', ''), category)
    if features:
        score += len(features) * 3
        reasons.append(f"Features: {', '.join(features[:2])}")
    
    product['recommendation_score'] = round(score, 1)
    product['recommendation_reasons'] = reasons
    
    return product

def get_recommendations(category, min_price, max_price):
    """Main function to get product recommendations"""
    print(f"\n🔍 Getting recommendations for {category} between ₹{min_price}-₹{max_price}")
    
    query = get_category_query(category, max_price)
    
    params = {
        "engine": "google_shopping",
        "q": query,
        "hl": "en",
        "gl": "in",
        "api_key": SERP_API_KEY,
        "num": 20
    }
    
    try:
        response = requests.get("https://serpapi.com/search", params=params, timeout=15)
        data = response.json()
        
        products = []
        shopping_results = data.get("shopping_results", [])
        
        for item in shopping_results:
            price = item.get("price", "0")
            price_value = clean_price(price) if price else 0
            
            if price_value and min_price <= price_value <= max_price:
                # Get the actual product link - not Google redirect
                product_link = item.get("product_link") or item.get("link") or "#"
                
                # If it's a Google link, try to extract the real URL
                if product_link and 'google.com/url' in product_link:
                    # Extract URL from Google redirect
                    match = re.search(r'q=([^&]+)', product_link)
                    if match:
                        product_link = match.group(1)
                
                # Get store name from source
                store = item.get("source", "Unknown")
                
                # Map common store names to domains
                store_domain_map = {
                    'amazon': 'amazon.in',
                    'flipkart': 'flipkart.com',
                    'croma': 'croma.com',
                    'reliance digital': 'reliancedigital.in',
                    'vijay sales': 'vijaysales.com',
                    'poorvika': 'poorvika.com',
                    'jiomart': 'jiomart.com',
                    'addmecart': 'addmecart.com',
                    'google shopping': 'google.com/shopping'
                }
                
                # Try to determine actual domain from store name
                store_lower = store.lower()
                domain = None
                for key, value in store_domain_map.items():
                    if key in store_lower:
                        domain = value
                        break
                
                if not domain and product_link and product_link != '#':
                    domain = extract_domain(product_link)
                else:
                    domain = "store"
                
                product = {
                    'store': store,
                    'title': item.get("title", ""),
                    'price': f"₹{price_value:,}",
                    'price_value': price_value,
                    'rating': float(item.get("rating", 0)) if item.get("rating") else 0,
                    'reviews': item.get("reviews", 0),
                    'link': product_link,
                    'domain': domain,
                    'image': item.get("image", "") or item.get("thumbnail", ""),
                    'shipping': item.get("shipping", "Free Delivery"),
                    'category': category
                }
                
                product = calculate_score(product, category, min_price, max_price)
                products.append(product)
        
        products.sort(key=lambda x: x['recommendation_score'], reverse=True)
        top_recommendations = products[:5]
        
        print(f"✅ Found {len(products)} products in range, top {len(top_recommendations)} recommendations")
        for i, p in enumerate(top_recommendations, 1):
            print(f"  {i}. {p['title'][:50]}... - Store: {p['store']} - Link: {p['link']}")
        
        return top_recommendations
        
    except Exception as e:
        print(f"❌ Error getting recommendations: {e}")
        return []