from flask_restful import Resource
import psycopg2
from config import DB_CONFIG
from flask import Flask, request


class LoginAPI(Resource):
    def post(self):
        conn = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()
 
            data = request.get_json()
            email = data.get('email')
            password = data.get('password')
 
            if not email or not password:
                return {'error': 'Email and password are required'}, 400
 
            cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
            user = cursor.fetchone()
 
            if not user:
                return {'error': 'Invalid credentials'}, 401
 
            stored_password = user[3]
            if password != stored_password:
                return {'error': 'Invalid credentials'}, 401
 
            if user[6] == 'inactive':
                return {'error': 'Account is inactive'}, 403
 
            user_id = user[0]
            name = user[1]
            role = user[4]
            reference_id = user[5]
            phone = None
 
            if role == 'student':
                cursor.execute("SELECT phone FROM student WHERE student_id = %s", (reference_id,))
                result = cursor.fetchone()
                phone = result[0] if result else None
 
                return {
                    'message': 'Login successful',
                    'role': role,
                    'user_id': user_id,
                    'student_id': reference_id,
                    'name': name,
                    'email': email,
                    'phone': phone
                }, 200
 
            elif role == 'college_admin':
                cursor.execute("SELECT phone, college_id, status FROM college_admin WHERE admin_id = %s", (reference_id,))
                result = cursor.fetchone()
 
                if result:
                    phone, college_id, admin_status = result
                else:
                    return {'error': 'College admin not found'}, 404
 
                if admin_status != 'active':
                    return {'error': f'Your account is {admin_status}. Access denied.'}, 403
 
                return {
                    'message': 'Login successful',
                    'role': role,
                    'user_id': user_id,
                    'college_id': college_id,
                    'name': name,
                    'email': email,
                    'phone': phone
                }, 200
 
            elif role == 'superadmin':
                return {
                    'message': 'Login successful',
                    'role': role,
                    'user_id': user_id,
                    'super_admin_id': reference_id,
                    'name': name,
                    'email': email
                }, 200
 
            return {'error': 'Unknown role'}, 400
 
        except Exception as e:
            return {'error': str(e)}, 500
 
        finally:
            if conn:
                conn.close()

 
 

class LogoutAPI(Resource):
    def post(self):
        return {'message': 'Logout successful'}, 200


