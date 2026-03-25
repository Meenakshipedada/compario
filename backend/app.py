from flask import Flask, request, render_template, send_from_directory, jsonify
from flask_cors import CORS
from tensorflow.keras.models import load_model
from tensorflow.keras.utils import load_img, img_to_array
import numpy as np
import os
import json
import requests
import re
import time
from datetime import datetime
import pytesseract
from PIL import Image
from bs4 import BeautifulSoup
import fake_useragent
from concurrent.futures import ThreadPoolExecutor, as_completed
from dotenv import load_dotenv
from price_service import search_products as serp_search_products
from recommendation_service import get_recommendations

# Database imports
from database_config import db, User, CartItem, WishlistItem, SearchHistory, SQLALCHEMY_DATABASE_URI

# Load environment variables
load_dotenv()

# CONFIG
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
MODEL_PATH = os.path.join(BASE_DIR, "model", "product_model.keras")
CLASS_INDEX_PATH = os.path.join(BASE_DIR, "class_indices.json")

# Tesseract path (Windows)
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Load CNN MODEL
print("Loading your trained CNN model...")
try:
    cnn_model = load_model(MODEL_PATH)
    with open(CLASS_INDEX_PATH, "r") as f:
        class_dict = json.load(f)
    
    CLASS_NAMES = [None] * (max(class_dict.values()) + 1)
    for name, idx in class_dict.items():
        CLASS_NAMES[idx] = name
    print(f"✅ CNN model loaded with {len(CLASS_NAMES)} classes")
except Exception as e:
    print(f"⚠️ Could not load CNN model: {e}")
    cnn_model = None
    CLASS_NAMES = []

# User Agent Rotation
user_agent = fake_useragent.UserAgent()

# OCR BRAND KEYWORDS
BRAND_KEYWORDS = {
    "samsung": "Samsung", "galaxy": "Samsung",
    "apple": "Apple", "iphone": "Apple", "ipad": "Apple", "macbook": "Apple",
    "realme": "Realme", "redmi": "Redmi", "mi": "Xiaomi", "xiaomi": "Xiaomi",
    "oppo": "Oppo", "oneplus": "OnePlus", "vivo": "Vivo", "poco": "Poco",
    "motorola": "Motorola", "nokia": "Nokia", "google": "Google", "pixel": "Google",
    "asus": "Asus", "lenovo": "Lenovo", "lg": "LG", "sony": "Sony",
    "dell": "Dell", "hp": "HP", "acer": "Acer", "msi": "MSI"
}

def clean_price(price_text):
    """Extract numeric price from text"""
    if not price_text:
        return None
    price_text = str(price_text)
    # Remove ₹, commas, and extract numbers
    price_text = re.sub(r'[^\d.]', '', price_text)
    try:
        return int(float(price_text))
    except:
        return None

def rotate_user_agent():
    """Rotate user agent to avoid blocking"""
    return {'User-Agent': user_agent.random}

# ============ OCR FUNCTION ============

def ocr_detect_brand(image_path):
    try:
        img = Image.open(image_path).convert("RGB")
        text = pytesseract.image_to_string(
            img,
            config="--oem 3 --psm 6",
            lang="eng"
        ).lower()
        
        print("OCR TEXT:", text[:300])
        
        for key, brand in BRAND_KEYWORDS.items():
            if key in text:
                print("OCR BRAND FOUND:", brand)
                return brand
        
        return None
    except Exception as e:
        print("OCR ERROR:", e)
        return None

# ============ CNN FUNCTION ============

def cnn_predict_brand(img_path):
    if cnn_model is None or not CLASS_NAMES:
        return None, 0.0
    
    try:
        img = load_img(img_path, target_size=(224, 224))
        arr = img_to_array(img)
        arr = np.expand_dims(arr, axis=0) / 255.0
        
        preds = cnn_model.predict(arr)[0]
        idx = int(np.argmax(preds))
        conf = float(np.max(preds))
        
        return CLASS_NAMES[idx], conf
    except Exception as e:
        print(f"CNN error: {e}")
        return None, 0.0

# ============ PREDICTION FUNCTION ============

