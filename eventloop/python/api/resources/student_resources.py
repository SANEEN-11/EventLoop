from flask_restful import Resource
from flask import request

class SignupAPI(Resource):
    def post(self):
        return {"message": "Student signed up successfully"}, 201

class ViewEventsAPI(Resource):
    def get(self):
        return {"events": []}, 200

class GetEventDetailsAPI(Resource):
    def get(self):
        event_id = request.args.get('event_id')
        return {"event_id": event_id, "details": "Event details"}, 200

class RegisterEventAPI(Resource):
    def post(self):
        return {"message": "Registered for event"}, 201

class RegdUpcomingEventsAPI(Resource):
    def get(self):
        return {"upcoming_events": []}, 200