class ViewProfileAPI(Resource):
    def get(self, user_id):
        conn = None
        cursor = None
        try:
            if not user_id:
                return {'error': 'User ID is required'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 1: Get role and reference_id from users table
            cursor.execute("""
                SELECT role, name, email, reference_id,password
                FROM users
                WHERE user_id = %s
            """, (user_id,))
            user = cursor.fetchone()

            if not user:
                return {'error': 'User not found'}, 404

            role, name, email, reference_id, password = user

            if role == 'student':
                # Step 2a: Get student details
                cursor.execute("""
                    SELECT phone, address, gender, city, state, pincode,year
                    FROM student
                    WHERE student_id = %s
                """, (reference_id,))
                student = cursor.fetchone()

                if not student:
                    return {'error': 'Student profile not found'}, 404

                phone, address, gender, city, state, pincode,year = student

                return ({
                    'name': name,
                    'email': email,
                    'phone': phone,
                    'address': address,
                    'gender': gender,
                    'city': city,
                    'state': state,
                    'pincode': pincode,
                    'year of study': year,
                    'password': password
                })

            elif role == 'college_admin':
                # Step 2b: Get college admin details
                cursor.execute("""
                    SELECT phone
                    FROM college_admin
                    WHERE admin_id = %s
                """, (reference_id,))
                admin = cursor.fetchone()

                if not admin:
                    return {'error': 'College admin profile not found'}, 404

                phone = admin[0]

                return ({
                    'name': name,
                    'email': email,
                    'phone': phone,
                    'password': password
                })

            else:
                return {'error': 'Unsupported role'}, 400

        except Exception as e:
            return {'error': 'An internal error occurred: ' + str(e)}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

            

class ViewEventsAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Get all events with college name and location
            cursor.execute("""
                SELECT e.event_id, e.title, e.start_datetime, e.end_datetime,
                       e.description, e.slots, e.status, e.college_id,
                       c.name AS college_name, c.location
                FROM event e
                JOIN college c ON e.college_id = c.college_id
                ORDER BY e.start_datetime ASC
            """)
            events = cursor.fetchall()

            result = []
            for e in events:
                result.append({
                    'event_id': e[0],
                    'title': e[1],
                    'start_datetime': e[2].isoformat(),
                    'end_datetime': e[3].isoformat(),
                    'description': e[4],
                    'slots': e[5],
                    'status': e[6],
                    'college_id': e[7],
                    'college_name': e[8],
                    'college_location': e[9]
                })

            return {'events': result}, 200

        except Exception as e:
            return {'error': f'Failed to fetch events: {str(e)}'}, 500

        finally:
            if conn:
                conn.close()


       
    
class ListEventDetailsAPI(Resource):
    def get(self, event_id):
        if not event_id:
            return {'error': 'Event ID is required'}, 400

        conn = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Join event with college to get name and location
            cursor.execute("""
                SELECT e.title, e.start_datetime, e.end_datetime,
                       e.description, e.slots, e.status, e.college_id,
                       c.name AS college_name, c.location
                FROM event e
                JOIN college c ON e.college_id = c.college_id
                WHERE e.event_id = %s
            """, (event_id,))
            event = cursor.fetchone()
            cursor.close()

            if not event:
                return {'error': 'Event not found'}, 404

            return {
                'title': event[0],
                'start_datetime': event[1].isoformat(),
                'end_datetime': event[2].isoformat(),
                'description': event[3],
                'slots': event[4],
                'status': event[5],
                'college_id': event[6],
                'college_name': event[7],
                'college_location': event[8]
            }, 200

        except Exception as e:
            return {'error': f'Failed to fetch event: {str(e)}'}, 500

        finally:
            if conn:
                conn.close()

class RegisteredParticipantsAPI(Resource):
    def get(self, user_id, event_id):
        conn = None
        cursor = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 1: Get role and reference_id
            cursor.execute("SELECT role, reference_id FROM users WHERE user_id = %s", (user_id,))
            user = cursor.fetchone()

            if not user:
                return {'error': 'User not found'}, 404

            role, reference_id = user

            # Step 2: Restrict college_admin to their own event using created_by
            if role == 'college_admin':
                cursor.execute("""
                    SELECT event_id FROM event
                    WHERE event_id = %s AND created_by = %s
                """, (event_id, reference_id))
                event = cursor.fetchone()
                if not event:
                    return {'error': 'Unauthorized: This event was not created by you'}, 403

            elif role != 'superadmin':
                return {'error': 'Unauthorized: Only college_admin or superadmin allowed'}, 403

           # Step 3a: Fetch active participants
            cursor.execute("""
                SELECT u.name, u.email, s.phone
                FROM registration r
                JOIN student s ON r.student_id = s.student_id
                JOIN users u ON u.reference_id = s.student_id AND u.role = 'student'
                WHERE r.event_id = %s AND r.status = 'active'
            """, (event_id,))
            active_rows = cursor.fetchall()

            active = [{"name": name, "email": email, "phone": phone} for name, email, phone in active_rows]

            # Step 3b: Fetch inactive participants
            cursor.execute("""
                SELECT u.name, u.email, s.phone
                FROM registration r
                JOIN student s ON r.student_id = s.student_id
                JOIN users u ON u.reference_id = s.student_id AND u.role = 'student'
                WHERE r.event_id = %s AND r.status = 'inactive'
            """, (event_id,))
            inactive_rows = cursor.fetchall()

            inactive = [{"name": name, "email": email, "phone": phone} for name, email, phone in inactive_rows]

            return ({
                "active": active,
                "inactive": inactive
            })

        except Exception as e:
            return {'error': f'Internal server error: {str(e)}'}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()
