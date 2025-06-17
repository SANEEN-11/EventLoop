import psycopg2
from config import DB_CONFIG

#Test Line
try:
    conn = psycopg2.connect(**DB_CONFIG)
    cursor = conn.cursor()
    print("✅ Connected to the database successfully!")
    cursor.execute("SELECT version();")
    cursor.execute("SELECT location from users")
    print("PostgreSQL version:", cursor.fetchone())
except Exception as e:
    print("❌ Failed to connect:", e)
finally:
    if 'cursor' in locals(): cursor.close()
    if 'conn' in locals(): conn.close()
