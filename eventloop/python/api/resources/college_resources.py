from flask_restful import Resource

class AddCollegeAPI(Resource):
    def post(self):
        return {"message": "College added"}, 201

class ListCollegeAPI(Resource):
    def get(self):
        return {"colleges": []}, 200

class ManageUsersAPI(Resource):
    def get(self):
        return {"users": []}, 200