def predict_brand(img_path):
    # METHOD 1: OCR
    brand = ocr_detect_brand(img_path)
    if brand:
        return brand, "OCR"
    
    # METHOD 2: CNN
    brand, conf = cnn_predict_brand(img_path)
    if brand:
        return brand, f"CNN"
    
    return "Unknown", "Could not identify"

# ============ SIMPLIFIED FALLBACK SCRAPING ============

def scrape_amazon_fallback(query):
    """Simple fallback scraper for Amazon"""
    try:
        # Just return None - we'll rely on SerpAPI
        return None
    except:
        return None

def scrape_flipkart_fallback(query):
    """Simple fallback scraper for Flipkart"""
    try:
        # Just return None - we'll rely on SerpAPI
        return None
    except:
        return None

# ============ SEARCH FUNCTION - WITH DUPLICATE REMOVAL ============

def search_products_real_time(query, brand):
    """Main function - uses ONLY SerpAPI with duplicate removal"""
    print(f"🔍 Searching for: {query}")
    all_products = []
    
    # METHOD: SerpAPI ONLY (Most reliable)
    try:
        print("📡 Fetching from SerpAPI...")
        products, best_store = serp_search_products(query)
        
        if products and len(products) > 0:
            print(f"✅ SerpAPI found {len(products)} products")
            
            for i, product in enumerate(products):
                # Get price value
                price_value = product.get('price_value', 0)
                if price_value:
                    # Get image
                    product_image = product.get('image', '')
                    
                    print(f"📸 Image for {product.get('store')}: {'✅' if product_image else '❌'}")
                    
                    formatted_product = {
                        'store': product.get('store', 'Unknown'),
                        'title': f"{brand} {query}",
                        'price': product.get('price', f"₹{price_value:,}"),
                        'price_value': price_value,
                        'rating': float(product.get('rating', 4.0)) if product.get('rating') else 4.0,
                        'reviews': product.get('reviews', 0),
                        'link': product.get('link', '#'),
                        'image': product_image,
                        'shipping': product.get('shipping', 'Free Delivery'),
                        'seller': product.get('store', 'Unknown'),
                        'delivery_time': product.get('expected_delivery', '3-5 days'),
                        'is_best': False
                    }
                    all_products.append(formatted_product)
    except Exception as e:
        print(f"❌ SerpAPI error: {e}")
    
    # If no products, return empty
    if len(all_products) == 0:
        print("❌ No products found from any source")
        return [], None
    
    # REMOVE DUPLICATES by store name - keep the cheapest price for each store
    unique_stores = {}
    for product in all_products:
        store = product['store']
        # If store not in dict, add it
        if store not in unique_stores:
            unique_stores[store] = product
        else:
            # If store already exists, keep the one with lower price
            if product['price_value'] < unique_stores[store]['price_value']:
                unique_stores[store] = product
    
    # Convert back to list
    unique_products = list(unique_stores.values())
    
    # Sort by price and mark cheapest as best
    unique_products.sort(key=lambda x: x['price_value'])
    if unique_products:
        unique_products[0]['is_best'] = True
    
    print(f"\n📊 FINAL RESULTS - {len(unique_products)} unique stores (removed {len(all_products) - len(unique_products)} duplicates):")
    for p in unique_products:
        print(f"  {p['store']}: ₹{p['price_value']} | Image: {'✅' if p.get('image') else '❌'}")
    
    return unique_products, unique_products[0] if unique_products else None

# ============ FLASK APP ============

app = Flask(__name__)
CORS(app)

# ============ DATABASE CONFIGURATION ============
app.config['SQLALCHEMY_DATABASE_URI'] = SQLALCHEMY_DATABASE_URI
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
    'pool_size': 10,
    'pool_recycle': 3600,
    'pool_pre_ping': True,
}

# Initialize database
db.init_app(app)

# Create tables
with app.app_context():
    db.create_all()
    print("✅ Database tables ready")

# ============ API ENDPOINTS ============

@app.route("/uploads/<filename>")
def uploaded_file(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)

# API endpoint for prediction
@app.route('/api/predict', methods=['POST'])
def api_predict():
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No image selected'}), 400
    
    file_path = os.path.join(UPLOAD_FOLDER, file.filename)
    file.save(file_path)
    
    label, source = predict_brand(file_path)
    image_url = f"/uploads/{file.filename}"
    
    return jsonify({
        'brand': label,
        'source': source,
        'image_url': image_url
    })

