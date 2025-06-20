from api.resources.user_resources import *
from api.resources.student_resources import *
from api.resources.super_admin_resources import *
from api.resources.college_admin_resources import *

def initialize_routes(api):
    #1. Users-users_resources
    api.add_resource(LoginAPI, '/login')
    api.add_resource(LogoutAPI, '/logout')
    api.add_resource(ViewProfileAPI, '/viewprofile')
    api.add_resource(EditProfileAPI, '/editprofile')#TO BE REMOVED AS THIS IS GENERALISED
    api.add_resource(DeleteProfileAPI, '/deleteprofile')
    api.add_resource(ViewEventsAPI, '/viewevents/<user_id>')
    api.add_resource(ListEventDetailsAPI, '/listeventdetails/<event_id>') #listeventdetails 

    #2.Students-student_resources
    api.add_resource(RegisterEventAPI, '/registerevent')
    api.add_resource(RegdUpcomingEventsAPI, '/regdupcomingevents/<student_id>') #Registered upcoming events
    api.add_resource(ShowPastEventsAPI, '/showpastevents/<student_id>')
    api.add_resource(UnregdEventsAPI, '/unregevents') #Unregistered events 
    api.add_resource(EditStudentAPI, '/editstudent/<int:user_id>') #Edit student 
    api.add_resource(RegisterStudentAPI, '/registerstudent') #Student signup
    api.add_resource(ViewContactAPI, '/viewcontact/<event_id>') #view contact of event organizer
    
    #3.collegeadmin-college_admin_resources-needs to be added
    api.add_resource(CreateEventAPI, '/createevent')
    api.add_resource(CollegeDashboardAPI, '/collegedashboard/<int:user_id>')
    api.add_resource(EditCollegeAdminAPI, '/editcollegeadmin/<int:user_id>')
    api.add_resource(AdminEditEventsAPI,'/editevent/<int:event_id>')
    api.add_resource(CollegeAdminViewEventsAPI, '/collegeadminviewevents/<int:college_id>') #view events of college
    api.add_resource(AdminDeleteEventsAPI, '/admindeleteevents/<int:event_id>')      #delete event
    api.add_resource(RegisterCollegeAdmin, '/registercollegeadmin') #register college admin

    4.#Superadmin-admin_resources- needs to be added
    api.add_resource(ListCollegeAPI, '/listcollege')
    api.add_resource(ManageUsersAPI, '/listusers')#view users classified
    api.add_resource(SuperAdminDashboardAPI, '/superadmindashboard/<int:user_id>') #superadmin dashboard
    api.add_resource(AddCollegeAPI, '/adminaddcollege') #add college api bulk or one
    api.add_resource(DeleteCollegeAPI, '/deletecollege') #delete college api
    api.add_resource(DeleteAdmin_StudentsAPI, '/deleteadmin_students') #delete college_admin/student
    api.add_resource(CollegeAdminApprovalAPI, '/collegeadminapproval') #collegeadmin approval
    api.add_resource(BarChartViewAPI, '/barchartview')
    api.add_resource(PieChartViewAPI, '/piechartview')
    
    

#bulk insert users for super admin