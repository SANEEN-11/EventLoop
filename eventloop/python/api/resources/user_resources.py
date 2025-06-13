from flask_restful import Resource

class LoginAPI(Resource):
    def post(self):
        return {"message": "User logged in successfully"}, 200

class LogoutAPI(Resource):
    def post(self):
        return {"message": "User logged out successfully"}, 200

class ViewProfileAPI(Resource):
    def get(self):
        return {"profile": "User profile details"}, 200

class EditProfileAPI(Resource):
    def put(self):
        return {"message": "Profile updated successfully"}, 200

class DeleteProfileAPI(Resource):
    def delete(self):
        return {"message": "Profile deleted successfully"}, 200