# API endpoint for price search
@app.route('/api/search', methods=['GET'])
def api_search():
    brand = request.args.get('brand', '')
    model = request.args.get('model', '')
    
    if not brand or not model:
        return jsonify({'error': 'Brand and model are required'}), 400
    
    query = f"{brand} {model}"
    products, best_store = search_products_real_time(query, brand)
    
    return jsonify({
        'products': products,
        'bestStore': best_store
    })

# ============ USER AUTHENTICATION ENDPOINTS ============

@app.route('/api/register', methods=['POST'])
def api_register():
    data = request.json
    
    if not data.get('name') or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Name, email and password required'}), 400
    
    existing_user = User.query.filter_by(email=data['email']).first()
    if existing_user:
        return jsonify({'error': 'Email already registered'}), 400
    
    new_user = User(
        name=data['name'],
        email=data['email'],
        password=data['password']
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'user': new_user.to_dict()
    })

@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.json
    
    if not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email and password required'}), 400
    
    user = User.query.filter_by(email=data['email']).first()
    
    if not user:
        return jsonify({'error': 'Email not registered. Please sign up first.'}), 401
    
    if user.password != data['password']:
        return jsonify({'error': 'Invalid password'}), 401
    
    return jsonify({
        'success': True,
        'user': user.to_dict()
    })

# ============ CART ENDPOINTS ============

@app.route('/api/cart/<int:user_id>', methods=['GET'])
def api_get_cart(user_id):
    cart_items = CartItem.query.filter(CartItem.user_id == user_id).all()
    return jsonify({
        'items': [item.to_dict() for item in cart_items]
    })

@app.route('/api/cart/add', methods=['POST'])
def api_add_to_cart():
    data = request.json
    
    if not data.get('user_id'):
        return jsonify({'error': 'User ID required'}), 400
    
    # Check if item already in cart
    existing = CartItem.query.filter_by(
        user_id=data['user_id'],
        product_id=data['product_id']
    ).first()
    
    if existing:
        existing.quantity += data.get('quantity', 1)
        db.session.commit()
        return jsonify({'success': True, 'item': existing.to_dict()})
    
    # Create new cart item with image
    new_item = CartItem(
        user_id=data['user_id'],
        product_id=data['product_id'],
        store=data['store'],
        title=data['title'],
        price=data['price'],
        price_value=data['price_value'],
        rating=data.get('rating', 0),
        image=data.get('image', ''),  # Store the image URL
        link=data.get('link', ''),
        quantity=data.get('quantity', 1)
    )
    
    db.session.add(new_item)
    db.session.commit()
    
    return jsonify({'success': True, 'item': new_item.to_dict()})

@app.route('/api/cart/update/<int:item_id>', methods=['PUT'])
def api_update_cart(item_id):
    data = request.json
    item = CartItem.query.get(item_id)
    
    if not item:
        return jsonify({'error': 'Item not found'}), 404
    
    item.quantity = data.get('quantity', item.quantity)
    db.session.commit()
    
    return jsonify({'success': True, 'item': item.to_dict()})

@app.route('/api/cart/remove/<int:item_id>', methods=['DELETE'])
def api_remove_from_cart(item_id):
    item = CartItem.query.get(item_id)
    
    if not item:
        return jsonify({'error': 'Item not found'}), 404
    
    db.session.delete(item)
    db.session.commit()
    
    return jsonify({'success': True})

@app.route('/api/cart/clear/<int:user_id>', methods=['DELETE'])
def api_clear_cart(user_id):
    CartItem.query.filter(CartItem.user_id == user_id).delete()
    db.session.commit()
    return jsonify({'success': True})

# ============ WISHLIST ENDPOINTS ============

@app.route('/api/wishlist/<int:user_id>', methods=['GET'])
def api_get_wishlist(user_id):
    try:
        wishlist = WishlistItem.query.filter(WishlistItem.user_id == user_id).all()
        return jsonify({
            'items': [item.to_dict() for item in wishlist]
        })
    except Exception as e:
        print(f"Error fetching wishlist: {e}")
        return jsonify({'items': []}), 200

