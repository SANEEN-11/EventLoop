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
    def put(self, event_id):
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        # Get the event_id from query parameters (e.g., /edit-event?event_id=123)
       
 
        # Get the updated data sent from the frontend in JSON format
        data = request.get_json()
 
        # Extract individual fields from the request data
        title = data.get('title')                     # New title of the event
        description = data.get('description')         # New description
        start_datetime = data.get('start_datetime')   # New start date & time
        end_datetime = data.get('end_datetime')       # New end date & time
        slots = data.get('slots')                     # New number of available slots
        poster_url = data.get('poster_url')           # New image/poster URL
        tags = data.get('tags')                       # Updated tags (e.g., categories)
 
        # Check if event_id was provided
        if not event_id:
            return {'error': 'Event ID is required'}, 400
 
        # Check if the event with the given ID exists in the database
        cursor.execute("SELECT * FROM event WHERE event_id = %s", (event_id,))
        event = cursor.fetchone()
 
        # If the event doesn't exist, return an error
        if not event:
            return {'error': 'Event not found'}, 404
 
        # Update the event details with the provided data
        cursor.execute("""
            UPDATE event
            SET title = %s,
                description = %s,
                start_datetime = %s,
                end_datetime = %s,
                slots = %s,
                poster_url = %s,
                tags = %s
            WHERE event_id = %s
        """, (
            title, description, start_datetime, end_datetime,
            slots, poster_url, tags, event_id
        ))
 
        # Save the changes to the database
        conn.commit()
 
        # Return success response
        return {'message': 'Event updated successfully'}, 200

class AdminDeleteEventsAPI(Resource):
    def delete(self):
        event_id = request.args.get('event_id')
        return {
            "message": f"Event {event_id} deleted successfully"
        }, 200

class EditCollegeAdminAPI(Resource):
    
    def put(self, admin_id):
        conn = None
        cursor = None
        try:
            data = request.get_json()
            name = data.get('name')
            password = data.get('password')
            email = data.get('email')
            phone=data.get('phone')

            if not all([name, password, email]):
                return {'error': 'All fields (name, password, email) are required'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 1: Get user_id from users table using reference_id = admin_id
            cursor.execute(
                "SELECT user_id FROM users WHERE reference_id = %s AND role = 'college_admin'",
                (admin_id,)
            )
            row = cursor.fetchone()
            if not row:
                return {'error': 'No user found for this admin_id'}, 404

            user_id = row[0]

            # Step 2: Update users table with name, email, password
            cursor.execute(
                """
                UPDATE users 
                SET name = %s, email = %s, password = %s 
                WHERE user_id = %s
                """,
                (name, email, password, user_id)
            )

            # Step 3: Update college_admin table password
            cursor.execute(
                """
                UPDATE college_admin 
                SET phone = %s 
                WHERE admin_id = %s
                """,
                (phone, admin_id)
            )

            conn.commit()
            return {'message': 'College admin user and password updated successfully'}, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': 'An internal error occurred: ' + str(e)}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

      

class ViewCollegeAdminAPI(Resource):
    def get(self):
        return {"metrics": "Dashboard data"}, 200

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
