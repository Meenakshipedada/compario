# database_config.py
import os
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# Initialize SQLAlchemy
db = SQLAlchemy()

# Database configuration from .env
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', '')
DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_PORT = os.getenv('DB_PORT', '3306')
DB_NAME = os.getenv('DB_NAME', 'compario_db')

# Connection string
SQLALCHEMY_DATABASE_URI = f'mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}'

# ============ DATABASE MODELS ============

class User(db.Model):
    """Users table"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False, index=True)
    password = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    cart_items = db.relationship('CartItem', backref='user', lazy=True, cascade='all, delete-orphan')
    wishlist_items = db.relationship('WishlistItem', backref='user', lazy=True, cascade='all, delete-orphan')
    search_history = db.relationship('SearchHistory', backref='user', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }

class CartItem(db.Model):
    """Cart items table"""
    __tablename__ = 'cart_items'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    product_id = db.Column(db.String(100), nullable=False)
    store = db.Column(db.String(100), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    price = db.Column(db.String(50))
    price_value = db.Column(db.Integer, nullable=False)
    rating = db.Column(db.Float, default=0)
    image = db.Column(db.String(500))
    link = db.Column(db.String(500))
    quantity = db.Column(db.Integer, default=1)
    added_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'product_id': self.product_id,
            'store': self.store,
            'title': self.title,
            'price': self.price,
            'price_value': self.price_value,
            'rating': self.rating,
            'image': self.image,
            'link': self.link,
            'quantity': self.quantity,
            'added_at': self.added_at.strftime('%Y-%m-%d %H:%M:%S') if self.added_at else None
        }

class WishlistItem(db.Model):
    """Wishlist items table"""
    __tablename__ = 'wishlist_items'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    product_id = db.Column(db.String(100), nullable=False)
    store = db.Column(db.String(100), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    price = db.Column(db.String(50))
    price_value = db.Column(db.Integer, nullable=False)
    rating = db.Column(db.Float, default=0)
    image = db.Column(db.String(500))
    link = db.Column(db.String(500))
    added_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'product_id': self.product_id,
            'store': self.store,
            'title': self.title,
            'price': self.price,
            'price_value': self.price_value,
            'rating': self.rating,
            'image': self.image,
            'link': self.link,
            'added_at': self.added_at.strftime('%Y-%m-%d %H:%M:%S') if self.added_at else None
        }

class SearchHistory(db.Model):
    """Search history table"""
    __tablename__ = 'search_history'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    brand = db.Column(db.String(100))
    model = db.Column(db.String(100))
    query = db.Column(db.String(200))
    searched_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'brand': self.brand,
            'model': self.model,
            'query': self.query,
            'searched_at': self.searched_at.strftime('%Y-%m-%d %H:%M:%S') if self.searched_at else None
        }