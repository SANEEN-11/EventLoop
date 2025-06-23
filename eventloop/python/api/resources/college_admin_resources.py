from flask_restful import Resource
import psycopg2
import psycopg2.extras
from config import DB_CONFIG
from flask import Flask, request
from datetime import datetime
from psycopg2.extras import DictCursor



class CreateEventAPI(Resource):
    def post(self):
        try:
            
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            
            data = request.get_json()

            
            required_fields = ['title', 'start_datetime', 'end_datetime', 'created_by', 'college_id']
            for field in required_fields:
                if not data.get(field):
                    return {'error': f'{field} is required'}, 400

           
            title = data['title']
            start_datetime = data['start_datetime']
            end_datetime = data['end_datetime']
            description = data.get('description')
            tags = data.get('tags')           
            slots = data.get('slots')
            poster_url = data.get('poster_url')
            created_by = data['created_by']
            college_id = data['college_id']

            
            cursor.execute("""
                INSERT INTO event (
                    title, start_datetime, end_datetime, description,
                    tags, slots, poster_url, created_by, college_id
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING event_id
            """, (
                title, start_datetime, end_datetime, description,
                tags, slots, poster_url, created_by, college_id
            ))

            event_id = cursor.fetchone()[0]
            conn.commit()
            cursor.close()

            return {
                'message': 'Event created successfully',
                'event_id': event_id
            }, 201

        except Exception as e:
            return {'error': str(e)}, 500

 
    

class CollegeDashboardAPI(Resource):
    def get(self, user_id):
        if not user_id:
            return {'error': 'User ID is required'}, 400

        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor(cursor_factory=DictCursor)

        try:
            # Check if user exists and is a college admin
            cursor.execute("SELECT * FROM users WHERE user_id = %s", (user_id,))
            user = cursor.fetchone()

            if not user or user['role'] != 'college_admin':
                return {'error': 'Unauthorized access'}, 403

            # Get college admin details
            cursor.execute("SELECT * FROM college_admin WHERE admin_id = %s", (user['reference_id'],))
            admin = cursor.fetchone()

            if not admin:
                return {'error': 'College admin not found'}, 404

            # Fetch all events created by this admin
            cursor.execute("""
                SELECT event_id, title, start_datetime, status
                FROM event
                WHERE created_by = %s
                ORDER BY start_datetime DESC
            """, (user_id,))
            all_events = cursor.fetchall()

            now = datetime.now()
            total_events = len(all_events)
            upcoming_events = 0
            past_events = 0

            event_list = []
            for event in all_events:
                event_id = event['event_id']
                title = event['title']
                status = event['status']

                # Ensure datetime is parsed correctly
                start_dt = event['start_datetime']
                if isinstance(start_dt, str):
                    start_dt = datetime.fromisoformat(start_dt)

                date = start_dt.strftime('%d/%m/%Y')

                
                if start_dt > now:
                    upcoming_events += 1
                else:
                    past_events += 1

                event_list.append({
                    'event_id': event_id,
                    'title': title,
                    'date': date,
                    'status': status
                })

            return {
                'college_id': admin['college_id'],
                'total_events': total_events,
                'upcoming_events': upcoming_events,
                'past_events': past_events,
                'events': event_list
            }, 200

        except Exception as e:
            return {'error': f'Internal server error: {str(e)}'}, 500

        finally:
            cursor.close()
            conn.close()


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
    def delete(self, event_id):
       
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()

        
        if not event_id:
            return {'error': 'Event ID is required'}, 400

       
        cursor.execute("SELECT * FROM event WHERE event_id = %s", (event_id,))
        event = cursor.fetchone()
      
        if not event:
            return {'error': 'Event not found'}, 404
        
        cursor.execute("UPDATE event SET status = 'inactive' WHERE event_id = %s", (event_id,))       
        conn.commit()        
        return {'message': 'Event deleted successfully'}, 200
    
class EditCollegeAdminAPI(Resource):
    
    def put(self, user_id):   
        conn = None
        cursor = None
        try:
            data = request.get_json()
            name = data.get('name')
            password = data.get('password')
            email = data.get('email')
            phone = data.get('phone')

            if not all([name, password, email, phone]):
                return {'error': 'All fields (name, password, email, phone) are required'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 1: Get reference_id from users table using user_id
            cursor.execute(
                "SELECT reference_id FROM users WHERE user_id = %s AND role = 'college_admin'",
                (user_id,)
            )
            row = cursor.fetchone()
            if not row:
                return {'error': 'No college_admin found for this user_id'}, 404

            reference_id = row[0]

            # Step 2: Update users table
            cursor.execute(
                """
                UPDATE users 
                SET name = %s, email = %s, password = %s 
                WHERE user_id = %s
                """,
                (name, email, password, user_id)
            )

            # Step 3: Update college_admin table using reference_id
            cursor.execute(
                """
                UPDATE college_admin 
                SET phone = %s 
                WHERE admin_id = %s
                """,
                (phone, reference_id)
            )

            conn.commit()
            return {'message': 'College admin details updated successfully'}, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': 'An internal error occurred: ' + str(e)}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

class CollegeAdminViewEventsAPI(Resource):
    def get(self, college_id):
        if not college_id:
            return {'error': 'College ID is required'}, 400

        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Get all events for the given college_id
            cursor.execute("""
                SELECT event_id, title, start_datetime, end_datetime,
                       description, slots, status
                FROM event
                WHERE college_id = %s
                ORDER BY start_datetime ASC
            """, (college_id,))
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
                    'status': e[6]
                })

            return {'events': result}, 200

        except Exception as e:
            return {'error': f'Failed to fetch events: {str(e)}'}, 500

        finally:
            if conn:
                conn.close()

class RegisterCollegeAdmin(Resource):
    def post(self):
        conn = None
        try:
            data = request.get_json()

            # Extract required fields
            name = data.get('name')
            email = data.get('email')
            password = data.get('password')
            phone = data.get('phone')
            college_name = data.get('college_name')

            # Extract optional college fields
            location = data.get('location', 'Unknown')
            contact_email = data.get('contact_email', 'college@example.com')
            contact_phone = data.get('contact_phone', '0000000000')

            if not all([name, email, password, phone, college_name]):
                return {'error': 'All fields (name, email, password, phone, college_name) are required'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            cursor.execute("SELECT college_id FROM college WHERE name = %s", (college_name,))
            college_row = cursor.fetchone()

            if not college_row:
                cursor.execute("""
                    INSERT INTO college (name, location, contact_email, contact_phone)
                    VALUES (%s, %s, %s, %s) RETURNING college_id
                """, (
                    college_name, location, contact_email, contact_phone
                ))
                college_id = cursor.fetchone()[0]
            else:
                college_id = college_row[0]

            # Check for duplicate email in users
            cursor.execute("SELECT 1 FROM users WHERE email = %s", (email,))
            if cursor.fetchone():
                return {'error': 'Email already registered'}, 409

            # Insert into college_admin
            cursor.execute(
                "INSERT INTO college_admin (phone, college_id, status) VALUES (%s, %s, %s) RETURNING admin_id",
                (phone, college_id, 'pending')
            )
            admin_id = cursor.fetchone()[0]

            # Insert into users
            cursor.execute("""
                INSERT INTO users (name, email, password, role, reference_id, status, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, NOW()) RETURNING user_id
            """, (name, email, password, 'college_admin', admin_id, 'active'))

            user_id = cursor.fetchone()[0]

            conn.commit()
            cursor.close()

            return {
                "message": "College admin registered successfully",
                "college_id": college_id,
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


