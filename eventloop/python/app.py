from flask import Flask
from flask_restful import Api
from api.urls import initialize_routes
from flask_cors import CORS

app = Flask(__name__)
api = Api(app)
CORS(app)  # Enable CORS for all routes

initialize_routes(api)

if __name__ == "__main__":
    app.run(debug=True)
