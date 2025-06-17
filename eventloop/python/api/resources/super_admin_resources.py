from flask_restful import Resource
import psycopg2
from config import DB_CONFIG
from flask import Flask, request

class ListCollegeAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            cursor.execute("SELECT college_id, name, location, created_on, status FROM college")
            rows = cursor.fetchall()
            cursor.close()

            colleges = []
            for row in rows:
                colleges.append({
                    "college_id": row[0],
                    "name": row[1],
                    "location": row[2],
                    "created_on": str(row[3]),
                    "status": row[4]
                })

            return {'colleges': colleges}, 200

        except Exception as e:
            return {'error': str(e)}, 500
        
class ManageUsersAPI(Resource):
    def get(self):
        return {"users": []}, 200
    
class SuperAdminDashboardAPI(Resource):
    def get(self):
        return {"dashboard": "SuperAdmin data"}, 200

class AddCollegeAPI(Resource):
    def post(self):
        return {"message": "College added successfully"}, 201

class DeleteCollegeAPI(Resource):
    def delete(self):
        return {"message": "College deleted successfully"}, 200

class DeleteAdmin_StudentsAPI(Resource):
    def delete(self):
        return {"message": "User deleted successfully"}, 200

class CollegeAdminApprovalAPI(Resource):
    def put(self):
        return {"message": "Admin approval status updated"}, 200
