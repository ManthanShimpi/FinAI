from pymongo import MongoClient
import os
import certifi
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

if "mongodb.net" in MONGO_URI:
    client = MongoClient(MONGO_URI, tlsCAFile=certifi.where())
else:
    client = MongoClient(MONGO_URI)

# Expose the db object directly
db = client["finai_db"]

def get_db():
    return db
