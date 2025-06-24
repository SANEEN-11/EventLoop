from flask_restful import Resource
import psycopg2
from config import DB_CONFIG
from flask import Flask, request


class ListCollegeAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            cursor.execute("""
                SELECT 
                    c.college_id,
                    c.name,
                    c.location,
                    CASE
                        WHEN EXISTS (
                            SELECT 1
                            FROM college_admin ca
                            JOIN users u ON u.reference_id = ca.admin_id
                            WHERE ca.college_id = c.college_id AND u.role = 'college_admin' AND u.status = 'active'
                        )
                        THEN 'active'
                        ELSE 'inactive'
                    END AS status
                FROM college c
            """)

            rows = cursor.fetchall()
            cursor.close()

            colleges = [
                {
                    "college_id": row[0],
                    "name": row[1],
                    "location": row[2],
                    "status": row[3]
                } for row in rows
            ]

            return {"colleges": colleges}, 200

        except Exception as e:
            return {"error": str(e)}, 500



class StudentListAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            cursor.execute("""
                SELECT u.user_id, u.name, u.email, s.phone, s.city, u.status
                FROM users u
                JOIN student s ON u.reference_id = s.student_id
                WHERE u.role = 'student'
            """)
            student_rows = cursor.fetchall()

            students = [
                {
                    "user_id": row[0],
                    "name": row[1],
                    "email": row[2],
                    "phone": row[3],
                    "city": row[4],
                    "status": row[5]
                } for row in student_rows
            ]

            cursor.close()
            return {"students": students}, 200

        except Exception as e:
            return {"error": str(e)}, 500



from flask_restful import Resource
import psycopg2
from config import DB_CONFIG

class CollegeAdminListAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            cursor.execute("""
                SELECT 
                    u.user_id,
                    u.name,
                    u.email,
                    ca.phone,
                    ca.college_id,
                    ca.status,
                    c.location
                FROM users u
                JOIN college_admin ca ON u.reference_id = ca.admin_id
                JOIN college c ON ca.college_id = c.college_id
                WHERE u.role = 'college_admin'
            """)
            
            admin_rows = cursor.fetchall()

            admins = [
                {
                    "user_id": row[0],
                    "name": row[1],
                    "email": row[2],
                    "phone": row[3],
                    "college_id": row[4],
                    "admin_status": row[5],
                    "college_location": row[6]
                } for row in admin_rows
            ]

            cursor.close()
            return {"college_admins": admins}, 200

        except Exception as e:
            return {"error": str(e)}, 500


class SuperAdminDashboardAPI(Resource):
    def get(self, user_id):
        conn = None
        cursor = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Check if the user is a super_admin
            cursor.execute("SELECT role FROM users WHERE user_id = %s", (user_id,))
            role = cursor.fetchone()
            if not role or role[0] != 'superadmin':
                return {'error': 'Unauthorized access'}, 403

            # Counts Total events
            cursor.execute("SELECT COUNT(*) FROM event")
            total_events = cursor.fetchone()[0]

            # Counts Total ended events
            cursor.execute("SELECT COUNT(*) FROM event WHERE status = 'inactive'")
            total_ends = cursor.fetchone()[0]

            # Counts Total ongoing events
            cursor.execute("SELECT COUNT(*) FROM event WHERE status = 'active'")
            total_ongoing = cursor.fetchone()[0]

            # Counts Total cancelled events
            cursor.execute("SELECT COUNT(*) FROM event WHERE status = 'cancelled'")
            total_cancelled = cursor.fetchone()[0]

            return {
                'total_events': total_events,
                'total_ended': total_ends,
                'total_ongoing': total_ongoing,
                'total_cancelled': total_cancelled
            }, 200

        except Exception as e:
            return {'error': f'Internal server error: {str(e)}'}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()


