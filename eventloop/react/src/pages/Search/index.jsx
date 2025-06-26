import { useState, useEffect } from "react";
import "./style.css";
import axios from "axios";
import Navbar from "../../component/Navbar.jsx";
import { Link } from "react-router-dom";
import 'bootstrap-icons/font/bootstrap-icons.css';
 
function Search() {
  const [events, setEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
 
  useEffect(() => {
    axios
      .get("http://192.168.30.202:5000/viewevents")
      .then((response) => {
        if (response.data.events) {
          setEvents(response.data.events);
        }
      })
      .catch((error) => {
        console.error("Error fetching events:", error);
      });
  }, []);
 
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
 
  return (
    <>
      <Navbar />
      <Navbar showSearch={false} />
 
      {/* Search Bar */}
      <div className="container mt-5 mb-4 pt-5">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <form className="d-flex bg-white rounded-pill shadow-sm px-3 py-2 align-items-center">
              <input
                className="form-control border-0 rounded-pill me-2"
                type="search"
                placeholder="Search"
                aria-label="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-link text-dark me-2"
                title="Filter"
              >
                <i className="bi bi-funnel"></i>
              </button>
              <button
                type="button"
                className="btn btn-link text-dark me-2"
                title="Location"
              >
                <i className="bi bi-geo-alt"></i>
              </button>
              <button className="btn btn-warning rounded-circle" type="submit">
                <i className="bi bi-search"></i>
              </button>
            </form>
          </div>
        </div>
      </div>
 
      {/* Event Cards */}
      <div className="container mt-4">
        <div className="row g-4">
          {events
            .filter(
              (event) =>
                event.status === "active" &&
                event.title.toLowerCase().includes(searchQuery.toLowerCase())
            )
            .map((event) => (
              <div className="col-md-3" key={event.event_id}>
                <Link
                  to={`/eventview/${event.event_id}`}
                  className="text-decoration-none text-dark"
                >
                  <div className="card h-100">
                    <div
                      className="card-img-top bg-light d-flex align-items-center justify-content-center"
                      style={{ height: "180px" }}
                    >
                      <span className="text-muted">No Image</span>
                    </div>
 
                    <div className="card-body">
                      <h5 className="card-title">{event.title.toUpperCase()}</h5>
                      <p className="card-text">
                        <strong>Start:</strong> {formatDateTime(event.start_datetime)}<br />
                        <strong>End:</strong> {formatDateTime(event.end_datetime)}
                      </p>
 
                      {/* College Name + Location with fade */}
                      <div className="fade-text mb-2">
                        <i className="bi bi-building"></i> {event.college_name}, {event.college_location}
                      </div>
 
                      <p className="text-muted">Slots: {event.slots}</p>
                      <p className="know-more">KNOW MORE →</p>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          {events.length === 0 && (
            <div className="text-center text-muted">No events found.</div>
          )}
        </div>
      </div>
    </>
  );
}
 
export default Search;