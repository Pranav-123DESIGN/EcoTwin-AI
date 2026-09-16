import os
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker
from app.config import settings
import pymysql

Base = declarative_base()

def get_engine():
    # Attempt MySQL first
    mysql_url = settings.DATABASE_URL
    try:
        # Check if database exists, create if not
        # Parse connection string for host, user, password, port
        db_name = "ecotwin_ai"
        server_conn = pymysql.connect(
            host="localhost",
            user="root",
            password="",
            port=3306,
            connect_timeout=3
        )
        with server_conn.cursor() as cursor:
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
        server_conn.close()
        
        engine = create_engine(mysql_url, pool_pre_ping=True)
        # Test connection
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print("Connected successfully to MySQL database 'ecotwin_ai'")
        return engine
    except Exception as e:
        print(f"Warning: MySQL connection failed ({e}). Falling back to SQLite database at {settings.SQLITE_FALLBACK_URL}")
        engine = create_engine(settings.SQLITE_FALLBACK_URL, connect_args={"check_same_thread": False})
        return engine

engine = get_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    # Create all tables
    import app.models  # Ensure all models are loaded
    Base.metadata.create_all(bind=engine)
    print("Database tables verified/created successfully.")
