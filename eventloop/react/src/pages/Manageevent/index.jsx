import React, { useEffect, useState } from "react";
import { Container, Row, Col, Form, Button, Table } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom"; // ✅ Added useNavigate

import Navbar3 from "../../component/Navbar3.jsx";
import dash from "../../assets/dashboard.svg";
import manus from "../../assets/mu.svg";
import manev from "../../assets/me.svg";
import manco from "../../assets/mc.svg";
import "./style.css";
import axios from "axios";

const ManageEvents = () => {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [showInactive, setShowInactive] = useState(false);
  const navigate = useNavigate(); // ✅ Hook to navigate programmatically

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/viewevents"
        );
        setEvents(response.data.events);
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };
    fetchEvents();
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value.toLowerCase());
  };

  const handleEventCheckbox = (eventObj) => {
    setSelectedEvents((prev) =>
      prev.includes(eventObj)
        ? prev.filter((e) => e !== eventObj)
        : [...prev, eventObj]
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const activeEvents = events.filter((e) => e.status === "active");
      setSelectedEvents(activeEvents);
    } else {
      setSelectedEvents([]);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      const updated = [...events];
      for (const event of selectedEvents) {
        await axios.delete(
          `http://localhost:5000/superadmindeleteevent/${event.event_id}`
        );
        const idx = updated.findIndex((e) => e.event_id === event.event_id);
        if (idx !== -1) updated[idx].status = "inactive";
      }
      setEvents(updated);
      setSelectedEvents([]);
    } catch (error) {
      console.error("Error deleting selected events:", error);
    }
  };

  const handleAddEvent = () => {
    navigate("/saeventcreate"); // ✅ Navigate to event creation page
  };

  const handleEdit = (index) => {
    console.log(`Editing Event at index ${index}`);
  };

  const handleDelete = async (index) => {
    const updated = [...events];
    try {
      await axios.delete(
        `http://localhost:5000/superadmindeleteevent/${updated[index].event_id}`
      );
      updated[index].status = "inactive";
      setEvents(updated);
    } catch (error) {
      console.error("Error deleting event:", error);
    }
  };

  const filteredEvents = events
    .filter(
      (event) =>
        event.title.toLowerCase().includes(searchTerm) ||
        event.start_datetime.toLowerCase().includes(searchTerm) ||
        event.end_datetime.toLowerCase().includes(searchTerm)
    )
    .filter((event) =>
      !showInactive ? event.status === "active" : event.status === "inactive"
    );

  return (
    <>
      <Navbar3 />
      <div className="container-fluid">
        <div className="row">
          {/* Sidebar */}
          <div
            className="col-12 col-md-3 col-lg-2 border-end min-vh-100"
            style={{ marginTop: "65px" }}
          >
            <nav className="nav flex-column px-3 pt-5">
              <div className="d-flex align-items-center gap-2 mb-4">
                <img src={dash} width="32" alt="Dashboard" />
                <Link className="nav-link" to="/superadmin">
                  Dashboard
                </Link>
              </div>
              <div className="d-flex align-items-center gap-2 mb-4">
                <img src={manus} width="40" alt="Manage User" />
                <Link className="nav-link" to="/manageuser">
                  Manage User
                </Link>
              </div>
              <div className="d-flex align-items-center gap-2 mb-4">
                <img src={manco} width="40" alt="Manage Colleges" />
                <Link className="nav-link" to="/managecollege">
                  Manage Colleges
                </Link>
              </div>
              <div className="d-flex align-items-center gap-2 mb-4">
                <img src={manev} width="40" alt="Manage Events" />
                <Link className="nav-link active" to="/manageevent">
                  Manage Events
                </Link>
              </div>
            </nav>
          </div>

          {/* Main Content */}
          <div
            className="col-12 col-md-9 col-lg-10 content-wrapper"
            style={{ marginTop: "65px" }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="heading">Manage Events</h2>
              <div className="d-flex gap-3">
                <div className="search-bar-wrapper">
                  <Form.Control
                    type="text"
                    placeholder="Search events"
                    value={searchTerm}
                    onChange={handleSearch}
                    className="search-bar with-icon"
                  />
                  <i className="bi bi-search search-icon"></i>
                </div>
                <Button className="add-btn" onClick={handleAddEvent}>
                  <i className="bi bi-plus-lg me-1"></i>Add Event
                </Button>
                <Button
                  variant="danger"
                  onClick={handleDeleteSelected}
                  disabled={selectedEvents.length === 0 || showInactive}
                  className="d-flex align-items-center gap-2 dlt-select"
                >
                  <span className="icon-wrapper">
                    <i className="bi bi-trash"></i>
                  </span>
                  <span className="text-wrapper">Delete Selected</span>
                </Button>
                <Button
                  style={{ height: "40px", width: "140px", marginTop: "30px" }}
                  variant="secondary"
                  onClick={() => setShowInactive(!showInactive)}
                >
                  {showInactive ? "Hide Inactive" : "Show Inactive"}
                </Button>
              </div>
            </div>

            {/* Table */}
            <div className="table-scroll-wrapper">
              <Table hover size="sm" className="users-table">
                <thead className="table-light">
                  <tr>
                    <th>
                      <Form.Check
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={
                          !showInactive &&
                          selectedEvents.length ===
                            events.filter((e) => e.status === "active")
                              .length &&
                          selectedEvents.length > 0
                        }
                        disabled={showInactive}
                      />
                    </th>
                    <th>Event ID</th>
                    <th>Title</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Slots</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((event, index) => (
                    <tr
                      key={index}
                      onClick={() => navigate(`/eventview/${event.event_id}`)}
                      style={{ cursor: "pointer" }}
                    >
                      <td onClick={(e) => e.stopPropagation()}>
                        <Form.Check
                          type="checkbox"
                          checked={selectedEvents.includes(event)}
                          onChange={() => handleEventCheckbox(event)}
                          disabled={showInactive || event.status === "inactive"}
                        />
                      </td>
                      <td>{event.event_id}</td>
                      <td>{event.title}</td>
                      <td>{event.start_datetime}</td>
                      <td>{event.end_datetime}</td>
                      <td>{event.slots}</td>
                      <td>{event.status}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="link"
                          className="btn-icon pen-icon"
                          onClick={() => handleEdit(index)}
                          disabled={showInactive}
                        >
                          <i className="bi bi-pencil fs-6"></i>
                        </Button>
                        <Button
                          variant="link"
                          className="btn-icon btn-delete trash-icon"
                          onClick={() => handleDelete(index)}
                          disabled={showInactive}
                        >
                          <i className="bi bi-trash fs-6"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ManageEvents;
