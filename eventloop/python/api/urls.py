from api.resources.user_resources import *
from api.resources.student_resources import *
from api.resources.super_admin_resources import *
from api.resources.college_admin_resources import *

def initialize_routes(api):
    #1. Users-users_resources
    api.add_resource(LoginAPI, '/login')
    api.add_resource(LogoutAPI, '/logout')
    api.add_resource(ViewProfileAPI, '/viewprofile/<user_id>')
    api.add_resource(ViewEventsAPI, '/viewevents')
    api.add_resource(ListEventDetailsAPI, '/listeventdetails/<event_id>') #listeventdetails 
    api.add_resource(RegisteredParticipantsAPI, '/registeredparticipants/<user_id>/<event_id>') #Edit user
    #2.Students-student_resources
    api.add_resource(RegisterEventAPI, '/registerevent')
    api.add_resource(RegdUpcomingEventsAPI, '/regdupcomingevents/<student_id>') #Registered upcoming events
    api.add_resource(ShowPastEventsAPI, '/showpastevents/<student_id>')
    api.add_resource(UnregdEventsAPI, '/unregevents') #Unregistered events 
    api.add_resource(EditStudentAPI, '/editstudent/<int:user_id>') #Edit student 
    api.add_resource(RegisterStudentAPI, '/registerstudent') #Student signup
    api.add_resource(ViewContactAPI, '/viewcontact/<event_id>') #view contact of event organizer
    api.add_resource(CheckRegistrationAPI, '/checkregistration')
    
    #3.collegeadmin-college_admin_resources-needs to be added
    api.add_resource(CollegeAdminCreateEventAPI, '/collegeadmincreateevent')
    api.add_resource(CollegeDashboardAPI, '/collegedashboard/<int:user_id>')
    api.add_resource(EditCollegeAdminAPI, '/editcollegeadmin/<int:user_id>')
    api.add_resource(AdminEditEventsAPI,'/editevent/<int:event_id>')
    api.add_resource(CollegeAdminViewEventsAPI, '/collegeadminviewevents/<int:college_id>') #view events of college
    api.add_resource(AdminDeleteEventsAPI, '/admindeleteevents/<int:event_id>')      #delete event
    api.add_resource(RegisterCollegeAdminAPI, '/registercollegeadmin') #register college admin
    api.add_resource(MyEventUpcomingAPI, '/myeventupcoming/<int:user_id>')
    api.add_resource(MyEventElapsedAPI, '/myeventelapsed/<int:user_id>')
    api.add_resource(MyEventSummaryAPI, '/myeventsummary/<int:user_id>')
    api.add_resource(UpcomingCollegeEventsAPI,'/collegeadminviewupcomingevent/<int:college_id>')
    api.add_resource(ElapsedCollegeEventsAPI,'/collegeadminviewelapsedevent/<int:college_id>')


    #4.Superadmin-admin_resources- needs to be added
    api.add_resource(ListCollegeAPI, '/listcollege')
    api.add_resource(SuperAdminDashboardAPI, '/superadmindashboard/<int:user_id>') #superadmin dashboard
    api.add_resource(SuperAdminCreateEventAPI,'/superadmincreateevent')#superadmin create event
    api.add_resource(SuperAdminDeleteEventAPI,'/superadmindeleteevent/<int:event_id>')#superadmin delete event
    api.add_resource(DeleteCollegeAPI, '/deletecollege') #delete college api
    api.add_resource(DeleteAdmin_StudentsAPI, '/deleteadmin_students') #delete college_admin/student
    api.add_resource(CollegeAdminApprovalAPI, '/collegeadminapproval') #collegeadmin approval
    api.add_resource(BarChartViewAPI, '/barchartview')
    api.add_resource(PieChartViewAPI, '/piechartview')
    api.add_resource(StudentListAPI, '/liststudents')
    api.add_resource(CollegeAdminListAPI, '/listcolleges')
    api.add_resource(AddCollegeAdminAPI, '/addcollegeadmin')
    api.add_resource(CollegeEventCountGraphAPI, '/collegeeventcountgraph') 
