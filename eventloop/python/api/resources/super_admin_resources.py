from flask_restful import Resource
import psycopg2
from config import DB_CONFIG
from flask import Flask, request

class ListCollegeAPI(Resource):
    def get(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cursor = conn.cursor()

            cursor.execute("SELECT college_id, name, location, created_on, status FROM college")
            rows = cursor.fetchall()
            cursor.close()

            colleges = []
            for row in rows:
                colleges.append({
                    "college_id": row[0],
                    "name": row[1],
                    "location": row[2],
                    "created_on": str(row[3]),
                    "status": row[4]
                })

            return {'colleges': colleges}, 200

        except Exception as e:
            return {'error': str(e)}, 500
        
class ManageUsersAPI(Resource):
    def get(self):
        return {"users": []}, 200
    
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

            # Total events
            cursor.execute("SELECT COUNT(*) FROM event")
            total_events = cursor.fetchone()[0]

            # Total ended events
            cursor.execute("SELECT COUNT(*) FROM event WHERE status = 'inactive'")
            total_ends = cursor.fetchone()[0]

            # Total ongoing events
            cursor.execute("SELECT COUNT(*) FROM event WHERE status = 'active'")
            total_ongoing = cursor.fetchone()[0]

            # Total cancelled events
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


class CollegeAdminApprovalAPI(Resource):
    def put(self):
        return {"message": "Admin approval status updated"}, 200
