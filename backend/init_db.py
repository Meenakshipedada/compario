# init_db.py
from app import app, db
from database_config import User, CartItem, WishlistItem, SearchHistory

def init_database():
    """Initialize database and create tables"""
    with app.app_context():
        print("📦 Creating database tables...")
        db.create_all()
        print("✅ Database tables created successfully!")
        
        # Create a test user
        create_test_user()

def create_test_user():
    """Create a test user for development"""
    try:
        test_user = User.query.filter_by(email='test@compario.com').first()
        if not test_user:
            new_user = User(
                name='Test User',
                email='test@compario.com',
                password='test123'
            )
            db.session.add(new_user)
            db.session.commit()
            print("✅ Test user created: test@compario.com / test123")
        else:
            print("ℹ️ Test user already exists")
    except Exception as e:
        print(f"❌ Error creating test user: {e}")

def drop_database():
    """Drop all tables (CAUTION: This deletes all data!)"""
    with app.app_context():
        confirm = input("⚠️  This will DELETE ALL DATA! Type 'yes' to confirm: ")
        if confirm == 'yes':
            db.drop_all()
            print("✅ All tables dropped")
        else:
            print("❌ Operation cancelled")

if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == '--drop':
        drop_database()
    else:
        init_database()