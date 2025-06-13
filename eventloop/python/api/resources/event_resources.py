from flask_restful import Resource

class ShowPastEventsAPI(Resource):
    def get(self):
        return {"past_events": []}, 200

class CreateEventAPI(Resource):
    def post(self):
        return {"message": "Event created"}, 201

class CollegeDashboardAPI(Resource):
    def get(self):
        return {"metrics": "Dashboard data"}, 200

class AdminAddEventsAPI(Resource):
    def post(self):
        return {"message": "Admin added event"}, 201

class AdminViewEventsAPI(Resource):
    def get(self):
        return {"events": "All events for admin"}, 200
