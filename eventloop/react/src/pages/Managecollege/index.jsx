import React, { useState, useEffect } from "react";
import { Container, Row, Col, Form, Button, Table } from "react-bootstrap";
import Navbar3 from "../../component/Navbar3.jsx";
import dash from "../../assets/dashboard.svg";
import manus from "../../assets/mu.svg";
import manev from "../../assets/me.svg";
import manco from "../../assets/mc.svg";
import "./style.css";
import { Link } from "react-router-dom";
import axios from "axios";

const ManageColleges = () => {
  const [colleges, setColleges] = useState([]);
  const [filteredColleges, setFilteredColleges] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedColleges, setSelectedColleges] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/listcollege")
      .then((res) => {
        const updatedColleges = (res.data.colleges || []).map(college => ({
          ...college,
          status: college.status || "active"
        }));
        setColleges(updatedColleges);
        setFilteredColleges(updatedColleges);
      })
      .catch((err) => {
        console.error("Error fetching colleges:", err);
      });
  }, []);

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    const filtered = colleges.filter(
      (college) =>
        college.name.toLowerCase().includes(term) ||
        college.location.toLowerCase().includes(term) ||
        college.contact_email.toLowerCase().includes(term) ||
        String(college.college_id).includes(term)
    );
    setFilteredColleges(filtered);
  };

  const handleCollegeCheckbox = (college) => {
    setSelectedColleges((prev) =>
      prev.includes(college)
        ? prev.filter((c) => c !== college)
        : [...prev, college]
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedColleges(filteredColleges);
    } else {
      setSelectedColleges([]);
    }
  };

  const handleDeleteCollege = async (collegeName) => {
    const confirmed = window.confirm("Are you sure you want to delete this college?");
    if (!confirmed) return;

    try {
      await axios.delete(`http://localhost:5000/deletecollege?name=${encodeURIComponent(collegeName)}`);
      alert("College deleted successfully");
      setFilteredColleges((prev) => prev.filter((c) => c.name !== collegeName));
      setColleges((prev) => prev.filter((c) => c.name !== collegeName));
    } catch (err) {
      console.error("Error deleting college:", err);
      alert("Failed to delete college");
    }
  };

  const handleDeleteSelected = async () => {
    const confirmed = window.confirm("Are you sure you want to delete the selected colleges?");
    if (!confirmed) return;

    try {
      for (const college of selectedColleges) {
        await axios.delete(`http://localhost:5000/deletecollege?name=${encodeURIComponent(college.name)}`);
      }
      const remaining = filteredColleges.filter(
        (college) => !selectedColleges.includes(college)
      );
      setFilteredColleges(remaining);
      setColleges((prev) => prev.filter((college) => !selectedColleges.includes(college)));
      setSelectedColleges([]);
      alert("Selected colleges deleted successfully");
    } catch (err) {
      console.error("Error deleting selected colleges:", err);
      alert("Failed to delete one or more colleges");
    }
  };

  const handleAddUser = () => {
    console.log("Add Admin clicked");
  };

  const handleEdit = (index) => {
    console.log(`Editing College at index ${index}`);
  };

  return (
    <>
      <Navbar3 />
      <div className="container-fluid">
        <div className="row">
          {/* Sidebar */}
          <div className="col-12 col-md-3 col-lg-2 border-end min-vh-100" style={{marginTop:"65px"}}>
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
                <Link className="nav-link active" to="/managecollege">
                  Manage Colleges
                </Link>
              </div>
              <div className="d-flex align-items-center gap-2 mb-4">
                <img src={manev} width="40" alt="Manage Events" />
                <Link className="nav-link" to="/manageevent">
                  Manage Events
                </Link>
              </div>
            </nav>
          </div>

          {/* Main Content */}
          <div className="col-12 col-md-9 col-lg-10 content-wrapper" style={{marginTop:"65px"}}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="heading">Manage Colleges</h2>
              <div className="d-flex justify-content-end align-items-center gap-3 mb-3">
                <Form.Control
                  type="text"
                  placeholder="Search colleges"
                  className="search-bar"
                  value={searchTerm}
                  onChange={handleSearch}
                />
                
                <Button
                  variant="danger"
                  onClick={handleDeleteSelected}
                  disabled={selectedColleges.length === 0}
                  className="d-flex align-items-center gap-2 dlt-select"
                >
                  <span className="icon-wrapper">
                    <i className="bi bi-trash"></i>
                  </span>
                  <span className="text-wrapper">Delete Selected</span>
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
                          selectedColleges.length === filteredColleges.length &&
                          filteredColleges.length > 0
                        }
                      />
                    </th>
                    <th>College Name</th>
                    <th>Location</th>
                    
                    <th>College ID</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredColleges.map((college, index) => (
                    <tr key={index}>
                      <td>
                        <Form.Check
                          type="checkbox"
                          checked={selectedColleges.includes(college)}
                          onChange={() => handleCollegeCheckbox(college)}
                        />
                      </td>
                      <td>{college.name}</td>
                      <td>{college.location}</td>
                     
                      <td>{college.college_id}</td>
                      <td>{college.status}</td>
                      <td>
                        <Button
                          variant="link"
                          className="btn-icon tick-icon"
                          onClick={() => handleEdit(index)}
                          aria-label="Edit"
                        >
                          <i className="bi bi-check-circle-fill fs-6"></i>
                        </Button>
                        <Button
                          variant="link"
                          className="btn-icon btn-delete trash-icon"
                          onClick={() => handleDeleteCollege(college.name)}
                          aria-label="Delete"
                        >
                          <i className="bi bi-x-circle-fill fs-6"></i>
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

export default ManageColleges;
