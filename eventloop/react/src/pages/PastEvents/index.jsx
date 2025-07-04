import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Table } from 'react-bootstrap';
import axios from 'axios';
import Navbar from "../../component/Navbar";
 
const PastEvents = () => {
  const student_id = localStorage.getItem("student_id");
  console.log("student_id:", student_id);
  const [events, setEvents] = useState([]);
  const [fullEventList, setFullEventList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
 
 useEffect(() => {
  const student_id = localStorage.getItem("student_id");
 
 
  if (student_id) {
    axios.get(`http://127.0.0.1:5000/showpastevents/${student_id}`)
      .then((response) => {
        const { past_events } = response.data;
 
        const transformed = past_events.map((event) => ({
          eventname: event.title,
          startdate: new Date(event.start_datetime).toLocaleDateString(),
          enddate: new Date(event.end_datetime).toLocaleDateString(),
          by: `User ${event.created_by}`,
          type: event.tags.join(", "),
        }));
 
        setEvents(transformed);
        setFullEventList(transformed);
      })
      .catch((err) => console.error("Error fetching past events:", err));
  }
}, []);
 
 
  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    const filtered = fullEventList.filter((event) =>
      event.eventname.toLowerCase().includes(term) ||
      event.by.toLowerCase().includes(term) ||
      event.type.toLowerCase().includes(term)
    );
    setEvents(filtered);
  };
 
  return (
    <>
      <Navbar />
      <div className="col-12 content-wrapper past-events">
        <Container fluid>
          <Row>
            <Col>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="heading" style={{ marginTop: '70px' }}>PAST EVENTS</h2>
                <div className="d-flex justify-content-end align-items-center gap-3 mb-3" style={{ marginTop: '70px' }}>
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
                </div>
              </div>
 
              <div className="table-scroll-wrapper">
                <Table hover size="sm" className="past-table">
                  <thead className="table-light">
                    <tr>
                      <th>Event Name</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Conducted By</th>
                      <th>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event, index) => (
                      <tr key={event.event_id}>
                        <td>{event.eventname}</td>
                        <td>{event.startdate}</td>
                        <td>{event.enddate}</td>
                        <td>{event.by}</td>
                        <td>{event.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
};
 
export default PastEvents;