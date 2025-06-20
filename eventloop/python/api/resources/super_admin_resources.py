from flask_restful import Resource
import psycopg2
from config import DB_CONFIG
from flask import Flask, request

class ListCollegeAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            cursor.execute("SELECT college_id, name, location,  contact_email FROM college")
            rows = cursor.fetchall()
            cursor.close()

            colleges = []
            for row in rows:
                colleges.append({
                    "college_id": row[0],
                    "name": row[1],
                    "location": row[2],
                    "contact_email": row[3]
                })

            return {'colleges': colleges}, 200

        except Exception as e:
            return {'error': str(e)}, 500
        
class ManageUsersAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            #Fetch Students
            
            cursor.execute("""
                SELECT u.user_id, u.name, u.email, s.phone, s.city
                FROM users u
                JOIN student s ON u.reference_id = s.student_id
                WHERE u.role = 'student' AND u.status = 'active'
            """)
            student_rows = cursor.fetchall()

            students = [
                {
                    "user_id": row[0],
                    "name": row[1],
                    "email": row[2],
                    "phone": row[3],
                    "city": row[4]
                } for row in student_rows
            ]

            #Fetch College Admins
           
            cursor.execute("""
                SELECT u.user_id, u.name, u.email, ca.phone, ca.college_id, ca.status
                FROM users u
                JOIN college_admin ca ON u.reference_id = ca.admin_id
                WHERE u.role = 'college_admin' AND u.status = 'active'
            """)
            admin_rows = cursor.fetchall()

            college_admins = [
                {
                    "user_id": row[0],
                    "name": row[1],
                    "email": row[2],
                    "phone": row[3],
                    "college_id": row[4],
                    "status": row[5]
                } for row in admin_rows
            ]

            cursor.close()
            return {
                "students": students,
                "college_admins": college_admins
            }, 200

        except Exception as e:
            return {'error': str(e)}, 500

       
    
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
    def post(self):
        try:
            data = request.get_json()
            admin_id = data.get('admin_id')
            action = data.get('action') 

            if not admin_id or action not in ['approve', 'reject']:
                return {'error': 'Please provide admin_id and action as approve or reject'}, 400

            status = 'active' if action == 'approve' else 'inactive'

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

           
            cursor.execute("UPDATE college_admin SET status = %s WHERE admin_id = %s", (status, admin_id))
            conn.commit()
            cursor.close()

            return {'message': f'College admin {admin_id} has been {status}.'}, 200

        except Exception as e:
            return {'error': str(e)}, 500
        
class PieChartViewAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Count events by status
            cursor.execute("""
                SELECT 
                    COUNT(*) FILTER (WHERE status = 'active') AS conducted,
                    COUNT(*) FILTER (WHERE status = 'inactive') AS cancelled
                FROM event
            """)

            result = cursor.fetchone()
            cursor.close()
            conn.close()

            # Format the data for frontend chart
            data = [
                {"name": "Conducted Events", "value": result[0]},
                {"name": "Cancelled Events", "value": result[1]}
            ]

            return data, 200

        except Exception as e:
            return {"error": str(e)}, 500
