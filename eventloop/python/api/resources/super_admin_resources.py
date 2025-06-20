from flask_restful import Resource
import psycopg2
from config import DB_CONFIG
from flask import Flask, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

class ListCollegeAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()
 
            cursor.execute("SELECT college_id, name, location,  contact_email FROM college")
            rows = cursor.fetchall()
            cursor.close()
 
            colleges = []
            for row in rows:
                colleges.append({
                    "college_id": row[0],
                    "name": row[1],
                    "location": row[2],
                    "contact_email": row[3]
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

class AddCollegeAPI(Resource):
    def post(self):
        return {"message": "College added successfully"}, 201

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
            # Step 1: Get reference_id from query params
            reference_id = request.args.get('reference_id')
            if not reference_id:
                return {'error': 'reference_id is required as a query parameter'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 2: Fetch all roles for that reference_id
            cursor.execute(
                "SELECT DISTINCT role FROM users WHERE reference_id = %s",
                (reference_id,)
            )
            roles = cursor.fetchall()
            if not roles:
                return {'error': 'No user found for this reference_id'}, 404

            deactivated_roles = []

            for role_tuple in roles:
                role = role_tuple[0]

                # Step 3: Deactivate users table entries
                cursor.execute(
                    "UPDATE users SET status = 'inactive' WHERE reference_id = %s AND role = %s",
                    (reference_id, role)
                )

                # Step 4: Role-specific deactivation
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

                deactivated_roles.append(role)

            conn.commit()
            return {
                'message': 'Deactivation successful',
                'roles_deactivated': deactivated_roles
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

        conn = None
        cursor = None
        try:
            # Step 1: Get reference_id from query params
            reference_id = request.args.get('reference_id')
            if not reference_id:
                return {'error': 'reference_id is required as a query parameter'}, 400

            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            # Step 2: Fetch all roles for that reference_id
            cursor.execute(
                "SELECT DISTINCT role FROM users WHERE reference_id = %s",
                (reference_id,)
            )
            roles = cursor.fetchall()
            if not roles:
                return {'error': 'No user found for this reference_id'}, 404

            deactivated_roles = []

            for role_tuple in roles:
                role = role_tuple[0]

                # Step 3: Deactivate users table entries
                cursor.execute(
                    "UPDATE users SET status = 'inactive' WHERE reference_id = %s AND role = %s",
                    (reference_id, role)
                )

                # Step 4: Role-specific deactivation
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

                deactivated_roles.append(role)

            conn.commit()
            return {
                'message': 'Deactivation successful',
                'roles_deactivated': deactivated_roles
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
 