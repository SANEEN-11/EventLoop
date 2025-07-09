import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from "./pages/Login";
import UserOrCollege from "./pages/UserOrCollege";
import UserSignup from "./pages/UserSignup";
import Search from "./pages/Search";
import ManageUsers from "./pages/Manageuser";
import Managecollege from "./pages/Managecollege";
import Manageevent from "./pages/Manageevent";
import SUPERADMIN from "./pages/SUPERADMIN";
import CollegeAdmin from "./pages/CollegeAdmin";
import EventView from "./pages/EventView";
import CreateEvent from "./pages/CreateEvent";
import CollegeAdminSignup from "./pages/CollegeAdminSignup";
import UserProfile from "./pages/UserProfile";
import SuperAdminCreateEvent from "./pages/SuperAdminCreateEvent";
import CollegeAdminProfile from "./pages/CollegeAdminProfile";
import CollegeAdminEventView from "./pages/CollegeAdminEventView";
import AddCollegeAdmin from "./pages/AddCollegeAdmin";
import PastEvents from "./pages/PastEvents";
import MyEventViewCA from "./pages/MyEventViewCA";
import AllEventViewCA from "./pages/AllEventViewCA";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/userorcollege" element={<UserOrCollege />} />
        <Route path="/usersignup" element={<UserSignup />} />
        <Route path="/search" element={<Search />} />
        <Route path="/manageuser" element={<ManageUsers />} />
        <Route path="/managecollege" element={<Managecollege />} />
        <Route path="/manageevent" element={<Manageevent />} />
        <Route path="/superadmin" element={<SUPERADMIN />} />
        <Route path="/collegeadmin" element={<CollegeAdmin />} />
        <Route path="/eventview/:id" element={<EventView />} />
        <Route path="/eventcreate" element={<CreateEvent />} />
        <Route path="/collegeadminsignup" element={<CollegeAdminSignup />} />
        <Route path="/userprofile" element={<UserProfile />} />
        <Route path="/saeventcreate" element={<SuperAdminCreateEvent />} />
        <Route path="/collegeadminprofile" element={<CollegeAdminProfile />} />
        <Route path="/caeventview" element={<CollegeAdminEventView />} />
        <Route path="/addcollegeadmin" element={<AddCollegeAdmin />} />
        <Route path="/pastevents" element={<PastEvents />} />
        <Route path="/myeventviewca/:id" element={<MyEventViewCA />} />
        <Route path="/alleventviewca/:id" element={<AllEventViewCA />} />
      </Routes>
            <ToastContainer position="top-right" autoClose={3000} />
    </BrowserRouter>
  );
}

export default App;
