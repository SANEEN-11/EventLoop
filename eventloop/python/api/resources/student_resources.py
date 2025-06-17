from flask_restful import Resource
import psycopg2
from config import DB_CONFIG
from flask import Flask, request

class RegisterStudentAPI(Resource):
    def post(self):
        student_data = request.get_json()
        return {
            "message": "Student registered successfully",
            "student": student_data
        }, 201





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
    def put(self):
        return {
            "message": f"Student updated successfully",
            "updated_fields": "updated_data"
        }, 200
    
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





