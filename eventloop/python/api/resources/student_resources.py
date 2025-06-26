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
        year=data.get('year')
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
                INSERT INTO student (phone, address, gender, city, state, pincode, year)
                VALUES (%s, %s, %s, %s, %s, %s, %s) RETURNING student_id
            """, (phone, address, gender, city, state, pincode, year))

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
           
            cursor.execute("""
                SELECT registration_id FROM registration
                WHERE student_id = %s AND event_id = %s AND status = 'inactive'
            """, (student_id, event_id))
            inactive_row = cursor.fetchone()
 
            cursor.execute("SELECT slots FROM event WHERE event_id = %s", (event_id,))
            event_row = cursor.fetchone()
            if not event_row:
                return {'error': 'Event not found'}, 404
           
            if inactive_row:
                # Re-activate existing registration
                registration_id = inactive_row[0]
                cursor.execute("""
                    UPDATE registration
                    SET status = 'active'
                    WHERE registration_id = %s
                """, (registration_id,))
            else:
                # New registration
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
                SELECT e.event_id, e.poster_url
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
                    'event_id': row[0],
                    'poster_url':row[1] 
            })
 
            return {'upcoming_events': result}, 200
 
        except Exception as e:
            return {'error': f'Failed to fetch events: {str(e)}'}, 500
 
        finally:
            if conn:
                conn.close()
 
 
    

class ShowPastEventsAPI(Resource):
    def get(self, student_id):
        if not student_id:
            return {"error": "student_id is required"}, 400

        conn = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()
            today = datetime.now()

            cursor.execute("""
                SELECT e.event_id, e.title, e.start_datetime, e.end_datetime, e.tags, e.created_by
                FROM registration r
                JOIN event e ON r.event_id = e.event_id
                WHERE r.student_id = %s
                  AND e.end_datetime < %s
                  AND e.status = 'active'
            """, (student_id, today))

            rows = cursor.fetchall()
            cursor.close()

            past_events = [
                {
                    "event_id": row[0],
                    "title": row[1],
                    "start_datetime": str(row[2]),
                    "end_datetime": str(row[3]),
                    "tags": row[4],
                    "created_by": row[5]
                } for row in rows
            ]

            return {"past_events": past_events}, 200

        except Exception as e:
            return {'error': str(e)}, 500

 

      
    
class UnregdEventsAPI(Resource):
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

            cursor.execute("""
                SELECT registration_id FROM registration
                WHERE student_id = %s AND event_id = %s AND status = 'active'
            """, (student_id, event_id))
            reg = cursor.fetchone()

            if not reg:
                return {'message': 'No active registration found for this event'}, 404

            registration_id = reg[0]

            cursor.execute("""
                UPDATE registration
                SET status = 'inactive'
                WHERE registration_id = %s
            """, (registration_id,))

            cursor.execute("""
                UPDATE event
                SET slots = slots + 1
                WHERE event_id = %s
            """, (event_id,))

            conn.commit()

            return {'message': 'Unregistration successful',
                    'registration_id':registration_id}, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': f'Unregistration failed: {str(e)}'}, 500

        finally:
            if conn:
                conn.close()

class EditStudentAPI(Resource):
    def put(self, user_id):
        conn = None
        try:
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
            year=data.get('year')

            if not user_id:
                return {'error': 'User ID is required'}, 400

            # Step 1: Get student_id from users table using user_id
            cursor.execute("""
                SELECT reference_id FROM users 
                WHERE user_id = %s AND role = 'student'
            """, (user_id,))
            row = cursor.fetchone()

            if not row:
                return {'error': 'Student user not found'}, 404

            student_id = row[0]

            # Step 2: Check if student exists
            cursor.execute("SELECT * FROM student WHERE student_id = %s", (student_id,))
            if not cursor.fetchone():
                return {'error': 'Student record not found'}, 404

            # Step 3: Update student table
            cursor.execute("""
                UPDATE student SET
                    phone = %s,
                    address = %s,
                    gender = %s,
                    city = %s,
                    state = %s,
                    pincode = %s,
                    year=%s
                WHERE student_id = %s
            """, (phone, address, gender, city, state, pincode, year, student_id))

            # Step 4: Update users table
            cursor.execute("""
                UPDATE users SET
                    name = %s,
                    email = %s,
                    password = %s
                WHERE user_id = %s
            """, (name, email, password, user_id))

            conn.commit()
            return {'message': 'Student updated successfully'}, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': str(e)}, 500

        finally:
            if conn:
                conn.close()


    
class ViewContactAPI(Resource):
    def get(self, event_id):
        try:
            if not event_id:
                return {'error': 'event_id is required as query param'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Check if event exists and is active
            cursor.execute("SELECT created_by FROM event WHERE event_id = %s AND status = 'active'", (event_id,))
            admin_result = cursor.fetchone()

            if not admin_result:
                return {'error': 'Active event not found'}, 404

            admin_id = admin_result[0]

            # Get admin's phone number if approved
            cursor.execute("SELECT phone FROM college_admin WHERE admin_id = %s AND status = 'active'", (admin_id,))
            phone_result = cursor.fetchone()

            if not phone_result:
                return {'error': 'Admin not approved or not found'}, 404

            phone = phone_result[0]

            # Get admin's email from users table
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

class CheckRegistrationAPI(Resource):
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
 
            cursor.execute("""
                SELECT registration_id FROM registration
                WHERE student_id = %s AND event_id = %s AND status = 'active'
            """, (student_id, event_id))
           
            reg = cursor.fetchone()
           
            return {'registered': reg is not None}, 200
 
        except Exception as e:
            return {'error': f'Check registration failed: {str(e)}'}, 500
 
        finally:
            if conn:
                conn.close()
 
 