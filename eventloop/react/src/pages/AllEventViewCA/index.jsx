import { useState, useEffect } from "react";
import posterImage from "../../assets/poster.svg";
import Navbar from "../../component/Navbar";
import ContactModal from "../../component/ContactModal";
import axios from "axios";
import { useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AllEventViewCA() {
  const [eventData, setEventData] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const { id } = useParams();

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      const response = await axios.get(`http://127.0.0.1:5000/listeventdetails/${id}`);
      setEventData(response.data);
    } catch (error) {
      console.error("Error fetching event details:", error);
      toast.error("Failed to load event details");
    }
  };

  const handleShowContactModal = () => setShowContactModal(true);
  const handleCloseContactModal = () => setShowContactModal(false);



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

      <ContactModal
        show={showContactModal}
        id={id}
        handleClose={handleCloseContactModal}
      />
    </div>
  );
}

export default AllEventViewCA;