@app.route('/api/wishlist/add', methods=['POST'])
def api_add_to_wishlist():
    data = request.json
    
    if not data.get('user_id'):
        return jsonify({'error': 'User ID required'}), 400
    
    # Check if already in wishlist
    existing = WishlistItem.query.filter_by(
        user_id=data['user_id'],
        product_id=data['product_id']
    ).first()
    
    if existing:
        return jsonify({'error': 'Item already in wishlist'}), 400
    
    # Create new wishlist item with image
    new_item = WishlistItem(
        user_id=data['user_id'],
        product_id=data['product_id'],
        store=data['store'],
        title=data['title'],
        price=data['price'],
        price_value=data['price_value'],
        rating=data.get('rating', 0),
        image=data.get('image', ''),  # Store the image URL
        link=data.get('link', '')
    )
    
    db.session.add(new_item)
    db.session.commit()
    
    return jsonify({'success': True, 'item': new_item.to_dict()})

@app.route('/api/wishlist/remove/<int:item_id>', methods=['DELETE'])
def api_remove_from_wishlist(item_id):
    item = WishlistItem.query.get(item_id)
    
    if not item:
        return jsonify({'error': 'Item not found'}), 404
    
    db.session.delete(item)
    db.session.commit()
    
    return jsonify({'success': True})

# ============ SEARCH HISTORY ENDPOINTS ============

@app.route('/api/search/history/<int:user_id>', methods=['GET'])
def api_get_search_history(user_id):
    try:
        history = SearchHistory.query.filter(SearchHistory.user_id == user_id).order_by(SearchHistory.searched_at.desc()).limit(20).all()
        return jsonify({
            'history': [h.to_dict() for h in history]
        })
    except Exception as e:
        print(f"Error fetching search history: {e}")
        return jsonify({'history': []}), 200

@app.route('/api/search/save', methods=['POST'])
def api_save_search():
    try:
        data = request.json
        
        if not data.get('user_id'):
            return jsonify({'error': 'User ID required'}), 400
        
        new_search = SearchHistory(
            user_id=data['user_id'],
            brand=data.get('brand'),
            model=data.get('model'),
            query=data.get('query')
        )
        
        db.session.add(new_search)
        db.session.commit()
        
        return jsonify({'success': True})
    except Exception as e:
        print(f"Error saving search: {e}")
        return jsonify({'error': str(e)}), 500

# ============ USER SAVINGS ENDPOINT ============

@app.route('/api/user/savings/<int:user_id>', methods=['GET'])
def api_user_savings(user_id):
    """Calculate real savings based on price comparisons"""
    try:
        # Get user's search history
        searches = SearchHistory.query.filter(SearchHistory.user_id == user_id).all()
        
        total_savings = 0
        products_compared = []
        
        for search in searches[-10:]:  # Last 10 searches
            if search.brand and search.model:
                query = f"{search.brand} {search.model}"
                # Get current prices for this product
                products, _ = serp_search_products(query)
                
                if products and len(products) > 1:
                    # Find lowest and average price
                    prices = [p.get('price_value', 0) for p in products if p.get('price_value')]
                    if len(prices) > 1:
                        lowest = min(prices)
                        avg = sum(prices) / len(prices)
                        # Potential savings if they bought at lowest price
                        savings = avg - lowest
                        total_savings += savings
        
        return jsonify({
            'success': True,
            'total_savings': round(total_savings)
        })
        
    except Exception as e:
        print(f"Error calculating savings: {e}")
        return jsonify({
            'success': False,
            'total_savings': 0
        }), 200

# ============ RECOMMENDATION ENDPOINT ============

@app.route('/api/recommendations', methods=['GET'])
def api_recommendations():
    """Get product recommendations based on category and price range"""
    category = request.args.get('category', '').lower()
    min_price = request.args.get('min_price', '0')
    max_price = request.args.get('max_price', '0')
    
    if not category:
        return jsonify({'error': 'Category is required'}), 400
    
    try:
        min_price = int(min_price) if min_price else 0
        max_price = int(max_price) if max_price else 1000000
    except ValueError:
        return jsonify({'error': 'Invalid price values'}), 400
    
    if min_price >= max_price:
        return jsonify({'error': 'Min price must be less than max price'}), 400
    
    recommendations = get_recommendations(category, min_price, max_price)
    
    return jsonify({
        'category': category,
        'min_price': min_price,
        'max_price': max_price,
        'recommendations': recommendations
    })
    
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)