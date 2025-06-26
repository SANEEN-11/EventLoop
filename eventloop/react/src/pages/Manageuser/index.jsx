import React, { useState, useEffect } from "react";
import { Container, Row, Col, Form, Button, Table, Nav } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Navbar3 from "../../component/Navbar3";
import dash from "../../assets/dashboard.svg";
import manus from "../../assets/manage user.svg";
import manev from "../../assets/manage event.svg";
import manco from "../../assets/manage college.svg";
import "./style.css";
import axios from "axios";

const ManageUsers = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [collegeAdmins, setCollegeAdmins] = useState([]);
  const [pendingAdmins, setPendingAdmins] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [filteredCollegeAdmins, setFilteredCollegeAdmins] = useState([]);
  const [filteredPendingAdmins, setFilteredPendingAdmins] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showInactive, setShowInactive] = useState(false);
  const [activeTab, setActiveTab] = useState("students");

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get("http://localhost:5000/liststudent");
        console.log("Students response:", response.data);
        setStudents(response.data.students);
        setFilteredStudents(response.data.students);
      } catch (error) {
        console.error("Error fetching students:", error);
      }
    };

    const fetchCollegeAdmins = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/listcollegeadmin"
        );
        console.log("Raw college admins response:", response.data);

        // Separate active/inactive admins from pending ones
        const allAdmins = response.data.college_admins.map((admin) => ({
          ...admin,
          status: admin.admin_status || admin.status,
        }));

        console.log("All admins with normalized status:", allAdmins);

        // Filter out pending admins
        const activeInactiveAdmins = allAdmins.filter(
          (admin) => admin.status === "active" || admin.status === "inactive"
        );
        const pendingAdmins = allAdmins.filter(
          (admin) =>
            admin.status === "pending" ||
            admin.status === null ||
            admin.status === undefined ||
            admin.status === ""
        );

        console.log("Active/Inactive admins:", activeInactiveAdmins);
        console.log("Pending admins:", pendingAdmins);

        setCollegeAdmins(activeInactiveAdmins);
        setFilteredCollegeAdmins(activeInactiveAdmins);
        setPendingAdmins(pendingAdmins);
        setFilteredPendingAdmins(pendingAdmins);
      } catch (error) {
        console.error("Error fetching college admins:", error);
      }
    };

    fetchStudents();
    fetchCollegeAdmins();
  }, []);

  const getCurrentUsers = () => {
    switch (activeTab) {
      case "students":
        return filteredStudents;
      case "collegeAdmins":
        return filteredCollegeAdmins;
      case "pendingAdmins":
        return filteredPendingAdmins;
      default:
        return [];
    }
  };

  const getCurrentFullList = () => {
    switch (activeTab) {
      case "students":
        return students;
      case "collegeAdmins":
        return collegeAdmins;
      case "pendingAdmins":
        return pendingAdmins;
      default:
        return [];
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    const filterUsers = (userList) => {
      return userList.filter(
        (user) =>
          user.name.toLowerCase().includes(term) ||
          user.email.toLowerCase().includes(term) ||
          (user.city && user.city.toLowerCase().includes(term))
      );
    };

    setFilteredStudents(filterUsers(students));
    setFilteredCollegeAdmins(filterUsers(collegeAdmins));
    setFilteredPendingAdmins(filterUsers(pendingAdmins));
    setSelectedUsers([]); // Clear selections when searching
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedUsers([]); // Clear selections when switching tabs
    setSearchTerm(""); // Clear search when switching tabs
    setFilteredStudents(students);
    setFilteredCollegeAdmins(collegeAdmins);
    setFilteredPendingAdmins(pendingAdmins);
  };

  const handleRowCheckbox = (userObj) => {
    setSelectedUsers((prev) =>
      prev.includes(userObj)
        ? prev.filter((u) => u !== userObj)
        : [...prev, userObj]
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const currentUsers = getCurrentUsers();
      if (activeTab === "pendingAdmins") {
        setSelectedUsers(currentUsers);
      } else {
        const activeUsers = currentUsers.filter(
          (user) => user.status === "active"
        );
        setSelectedUsers(activeUsers);
      }
    } else {
      setSelectedUsers([]);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const user of selectedUsers) {
        await axios.delete("http://localhost:5000/deleteadmin_students", {
          params: {
            user_id: user.user_id,
          },
        });
      }

      // Update the appropriate list after deletion
      if (activeTab === "students") {
        const updatedStudents = students.filter(
          (user) => !selectedUsers.includes(user)
        );
        setStudents(updatedStudents);
        const filtered = updatedStudents.filter(
          (user) =>
            user.name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm) ||
            (user.city && user.city.toLowerCase().includes(searchTerm))
        );
        setFilteredStudents(filtered);
      } else if (activeTab === "collegeAdmins") {
        const updatedAdmins = collegeAdmins.filter(
          (user) => !selectedUsers.includes(user)
        );
        setCollegeAdmins(updatedAdmins);
        const filtered = updatedAdmins.filter(
          (user) =>
            user.name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm) ||
            (user.city && user.city.toLowerCase().includes(searchTerm))
        );
        setFilteredCollegeAdmins(filtered);
      }

      setSelectedUsers([]);
    } catch (error) {
      console.error("Error deleting users:", error);
    }
  };

  const handleApproveReject = async (admin, action) => {
    try {
      console.log(`${action}ing admin:`, admin);

      // For pending admins, we need to map user_id to admin_id for the API
      // Based on your DB structure, pending admins have user_id but API expects admin_id
      const adminIdForAPI = admin.admin_id || admin.user_id;
      console.log("Admin ID being sent to API:", adminIdForAPI);

      const response = await axios.post(
        "http://localhost:5000/collegeadminapproval",
        {
          admin_id: adminIdForAPI,
          action: action,
        }
      );

      console.log("API Response:", response.data);

      if (response.status === 200) {
        // Use the specific admin's identifier to filter from pending list
        // For pending admins, we should match by user_id since that's what they have
        const userIdToRemove = admin.user_id;

        // Remove only the specific admin from pending list
        const updatedPending = pendingAdmins.filter(
          (u) => u.user_id !== userIdToRemove
        );

        setPendingAdmins(updatedPending);

        // Apply search filter to the updated pending list
        const filteredUpdated = updatedPending.filter(
          (user) =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.city &&
              user.city.toLowerCase().includes(searchTerm.toLowerCase()))
        );
        setFilteredPendingAdmins(filteredUpdated);

        // If approved, add to college admins list with the correct structure
        if (action === "approve") {
          const approvedAdmin = {
            ...admin,
            status: "active",
            admin_id: adminIdForAPI, // Ensure we have admin_id for the approved admin
          };
          setCollegeAdmins((prev) => [...prev, approvedAdmin]);

          // Apply search filter when adding to college admins
          if (
            !searchTerm ||
            approvedAdmin.name
              .toLowerCase()
              .includes(searchTerm.toLowerCase()) ||
            approvedAdmin.email
              .toLowerCase()
              .includes(searchTerm.toLowerCase()) ||
            (approvedAdmin.city &&
              approvedAdmin.city
                .toLowerCase()
                .includes(searchTerm.toLowerCase()))
          ) {
            setFilteredCollegeAdmins((prev) => [...prev, approvedAdmin]);
          }
        }

        console.log(
          `Admin with user_id ${userIdToRemove} ${action}d successfully`
        );
        alert(`Admin ${action}d successfully!`);
      }
    } catch (error) {
      console.error(`Error ${action}ing admin:`, error);
      console.error("Error details:", error.response?.data);
      alert(
        `Error ${action}ing admin: ${
          error.response?.data?.error || error.message
        }`
      );
    }
  };

  const handleAddCollegeAdmin = () => {
    navigate("/addcollegeadmin");
  };

  const handleEdit = (index) => {
    console.log(`Editing user at index ${index}`);
  };

  const handleDelete = async (index) => {
    const currentUsers = getCurrentUsers();
    const userToDelete = currentUsers[index];

    try {
      await axios.delete("http://localhost:5000/deleteadmin_students", {
        params: {
          user_id: userToDelete.user_id,
        },
      });

      if (activeTab === "students") {
        const updatedStudents = students.filter(
          (u) => u.user_id !== userToDelete.user_id
        );
        setStudents(updatedStudents);
        const updatedFiltered = filteredStudents.filter((_, i) => i !== index);
        setFilteredStudents(updatedFiltered);
      } else if (activeTab === "collegeAdmins") {
        const updatedAdmins = collegeAdmins.filter(
          (u) => u.user_id !== userToDelete.user_id
        );
        setCollegeAdmins(updatedAdmins);
        const updatedFiltered = filteredCollegeAdmins.filter(
          (_, i) => i !== index
        );
        setFilteredCollegeAdmins(updatedFiltered);
      } else if (activeTab === "pendingAdmins") {
        const updatedPending = pendingAdmins.filter(
          (u) => u.user_id !== userToDelete.user_id
        );
        setPendingAdmins(updatedPending);
        const updatedFiltered = filteredPendingAdmins.filter(
          (_, i) => i !== index
        );
        setFilteredPendingAdmins(updatedFiltered);
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const getFilteredUsersForDisplay = () => {
    const currentUsers = getCurrentUsers();
    if (activeTab === "pendingAdmins") {
      return currentUsers; // Show all pending admins
    }
    return currentUsers.filter((user) =>
      !showInactive ? user.status === "active" : user.status === "inactive"
    );
  };

  const filteredUsers = getFilteredUsersForDisplay();

  const getTabTitle = () => {
    switch (activeTab) {
      case "students":
        return "Student";
      case "collegeAdmins":
        return "College Admin";
      case "pendingAdmins":
        return "Pending Admin";
      default:
        return "User";
    }
  };

  return (
    <>
      <Navbar3 isSearch={false} />
      <div className="container-fluid">
        <div className="row">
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
                <Link className="nav-link active" to="/manageuser">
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
                <Link className="nav-link" to="/manageevent">
                  Manage Events
                </Link>
              </div>
            </nav>
          </div>

          <div
            className="col-12 col-md-9 col-lg-10 content-wrapper"
            style={{ marginTop: "65px" }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="heading">Manage Users</h2>
              <div className="d-flex gap-3">
                <div className="search-bar-wrapper">
                  <Form.Control
                    type="text"
                    placeholder="Search user"
                    value={searchTerm}
                    onChange={handleSearch}
                    className="search-bar with-icon"
                  />
                  <i className="bi bi-search search-icon"></i>
                </div>
                {activeTab === "collegeAdmins" && (
                  <Button className="add-btn" onClick={handleAddCollegeAdmin}>
                    <i className="bi bi-plus-lg me-1"></i> Add Admin
                  </Button>
                )}
                {activeTab !== "pendingAdmins" && (
                  <Button
                    variant="danger"
                    onClick={handleDeleteSelected}
                    disabled={selectedUsers.length === 0 || showInactive}
                    className="d-flex align-items-center gap-2 dlt-select"
                  >
                    <span className="icon-wrapper">
                      <i className="bi bi-trash"></i>
                    </span>
                    <span className="text-wrapper">Delete Selected</span>
                  </Button>
                )}
                {activeTab !== "pendingAdmins" && (
                  <Button
                    style={{
                      height: "40px",
                      width: "140px",
                      marginTop: "30px",
                    }}
                    variant="secondary"
                    onClick={() => setShowInactive(!showInactive)}
                  >
                    {showInactive ? "Hide Inactive" : "Show Inactive"}
                  </Button>
                )}
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="mb-4">
              <Nav variant="tabs" className="custom-tabs">
                <Nav.Item>
                  <Nav.Link
                    active={activeTab === "students"}
                    onClick={() => handleTabChange("students")}
                    className={
                      activeTab === "students" ? "active-tab" : "inactive-tab"
                    }
                  >
                    Students
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link
                    active={activeTab === "collegeAdmins"}
                    onClick={() => handleTabChange("collegeAdmins")}
                    className={
                      activeTab === "collegeAdmins"
                        ? "active-tab"
                        : "inactive-tab"
                    }
                  >
                    College Admins
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link
                    active={activeTab === "pendingAdmins"}
                    onClick={() => handleTabChange("pendingAdmins")}
                    className={
                      activeTab === "pendingAdmins"
                        ? "active-tab"
                        : "inactive-tab"
                    }
                  >
                    Pending Admins
                    {pendingAdmins.length > 0 && (
                      <span className="badge bg-warning ms-2">
                        {pendingAdmins.length}
                      </span>
                    )}
                  </Nav.Link>
                </Nav.Item>
              </Nav>
            </div>

            <div className="table-scroll-wrapper">
              <Table hover size="sm" className="users-table">
                <thead className="table-light">
                  <tr>
                    <th>
                      <Form.Check
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={
                          activeTab === "pendingAdmins"
                            ? selectedUsers.length === filteredUsers.length &&
                              selectedUsers.length > 0
                            : !showInactive &&
                              selectedUsers.length ===
                                getCurrentUsers().filter(
                                  (u) => u.status === "active"
                                ).length &&
                              selectedUsers.length > 0
                        }
                        disabled={activeTab !== "pendingAdmins" && showInactive}
                      />
                    </th>
                    <th>{activeTab === "students" ? "user_id" : "admin_id"}</th>
                    <th>Name</th>
                    <th>E-mail</th>
                    <th>Phone</th>
                    {activeTab === "students" && <th>City</th>}
                    {(activeTab === "collegeAdmins" ||
                      activeTab === "pendingAdmins") && <th>College_id</th>}
                    {activeTab !== "pendingAdmins" && <th>Status</th>}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user, index) => (
                    <tr key={user.user_id || user.admin_id}>
                      <td>
                        <Form.Check
                          type="checkbox"
                          checked={selectedUsers.includes(user)}
                          onChange={() => handleRowCheckbox(user)}
                          disabled={
                            activeTab !== "pendingAdmins" &&
                            (showInactive || user.status === "inactive")
                          }
                        />
                      </td>
                      <td>
                        {/* For pending admins, show user_id. For others, show admin_id or user_id */}
                        {activeTab === "pendingAdmins"
                          ? user.user_id
                          : user.admin_id || user.user_id}
                      </td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.phone || "-"}</td>
                      {activeTab === "students" && <td>{user.city || "-"}</td>}
                      {(activeTab === "collegeAdmins" ||
                        activeTab === "pendingAdmins") && (
                        <td>{user.college_id || "-"}</td>
                      )}
                      {activeTab !== "pendingAdmins" && (
                        <td>
                          <span
                            className={`status-badge ${
                              user.status === "active"
                                ? "status-active"
                                : "status-inactive"
                            }`}
                          >
                            {user.status || "-"}
                          </span>
                        </td>
                      )}
                      <td>
                        {activeTab === "pendingAdmins" ? (
                          <div className="d-flex gap-2">
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() =>
                                handleApproveReject(user, "approve")
                              }
                              aria-label="Approve admin"
                            >
                              <i className="bi bi-check-lg"></i> Approve
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() =>
                                handleApproveReject(user, "reject")
                              }
                              aria-label="Reject admin"
                            >
                              <i className="bi bi-x-lg"></i> Reject
                            </Button>
                          </div>
                        ) : (
                          <>
                            <Button
                              variant="link"
                              className="btn-icon pen-icon"
                              onClick={() => handleEdit(index)}
                              disabled={showInactive}
                              aria-label="Edit user"
                            >
                              <i className="bi bi-pencil fs-6"></i>
                            </Button>
                            <Button
                              variant="link"
                              className="btn-icon btn-delete trash-icon"
                              onClick={() => handleDelete(index)}
                              disabled={showInactive}
                              aria-label="Delete user"
                            >
                              <i className="bi bi-trash fs-6"></i>
                            </Button>
                          </>
                        )}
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

export default ManageUsers;
