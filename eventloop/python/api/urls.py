from api.resources.user_resources import *
from api.resources.student_resources import *
from api.resources.event_resources import *
from api.resources.college_resources import *

def initialize_routes(api):
    api.add_resource(LoginAPI, '/login')
    api.add_resource(LogoutAPI, '/logout')
    api.add_resource(ViewProfileAPI, '/viewprofile')
    api.add_resource(EditProfileAPI, '/editprofile')
    api.add_resource(DeleteProfileAPI, '/deleteprofile')

    api.add_resource(SignupAPI, '/signup')
    api.add_resource(ViewEventsAPI, '/viewevents')
    api.add_resource(GetEventDetailsAPI, '/geteventdetails')
    api.add_resource(RegisterEventAPI, '/registerevent')
    api.add_resource(RegdUpcomingEventsAPI, '/regdupcomingevents')

    api.add_resource(ShowPastEventsAPI, '/showpastevents')
    api.add_resource(CreateEventAPI, '/createevent')
    api.add_resource(CollegeDashboardAPI, '/collegedashboard')
    api.add_resource(AdminAddEventsAPI, '/adminaddevents')
    api.add_resource(AdminViewEventsAPI, '/adminviewevents')

    api.add_resource(AddCollegeAPI, '/addcollege')
    api.add_resource(ListCollegeAPI, '/listcollege')
    api.add_resource(ManageUsersAPI, '/listusers')
