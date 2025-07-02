import os
from dotenv import load_dotenv

load_dotenv()

DB_CONFIG = {
    "host": os.getenv("HOST"),
    "port": os.getenv("PORT"),
    "dbname": os.getenv("DBNAME"),
    "user": os.getenv("DB_USERNAME"),
    "password": os.getenv("PASSWORD")
}
####
####