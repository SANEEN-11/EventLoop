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
        
class BarChartViewAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cur = conn.cursor()

            # Fetch user ages and gender
            cur.execute("SELECT year ,gender FROM  student WHERE year BETWEEN 1 AND 4")
            rows = cur.fetchall()

            # Categorize into age groups
            def get_year(year):
                if year == 1:
                    return "First Year"
                elif year == 2:
                    return "Second Year"
                elif year == 3:
                    return "Third Year"
                elif year == 4:
                    return "Fourth Year"
                return None

            # Initialize data
            stats = {
                "First Year": {"male": 0, "female": 0},
                "Second Year": {"male": 0, "female": 0},
                "Third Year": {"male": 0, "female": 0},
                "Fourth Year": {"male": 0, "female": 0},
            }

            for year, gender in rows:
                group = get_year(year)
                if group and gender.lower() in ["male", "female"]:
                    stats[group][gender.lower()] += 1

            # Format final result for frontend
            result = [{"year": group, "male": stats[group]["male"], "female": stats[group]["female"]} for group in stats]

            return (result)

        except Exception as e:
            return {"error": str(e)}, 500

        finally:
            if conn:
                cur.close()
                conn.close()

