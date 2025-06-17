from flask_restful import Resource
import psycopg2
from config import DB_CONFIG
from flask import Flask, request

class LoginAPI(Resource):
    def post(self):
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()

        data = request.get_json()
        name = data.get('name')
        password = data.get('password')

        if not name or not password:
            return ({'error': 'name and password are required'}), 400
    
        try:
            cursor.execute(
                "SELECT location, email FROM users WHERE name = %s AND password = %s", (name, password))
            result = cursor.fetchone()
            cursor.close()

            if result:
                return {'message': 'Login successful!', 'email': result[1]}, 200
            else:
                return {'error': 'Invalid credentials'}, 401
 
        except Exception as e:
            return {'error': str(e)}, 500

class LogoutAPI(Resource):
    def post(self):
        return {"message": "User logged out successfully"}, 200

class ViewProfileAPI(Resource):
    def get(self):
        user_id = request.args.get('user_id',)

        
        try:
            conn=psycopg2.connect(**DB_CONFIG)
            cursor=conn.cursor()
            cursor.execute("SELECT user_id,name,email,role FROM users WHERE user_id=%s",(user_id,))
            user=cursor.fetchone()
            
            if user:
                columns = [desc[0] for desc in cursor.description]
                user_dict = dict(zip(columns, user))
                return (user_dict), 200
            else:
                return {"message": "User not found"}, 404

        except Exception as e:
            return {"status": "fail", "message": str(e)}, 500

            
class EditProfileAPI(Resource):
    def put(self):
        return {"message": "Profile updated successfully"}, 200

class DeleteProfileAPI(Resource):
    def delete(self):
        return {"message": "Profile deleted successfully"}, 200

class ViewEventsAPI(Resource):
    def get(self):
        return {"events": []}, 200
    
class ListEventDetails(Resource):
    def get(self):
        return {"eventsdetails": []}, 200