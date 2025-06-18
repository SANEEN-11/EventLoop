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

class ViewCollegeAdminAPI(Resource):

    def get(self, user_id):
        if not user_id:
            return {'error': 'User ID is required'}, 400

        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)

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

            # Prepare response data
            from datetime import datetime
            now = datetime.now()
            total_events = len(all_events)
            upcoming_events = 0
            past_events = 0

            event_list = []
            for event in all_events:
                event_id = event['event_id']
                title = event['title']
                date = event['start_datetime'].strftime('%d/%m/%Y')
                status = event['status']

                if status == 'accepted':
                    if event['start_datetime'] > now:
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
