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
        data = request.get_json()
        student_id = data.get('student_id')
        event_id = data.get('event_id')

        if not student_id or not event_id:
            return {'error': 'student_id and event_id are required'}, 400

        conn = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Check if already registered
            cursor.execute("""
                SELECT registration_id FROM registration
                WHERE student_id = %s AND event_id = %s AND status = 'active'
            """, (student_id, event_id))
            existing = cursor.fetchone()
            if existing:
                return {'message': 'Already registered for this event'}, 200

            # Register the student
            cursor.execute("""
                INSERT INTO registration (student_id, event_id, status)
                VALUES (%s, %s, 'active')
                RETURNING registration_id
            """, (student_id, event_id))
            registration_id = cursor.fetchone()[0]

            # Decrease available slots in event table
            cursor.execute("""
                UPDATE event SET slots = slots - 1
                WHERE event_id = %s AND slots > 0
            """, (event_id,))
            if cursor.rowcount == 0:
                conn.rollback()
                return {'error': 'No available slots'}, 400

            conn.commit()

            return {
                'message': 'Registration successful',
                'registration_id': registration_id
            }, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': f'Registration failed: {str(e)}'}, 500

        finally:
            if conn:
                conn.close()


class RegdUpcomingEventsAPI(Resource):
    def get(self, student_id):
        if not student_id:
            return {'error': 'Student ID is required'}, 400
        conn = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 1: Get student_id from user_id
           

            # Step 2: Get today's date
            today = datetime.now()

            # Step 3: Fetch upcoming registered events
            cursor.execute("""
                SELECT e.title, e.start_datetime, e.end_datetime, e.slots, e.status
                FROM registration r
                JOIN event e ON r.event_id = e.event_id
                WHERE r.student_id = %s AND e.start_datetime >= %s
                ORDER BY e.start_datetime
            """, (student_id, today))

            events = cursor.fetchall()
            cursor.close()

            result = []
            for row in events:
                result.append({
                    'title': row[0],
                    'start_datetime': row[1].isoformat(),
                    'end_datetime': row[2].isoformat(),
                    'slots': row[3],
                    'status': row[4]
                })

            return {'upcoming_events': result}, 200

        except Exception as e:
            return {'error': f'Failed to fetch events: {str(e)}'}, 500

        finally:
            if conn:
                conn.close()

    
class ShowPastEventsAPI(Resource):
    def get(self,student_id):
        if not student_id:
            return{"error":"student_id is required"},400
        conn = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()
            today=datetime.now()
            
            cursor.execute("""
                SELECT e.event_id, e.title, e.start_datetime, e.end_datetime, e.poster_url
                FROM registration r
                JOIN event e ON r.event_id = e.event_id
                WHERE r.student_id = %s AND e.end_datetime < %s
            """, (student_id,today))
            
            rows = cursor.fetchall()
            cursor.close()

            past_events = [
                {
                    "event_id": row[0],
                    "title": row[1],
                    "start_datetime": str(row[2]),
                    "end_datetime": str(row[3]),
                    "poster_url": row[4]
                } for row in rows
            ]

            return {"past_events": past_events}, 200

        except Exception as e:
            return {'error': str(e)}, 500


      
    
class UnregdEventsAPI(Resource):
    def get(self):
        data = request.get_json()
        student_id = data.get('student_id')
        event_id = data.get('event_id')

        if not student_id or not event_id:
            return {'error': 'student_id and event_id are required'}, 400

        conn = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 1: Check if registration exists and is active
            cursor.execute("""
                SELECT registration_id FROM registration
                WHERE student_id = %s AND event_id = %s AND status = 'active'
            """, (student_id, event_id))
            reg = cursor.fetchone()

            if not reg:
                return {'message': 'No active registration found for this event'}, 404

            registration_id = reg[0]

            # Step 2: Mark the registration inactive
            cursor.execute("""
                UPDATE registration
                SET status = 'inactive'
                WHERE registration_id = %s
            """, (registration_id,))

            # Step 3: Increase the event slot by 1
            cursor.execute("""
                UPDATE events
                SET slots = slots + 1
                WHERE event_id = %s
            """, (event_id,))

            conn.commit()

            return {'message': 'Unregistration successful'}, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': f'Unregistration failed: {str(e)}'}, 500

        finally:
            if conn:
                conn.close()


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
    def get(self, event_id):
        try:
            if not event_id:
                return {'error': 'event_id is required as query param'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            
            cursor.execute("SELECT created_by FROM event WHERE event_id = %s", (event_id,))
            admin_result = cursor.fetchone()

            if not admin_result:
                return {'error': 'Event not found'}, 404

            admin_id = admin_result[0]
            


            
            cursor.execute("SELECT phone FROM college_admin WHERE admin_id = %s AND status = 'approved'", (admin_id,))
            phone_result = cursor.fetchone()

            if not phone_result:
                return {'error': 'Admin not approved or not found'}, 404

            phone = phone_result[0]

            

            
            cursor.execute("""
                SELECT email FROM users 
                WHERE role = 'college_admin' AND reference_id = %s AND status = 'active'
            """, (admin_id,))
            email_result = cursor.fetchone()

            
            cursor.close()

            if not email_result:
                return {'error': 'Admin email not found'}, 404

            email = email_result[0]
            


            return {
                'email': email,
                'phone': phone
            }, 200

        except Exception as e:
            return {'error': str(e)}, 500






