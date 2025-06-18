from flask_restful import Resource
import psycopg2
from config import DB_CONFIG
from flask import Flask, request
from datetime import datetime

class RegisterStudentAPI(Resource):
    def post(self):
        data = request.get_json()

        # Extract fields
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        role = data.get('role')
        phone = data.get('phone')
        address = data.get('address')
        gender = data.get('gender')
        city = data.get('city')
        state = data.get('state')  # fixed the missing key
        pincode = data.get('pincode')

        # Validate required fields
        if not all([name, email, password]):
            return {'error': 'name, email, and password are required'}, 400

        created_at = datetime.now()
        status = 'active'

        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Check for existing email
            cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
            if cursor.fetchone():
                return {'error': 'Email already registered'}, 409

            # Insert into student table
            cursor.execute("""
                INSERT INTO student (phone, address, gender, city, state, pincode)
                VALUES (%s, %s, %s, %s, %s, %s) RETURNING student_id
            """, (phone, address, gender, city, state, pincode))

            student_id = cursor.fetchone()[0]  # reference_id for users table

            # Insert into users table
            cursor.execute("""
                INSERT INTO users (name, email, password, role, reference_id, status, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (name, email, password, role, student_id, status, created_at))

            conn.commit()
            return {'message': 'Student signed up successfully'}, 201

        except Exception as e:
            return {'error': str(e)}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

class RegisterEventAPI(Resource):
    def post(self):
        return {"message": "Registered for event"}, 201

class RegdUpcomingEventsAPI(Resource):
    def get(self):
        return {"upcoming_events": []}, 200
    
class ShowPastEventsAPI(Resource):
    def get(self):
        return {"past_events": []}, 200
    
class UnregdEventsAPI(Resource):
    def get(self):
        return {"unregistered_events": []}, 200

class EditStudentAPI(Resource):
    def put(self, user_id):
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()

        data = request.get_json()

        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        phone = data.get('phone')
        address = data.get('address')
        gender = data.get('gender')
        city = data.get('city')
        state = data.get('state')
        pincode = data.get('pincode')

        if not user_id:
            return {'error': 'Student ID is required'}, 400

        cursor.execute("SELECT * FROM student WHERE student_id = %s", (user_id,))
        student = cursor.fetchone()

        if not student:
            return {'error': 'Student not found'}, 404

        cursor.execute("""
            UPDATE student SET
                phone = %s,
                address = %s,
                gender = %s,
                city = %s,
                state = %s,
                pincode = %s
            WHERE student_id = %s
        """, (phone, address, gender, city, state, pincode, user_id))

        cursor.execute("""
            UPDATE users SET
                name = %s,
                email = %s,
                password = %s
            WHERE reference_id = %s AND role = 'student'
        """, (name, email, password, user_id))

        conn.commit()
        cursor.close()
        conn.close()

        return {'message': 'Student updated successfully'}, 200

    
class ViewContactAPI(Resource):
    def get(self):
        event_id = request.args.get('event_id')
        return {
            "event_id": event_id,
            "organizer_contact": {
                "name": "Organizer Name",
                "email": "organizer@example.com",
                "phone": "1234567890"
            }
        }, 200





