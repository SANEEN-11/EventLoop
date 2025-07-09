import React, { useState, useEffect } from "react";
import "./style.css";
import Navbar from "../../component/Navbar";
import Sidebar from "../../component/sidebar";
import Card from "../../component/card";
import total from "../../assets2/total events.svg";
import upcoming from "../../assets2/upcoming.svg";
import past from "../../assets2/past.svg";
import { Button, Table, Form, Nav } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Spinner } from "react-bootstrap";


function Collegeadmin() {
  const navigate = useNavigate();
  const storedUserId = localStorage.getItem("user_id");
  const [userId, setUserId] = useState(storedUserId || "10");

  const [viewMode, setViewMode] = useState("all");
  const [dashboardData, setDashboardData] = useState({
    total_events: 0,
    upcoming_events: 0,
    past_events: 0,
  });
  const [tableData, setTableData] = useState([]);
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEvents, setSelectedEvents] = useState([]);
  const storedCollegeId = localStorage.getItem("college_id");
  const [collegeId, setCollegeId] = useState(storedCollegeId || "101");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (viewMode === "my") {
          // 1. Fetch the dashboard summary
          const summaryRes = await axios.get(`http://127.0.0.1:5000/myeventsummary/${userId}`);
          setDashboardData({
            total_events: summaryRes.data.total_events,
            upcoming_events: summaryRes.data.upcoming_events,
            past_events: summaryRes.data.elapsed_events,
          });


          // 2. Fetch the event list based on active tab
          if (activeTab === "Upcoming") {
            const response = await axios.get(`http://127.0.0.1:5000/myeventupcoming/${userId}`);
            setTableData(response.data); // this is an array
          } else if (activeTab === "Elapsed") {
            const response = await axios.get(`http://127.0.0.1:5000/myeventelapsed/${userId}`);
            setTableData(response.data.elapsed_events); // this is an object with elapsed_events key
          }
        } else {
          // Fetch actual dashboard data for college admin
          const dashboardRes = await axios.get(`http://127.0.0.1:5000/collegedashboard/${userId}`);
          setDashboardData({
            total_events: dashboardRes.data.total_events,
            upcoming_events: dashboardRes.data.upcoming_events,
            past_events: dashboardRes.data.past_events,
          });


          if (activeTab === "Upcoming") {
            const response = await axios.get(`http://127.0.0.1:5000/collegeadminviewupcomingevent/${collegeId}`);
            const data = (response.data.upcoming_events || []).map((event) => ({
              ...event,
              start_datetime: event.start_date,
              end_datetime: event.end_date,
            }));
            setTableData(data);
          }
          else if (activeTab === "Elapsed") {
            const response = await axios.get(`http://127.0.0.1:5000/collegeadminviewelapsedevent/${collegeId}`);
            const data = response.data.elapsed_events.map((event) => ({
              ...event,
              start_datetime: event.start_date,
              end_datetime: event.end_date,
            }));
            setTableData(data);
          }
        }

        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to fetch event data.");
        setLoading(false);
      }
    };

    fetchData();
  }, [viewMode, activeTab, userId]);




  const handleSearch = (e) => setSearchTerm(e.target.value.toLowerCase());
  const handleAddEvent = () => navigate("/eventcreate");

  const filteredEvents = tableData.filter((event) =>
    event.title.toLowerCase().includes(searchTerm)
  );

  const handleCheckboxChange = (eventId) => {
    setSelectedEvents((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const handleSelectAll = () => {
    const allIds = filteredEvents.map((e) => e.event_id);
    const isAllSelected = allIds.every((id) => selectedEvents.includes(id));
    setSelectedEvents(isAllSelected ? [] : allIds);
  };

  const handleBulkDelete = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete the selected events?");
    if (!confirmDelete) return;

    try {
      for (const eventId of selectedEvents) {
        await axios.delete(`http://127.0.0.1:5000/admindeleteevents/${eventId}`);
      }

      // Update UI after deletion
      const updated = tableData.filter((event) => !selectedEvents.includes(event.event_id));
      setTableData(updated);
      setSelectedEvents([]);

      alert("Selected events deleted successfully.");
    } catch (error) {
      console.error("Bulk delete failed:", error);
      alert("Failed to delete some events.");
    }
  };


  return (
    <>
      <Navbar showsearch={false} greeting="Hello College Name!" />
      <div className="container-fluid">
        <div className="row">
          <div className="col-md-2">
            <Sidebar
              isSuperAdmin={false}
              isCollegeAdmin={true}
              setViewMode={setViewMode}
              viewMode={viewMode}
            />
          </div>
          <div className="col-md-10 main-content" style={{ marginTop: "90px" }}>
            <div className="row mt-4">
              <Card count={dashboardData.total_events} label="Total Events" icon={total} />
              <Card count={dashboardData.upcoming_events} label="Upcoming Events" icon={upcoming} />
              <Card count={dashboardData.past_events} label="Elapsed Events" icon={past} />

            </div>

            <div className="row mt-4">
              <div className="col-12">
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                  <Nav variant="tabs" activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                    <Nav.Item>
                      <Nav.Link eventKey="Upcoming">Upcoming Events</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="Elapsed">Elapsed Events</Nav.Link>
                    </Nav.Item>
                  </Nav>
                  <div className="d-flex justify-content-between align-items-center gap-3">
                    <Form.Control
                      type="text"
                      placeholder="Search"
                      value={searchTerm}
                      onChange={handleSearch}
                      style={{ minWidth: "225px", border: "1px solid #ced4da", borderRadius: "8px" }}  // optional: control search width
                    />

                    <Button
                      className="add-btn d-flex align-items-center"
                      onClick={handleAddEvent}
                      style={{
                        minWidth: "125px",
                        padding: "8px 16px",
                        marginTop: "-4px",
                        color: "black"
                      }}
                    >
                      <i className="bi bi-plus-lg"></i>
                      <span>Add Event</span>
                    </Button>
                  </div>

                </div>

                {viewMode === "my" && selectedEvents.length > 0 && (
                  <Button variant="danger" className="mb-2" onClick={handleBulkDelete}>
                    Delete Selected
                  </Button>
                )}

                <div className="table-responsive mt-3">
                  {loading ? (
                    <div className="text-center my-4">
                      <Spinner animation="border" variant="primary" />
                      <div>Loading events...</div>
                    </div>
                  ) : (
                    <Table hover bordered size="sm" className="mt-3">
                      <thead className="table-light">
                        <tr >
                          {viewMode === "my" && (
                            <th>
                              <Form.Check
                                type="checkbox"
                                checked={
                                  filteredEvents.length > 0 &&
                                  selectedEvents.length === filteredEvents.length
                                }
                                onChange={handleSelectAll}
                              />
                            </th>
                          )}
                          <th>Event ID</th>
                          <th>Title</th>
                          <th>Start Date</th>
                          <th>End Date</th>
                          <th>Slots</th>
                          {viewMode === "my" && <th>Actions</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredEvents.length > 0 ? (
                          filteredEvents.map((event) => (
                            <tr key={event.event_id}
                              onClick={() => {
                                if (viewMode !== "my") {
                                  navigate(`/AllEventViewCA/${event.event_id}`);
                                }
                              }}
                              style={{ cursor: viewMode !== "my" ? "pointer" : "default" }}>
                              {viewMode === "my" && (
                                <td>
                                  <Form.Check
                                    type="checkbox"
                                    checked={selectedEvents.includes(event.event_id)}
                                    onChange={() => handleCheckboxChange(event.event_id)}
                                  />
                                </td>
                              )}
                              <td>{event.event_id}</td>
                              <td>{event.title}</td>
                              <td>{event.start_datetime}</td>
                              <td>{event.end_datetime}</td>
                              <td>{event.slots}</td>
                              {viewMode === "my" && (
                                <td className="text-center">
                                  <i className="bi bi-pencil-square text-primary me-3"
                                    role="button"
                                    title="Edit"
                                    onClick={() => { if (viewMode === "my") navigate(`/myeventviewca/${event.event_id}`) }}></i>
                                  <i className="bi bi-trash text-danger" role="button" title="Delete"></i>
                                </td>
                              )}
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={viewMode === "my" ? 7 : 6} className="text-center text-muted">
                              No events found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </Table>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Collegeadmin;