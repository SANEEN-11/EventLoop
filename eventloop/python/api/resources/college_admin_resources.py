from flask_restful import Resource
import psycopg2
from config import DB_CONFIG
from flask import Flask, request

class CreateEventAPI(Resource):
    def post(self):
        return {"message": "Event created"}, 201
    

class CollegeDashboardAPI(Resource):
    def get(self):
        return {"metrics": "Dashboard data"}, 200

class AdminEditEventsAPI(Resource):
    def put(self):
        event_id = request.args.get('event_id')
        updated_data = request.get_json()
        return {
            "message": f"Event {event_id} updated successfully",
            "updated_fields": updated_data
        }, 200

class AdminDeleteEventsAPI(Resource):
    def delete(self):
        event_id = request.args.get('event_id')
        return {
            "message": f"Event {event_id} deleted successfully"
        }, 200

class EditCollegeAdminAPI(Resource):
    def put(self, user_id):  # 👈 now user_id comes directly from the URL
        conn = None
        try:
            data = request.get_json()
            phone = data.get('phone')
            status = data.get('status')

            if not all([phone, status]):
                return {'error': 'Both phone and status are required'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Get reference_id from users table using user_id
            cursor.execute(
                "SELECT reference_id FROM users WHERE user_id = %s AND role = 'college_admin'",
                (user_id,)
            )
            row = cursor.fetchone()
            if not row:
                return {'error': 'No college_admin found for this user_id'}, 404

            admin_id = row[0]

            # Update college_admin table
            cursor.execute(
                "UPDATE college_admin SET phone = %s, status = %s WHERE admin_id = %s",
                (phone, status, admin_id)
            )

            if cursor.rowcount == 0:
                return {'error': 'Admin not found or no update made'}, 404

            conn.commit()
            cursor.close()

            return {'message': 'College admin updated successfully'}, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': str(e)}, 500

        finally:
            if conn:
                conn.close()

class ViewCollegeAdminAPI(Resource):from flask_restful import Resource

class RegisterCollegeAdmin(Resource):
    def post(self):
        
        conn = None
        try:
            data = request.get_json()

            name = data.get('name')
            email = data.get('email')
            password = data.get('password')
            phone = data.get('phone')
            college_name = data.get('college_name')

            print(name, email, password, phone, college_name)
            if not all([name, email, password, phone, college_name]):
                return {'error': 'All fields are required'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Get college_id from college_name
            cursor.execute("SELECT college_id FROM college WHERE name = %s", (college_name,))
            college_row = cursor.fetchone()
            if not college_row:
                return {'error': 'College name not found'}, 404

            college_id = college_row[0]
            print(college_id)
            # Check for duplicate email
            cursor.execute("SELECT 1 FROM users WHERE email = %s", (email,))
            if cursor.fetchone():
                return {'error': 'Email already registered'}, 409

            # Insert into college_admin table
            cursor.execute(
                "INSERT INTO college_admin (phone, college_id, status) VALUES (%s, %s, %s) RETURNING admin_id",
                (phone, college_id, 'pending')
            )
            admin_id = cursor.fetchone()[0]
            print(admin_id)

            # Insert into users table
            cursor.execute("""
                INSERT INTO users (name, email, password, role, reference_id, status, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, NOW()) RETURNING user_id
            """, (name, email, password, 'college_admin', admin_id, 'active'))

            user_id = cursor.fetchone()[0]

            conn.commit()
            cursor.close()

            return {
                "message": "College admin registered successfully",
                "admin_id": admin_id,
                "user_id": user_id
            }, 201

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': str(e)}, 500

        finally:
            if conn:
                conn.close()
