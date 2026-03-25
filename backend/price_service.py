from statistics import median
import requests
import os
import re

SERP_API_KEY = os.getenv("SERP_API_KEY")

def clean_price(price):
    if not price:
        return None
    return int(re.sub(r"[^\d]", "", price))

def extract_expected_delivery(text):
    if not text:
        return "Not available"
    text = text.lower()
    if "tomorrow" in text:
        return "Tomorrow"
    if "same day" in text:
        return "Today"
    if "today" in text:
        return "Today"
    if "day" in text and "delivery in" in text:
        return text.replace("delivery in", "").strip()
    return text

def search_products(query):
    print(f"🔍 SerpAPI searching for: {query}")
    
    params = {
        "engine": "google_shopping",
        "q": query,
        "hl": "en",
        "gl": "in",
        "api_key": SERP_API_KEY
    }

    try:
        response = requests.get("https://serpapi.com/search", params=params, timeout=15)
        data = response.json()

        results = []
        shopping_results = data.get("shopping_results", [])
        
        if not shopping_results:
            print("⚠️ No shopping results found")
            return [], None

        for item in shopping_results:
            store = item.get("source")
            price = item.get("price")
            rating = item.get("rating")
            link = item.get("product_link") or item.get("link")
            
            # Get image from multiple possible fields
            image = item.get("image") or item.get("thumbnail") or ""
            
            shipping = item.get("delivery") or item.get("shipping") or "Free Delivery"
            expected_delivery = extract_expected_delivery(shipping)

            if not store or not price or not link:
                continue

            num_price = clean_price(price)
            if num_price is None:
                continue

            # Convert rating to float if possible
            try:
                rating_float = float(rating) if rating else 4.0
            except:
                rating_float = 4.0

            results.append({
                "store": store,
                "price": f"₹{num_price:,}",
                "price_value": num_price,
                "rating": rating_float,
                "shipping": shipping,
                "expected_delivery": expected_delivery,
                "link": link,
                "image": image
            })

            if len(results) >= 8:
                break

        print(f"✅ SerpAPI found {len(results)} products for '{query}'")
        
        if len(results) == 0:
            return [], None
        if len(results) == 1:
            return results, results[0]

        # Sort by price
        results = sorted(results, key=lambda x: x["price_value"])
        
        # Mark the cheapest as best (will be handled by frontend)
        return results, results[0]
        
    except requests.exceptions.Timeout:
        print("❌ SerpAPI timeout")
        return [], None
    except Exception as e:
        print(f"❌ SerpAPI error: {e}")
        return [], None