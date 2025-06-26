import { useState, useEffect } from "react";
import "./style.css";
import posterImage from "../../assets/poster.svg";
import Navbar from "../../component/Navbar";
import RegisterModal from "../../component/RegisterModal";
import ContactModal from "../../component/ContactModal";
import axios from "axios";
import { useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
 
function EventView() {
  const [eventData, setEventData] = useState(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { id } = useParams();
 
  useEffect(() => {
    fetchEventDetails();
    checkRegistrationStatus();
  }, [id]);
 
  const fetchEventDetails = async () => {
    try {
      const response = await axios.get(`http://192.168.30.202:5000/listeventdetails/${id}`);
      setEventData(response.data);
    } catch (error) {
      console.error("Error fetching event details:", error);
      toast.error("Failed to load event details");
    }
  };
 
  const checkRegistrationStatus = async () => {
    const studentId = localStorage.getItem("student_id");
    if (!studentId) return;
 
    try {
      const res = await axios.post("http://192.168.30.202:5000/checkregistration", {
        student_id: parseInt(studentId),
        event_id: parseInt(id),
      });
 
      setIsRegistered(res.data.registered);
 
      const current = JSON.parse(localStorage.getItem("registered_events")) || [];
      if (res.data.registered && !current.includes(parseInt(id))) {
        current.push(parseInt(id));
        localStorage.setItem("registered_events", JSON.stringify(current));
      } else if (!res.data.registered && current.includes(parseInt(id))) {
        const updated = current.filter((eid) => eid !== parseInt(id));
        localStorage.setItem("registered_events", JSON.stringify(updated));
      }
    } catch (error) {
      console.error("Registration check failed:", error);
      const registered = JSON.parse(localStorage.getItem("registered_events")) || [];
      setIsRegistered(registered.includes(parseInt(id)));
    }
  };
 
  const handleShowRegisterModal = () => setShowRegisterModal(true);
  const handleCloseRegisterModal = () => setShowRegisterModal(false);
  const handleShowContactModal = () => setShowContactModal(true);
  const handleCloseContactModal = () => setShowContactModal(false);
 
  const handleRegisterSubmit = () => {
    setIsRegistered(true);
    handleCloseRegisterModal();
 
    const registered = JSON.parse(localStorage.getItem("registered_events")) || [];
    if (!registered.includes(parseInt(id))) {
      registered.push(parseInt(id));
      localStorage.setItem("registered_events", JSON.stringify(registered));
    }
 
    toast.success("Successfully registered for the event");
  };
 
  const handleUnregister = async () => {
    const studentId = localStorage.getItem("student_id");
    if (!studentId) {
      toast.error("Please log in to unregister.");
      return;
    }
 
    setIsLoading(true);
 
    try {
      const response = await axios.post(`http://192.168.30.202:5000/unregevents`, {
        student_id: parseInt(studentId),
        event_id: parseInt(id),
      });
 
      if (response.status === 200) {
        setIsRegistered(false);
        toast.success("Unregistered successfully");
 
        const updated = (
          JSON.parse(localStorage.getItem("registered_events")) || []
        ).filter((eid) => eid !== parseInt(id));
        localStorage.setItem("registered_events", JSON.stringify(updated));
 
        await fetchEventDetails();
      }
    } catch (error) {
      console.error("Error unregistering:", error);
      if (error.response?.status === 404) {
        toast.warning("No active registration found.");
      } else {
        toast.error("Failed to unregister. Try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };
 
  const formatDateTime = (datetime) => {
    const options = {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(datetime).toLocaleString("en-IN", options);
  };
 
  if (!eventData) {
    return (
      <div>
        <Navbar />
        <ToastContainer position="top-center" autoClose={3000} />
        <div className="container text-center mt-5">
          <p>Loading event details...</p>
        </div>
      </div>
    );
  }
 
  return (
    <div id="main-content">
      <Navbar />
      <ToastContainer position="top-center" autoClose={3000} />
      <div className="container my-4">
        <button className="btn btn-link text-dark d-flex align-items-center mb-3">
          <span className="me-2">←</span> Back
        </button>
 
        <div className="row g-4">
          <div className="col-md-4 mt-4">
            <div className="card-style shadow-sm p-4 rounded-lg bg-white">
              <div className="poster mb-3 w-100 overflow-hidden rounded-lg text-center">
                <img
                  src={posterImage}
                  alt={`${eventData.title} Poster`}
                  className="img-fluid rounded"
                />
              </div>
              <p className="event-tag text-capitalize">{eventData.status}</p>
              <h5 className="fw-bold">{eventData.title}</h5>
              <p className="text-muted mb-1">
                Date: {formatDateTime(eventData.start_datetime).split(",")[0]}
              </p>
              <p className="text-muted mb-1">
                Time: {formatDateTime(eventData.start_datetime).split(",")[1]} - {formatDateTime(eventData.end_datetime).split(",")[1]}
              </p>
              {eventData.college_name && (
                <p className="text-muted mb-1">College: {eventData.college_name}</p>
              )}
              {eventData.location && (
                <p className="text-muted mb-1">Location: {eventData.location}</p>
              )}
              <div className="d-flex justify-content-between align-items-center mt-2">
                <p className="text-secondary small mb-0">Available Slots</p>
                <p className="fw-bold mb-0 text-lg">{eventData.slots}</p>
              </div>
            </div>
          </div>
 
          <div className="col-md-6 offset-1">
            <h2 className="mb-4 text-2xl font-bold">Event Details</h2>
            <div className="overflow-auto" style={{ maxHeight: "550px" }}>
              <p className="mb-4 lorem-ipsum">
                {eventData.description || "No description available."}
              </p>
            </div>
            <div className="d-flex gap-3 mt-4">
              {!isRegistered ? (
                <button
                  className="btn btn-warning"
                  onClick={handleShowRegisterModal}
                  disabled={isLoading}
                >
                  Register Now
                </button>
              ) : (
                <button
                  className="btn btn-danger"
                  onClick={handleUnregister}
                  disabled={isLoading}
                >
                  {isLoading ? "Unregistering..." : "Unregister"}
                </button>
              )}
              <button
                className="btn btn-outline-dark"
                onClick={handleShowContactModal}
              >
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </div>
 
      <RegisterModal
        show={showRegisterModal}
        handleClose={handleCloseRegisterModal}
        eventId={id}
        onSuccess={handleRegisterSubmit}
      />
      <ContactModal
        show={showContactModal}
        id={id}
        handleClose={handleCloseContactModal}
      />
    </div>
  );
}
 
export default EventView;