class SuperAdminDeleteEventAPI(Resource):
    def delete(self, event_id):
        conn = None
        cursor = None
        try:
            if not event_id:
                return {'error': 'Event ID is required'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            cursor.execute("SELECT * FROM event WHERE event_id = %s", (event_id,))
            event = cursor.fetchone()
            if not event:
                return {'error': 'Event not found'}, 404

            cursor.execute(
                "UPDATE event SET status = 'inactive' WHERE event_id = %s",
                (event_id,)
            )

            cursor.execute(
                "UPDATE registration SET status = 'inactive' WHERE event_id = %s",
                (event_id,)
            )

            conn.commit()
            return {
                'message': f'Event {event_id} and its registrations deactivated successfully'
            }, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': 'Internal Server Error: ' + str(e)}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()


class AddCollegeAdminAPI(Resource):
    def post(self):
        try:
            data = request.get_json()
            name = data.get('name')
            email = data.get('email')
            password = data.get('password')
            phone = data.get('phone')
            college_name = data.get('college_name')
            college_location = data.get('college_location')


            if not all([name, email, password, phone, college_name, college_location]):
                return {"error": "All fields are required"}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 1: Check if college exists
            cursor.execute("SELECT college_id FROM college WHERE name = %s", (college_name,))
            result = cursor.fetchone()

            if result:
                college_id = result[0]
            else:
                cursor.execute("""
                    INSERT INTO college (name, location)
                    VALUES (%s, %s)
                    RETURNING college_id
                """, (college_name, college_location))
                college_id = cursor.fetchone()[0]

            # Step 2: Add college_admin
            cursor.execute("""
                INSERT INTO college_admin (phone, college_id, status)
                VALUES (%s, %s, 'pending')
                RETURNING admin_id
            """, (phone, college_id))
            admin_id = cursor.fetchone()[0]

            # Step 3: Add user
            cursor.execute("""
                INSERT INTO users (name, email, password, role, reference_id)
                VALUES (%s, %s, %s, 'college_admin', %s)
                RETURNING user_id
            """, (name, email, password, admin_id))
            user_id = cursor.fetchone()[0]

            conn.commit()
            cursor.close()
            conn.close()

            return {
                "message": "College admin added successfully",
                "user_id": user_id,
                "admin_id": admin_id,
                "college_id": college_id
            }, 201

        except Exception as e:
            return {"error": str(e)}, 500


class DeleteCollegeAPI(Resource):
 
    
 
    def delete(self):
        conn = None
        cursor = None
        try:
            # Step 1: Get college name from query parameters
            name = request.args.get('name')
            if not name:
                return {'error': 'college_name is required as a query parameter'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 2: Get college_id from college name
            cursor.execute("SELECT college_id FROM college WHERE name = %s", (name,))
            row = cursor.fetchone()
            if not row:
                return {'error': 'No college found with the given name'}, 404

            college_id = row[0]

            # Step 3: Deactivate all admins in college_admin table
            cursor.execute(
                "UPDATE college_admin SET status = 'inactive' WHERE college_id = %s",
                (college_id,)
            )
            
            # Step 4: Get all admin_ids that were just deactivated
            cursor.execute(
                "SELECT admin_id FROM college_admin WHERE college_id = %s",
                (college_id,)
            )
            admin_rows = cursor.fetchall()
            if not admin_rows:
                return {'error': 'No admins found for this college_id'}, 404

            admin_ids = [row[0] for row in admin_rows]

            # Step 5: Deactivate corresponding users
            cursor.execute(
                """
                UPDATE users
                SET status = 'inactive'
                WHERE reference_id = ANY(%s) AND role = 'college_admin'
                """,
                (admin_ids,)
            )
            

            conn.commit()
            return {
                'message': f'{len(admin_ids)} college_admin(s) deactivated in both tables successfully'
            }, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': 'An internal error occurred: ' + str(e)}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

        conn = None
        cursor = None
        try:
            # Step 1: Get college name from query parameters
            name = request.args.get('name')
            if not name:
                return {'error': 'college_name is required as a query parameter'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 2: Get college_id from college name
            cursor.execute("SELECT college_id FROM college WHERE name = %s", (name,))
            row = cursor.fetchone()
            if not row:
                return {'error': 'No college found with the given name'}, 404

            college_id = row[0]

            # Step 3: Deactivate all admins in college_admin table
            cursor.execute(
                "UPDATE college_admin SET status = 'inactive' WHERE college_id = %s",
                (college_id,)
            )
            print(college_id)
            # Step 4: Get all admin_ids that were just deactivated
            cursor.execute(
                "SELECT admin_id FROM college_admin WHERE college_id = %s",
                (college_id,)
            )
            admin_rows = cursor.fetchall()
            if not admin_rows:
                return {'error': 'No admins found for this college_id'}, 404

            admin_ids = [row[0] for row in admin_rows]

            # Step 5: Deactivate corresponding users
            cursor.execute(
                """
                UPDATE users
                SET status = 'inactive'
                WHERE reference_id = ANY(%s) AND role = 'college_admin'
                """,
                (admin_ids,)
            )
            print(f"{cursor.rowcount} college_admin rows updated")

            conn.commit()
            return {
                'message': f'{len(admin_ids)} college_admin(s) deactivated in both tables successfully'
            }, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': 'An internal error occurred: ' + str(e)}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

class DeleteAdmin_StudentsAPI(Resource):
    
    def delete(self):
        conn = None
        cursor = None
        try:
            # Step 1: Get user_id from query parameters
            user_id = request.args.get('user_id')

            if not user_id:
                return {'error': 'user_id is required as a query parameter'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 2: Get reference_id and role for the given user_id
            cursor.execute(
                "SELECT reference_id, role FROM users WHERE user_id = %s",
                (user_id,)
            )
            result = cursor.fetchone()
            if not result:
                return {'error': 'User not found with given user_id'}, 404

            reference_id, role = result

            # Step 3: Deactivate the user using user_id directly (to avoid reference_id clash)
            cursor.execute(
                "UPDATE users SET status = 'inactive' WHERE user_id = %s",
                (user_id,)
            )

            # Step 4: Deactivate in role-specific table using reference_id
            if role == 'student':
                cursor.execute(
                    "UPDATE registration SET status = 'inactive' WHERE student_id = %s",
                    (reference_id,)
                )
            elif role == 'college_admin':
                cursor.execute(
                    "UPDATE college_admin SET status = 'inactive' WHERE admin_id = %s",
                    (reference_id,)
                )
            else:
                return {'error': f'Unsupported role: {role}'}, 400

            conn.commit()
            return {
                'message': 'Deactivation successful',
                'user_id': user_id,
                'reference_id': reference_id,
                'role': role
            }, 200

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': 'Internal server error: ' + str(e)}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()
 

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


class SuperAdminCreateEventAPI(Resource):
    def post(self):
        conn = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            data = request.get_json()

            # Required fields check (role removed)
            required_fields = ['title', 'start_datetime', 'end_datetime', 'created_by', 'college_id']
            for field in required_fields:
                if not data.get(field):
                    return {'error': f'{field} is required'}, 400

            # Extract values
            title = data['title']
            start_datetime = data['start_datetime']
            end_datetime = data['end_datetime']
            description = data.get('description')
            tags = data.get('tags')
            slots = data.get('slots')
            poster_url = data.get('poster_url')
            created_by = data['created_by']
            college_id = data['college_id']
            #role = 'super_admin'  # Set internally, not from frontend

            # Validate that college_id exists
            cursor.execute("SELECT 1 FROM college WHERE college_id = %s", (college_id,))
            if not cursor.fetchone():
                return {'error': 'No college found with the given ID'}, 404

            # Insert event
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
                'message': 'Super admin has created an event',
                'event_id': event_id
            }, 201

        except Exception as e:
            if conn:
                conn.rollback()
            return {'error': str(e)}, 500

        finally:
            if conn:
                conn.close()



class CollegeEventCountGraphAPI(Resource):
    def get(self):
        conn = None
        cursor = None
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Count number of events per college
            cursor.execute("""
                SELECT c.name, COUNT(e.event_id) AS events
                FROM college c
                LEFT JOIN event e ON c.college_id = e.college_id
                GROUP BY c.name
                ORDER BY c.name;
            """)
            rows = cursor.fetchall()

            data = [{"name": name, "events": count} for name, count in rows]

            return(data)

        except Exception as e:
            return {"error": "An internal error occurred: " + str(e)}, 500

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()
