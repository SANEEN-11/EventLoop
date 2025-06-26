import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import loginBg from '../../assets/loginbg.png';
 
export default function AdminProfile() {
  const adminId = 27; // This can be pulled from localStorage if dynamic
 
  const [formData, setFormData] = useState({
    adminname: '',
    email: '',
    password: '',
    phone: '',
  });
const [isEditable, setIsEditable] = useState(false);
const navigate = useNavigate();
 
 
  // Fetch admin profile on component mount
  useEffect(() => {
    axios.get(`http://127.0.0.1:5000/viewprofile/${adminId}`)
      .then((response) => {
        const { name, email, password, phone } = response.data;
        setFormData((prev) => ({
          ...prev,
          adminname: name,
          email,
          password,
          phone
        }));
      })
      .catch((error) => {
        console.error('Error fetching profile:', error);
      });
  }, [adminId]);
 
  // Input change handler
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
 
  // Submit handler
  const handleSubmit = (e) => {
  e.preventDefault();
 
  const payload = {
    name: formData.adminname,
    email: formData.email,
    password: formData.password,
    phone: formData.phone
  };
 
  axios
    .put(`http://127.0.0.1:5000/editcollegeadmin/${adminId}`, payload)
    .then((response) => {
      alert("Profile updated successfully!");
      setIsEditable(false);
    })
    .catch((error) => {
      console.error("Error updating profile:", error);
      alert("Failed to update profile");
    });
};
 
 
 
  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (confirmLogout) {
      axios.post("http://127.0.0.1:5000/logout")
        .then(() => {
          alert("Logged out successfully");
          localStorage.clear();
          sessionStorage.clear();
          navigate("/")
        })
        .catch((error) => {
          console.error("Logout failed:", error);

        });
    }
  };
 
  const handleDeleteAccount = () => {
    console.log('Deleting account');
    // Add delete logic
  };
 
  return (
    <div className="profile-page">
      <Container fluid className="p-0">
        <Row className="g-0">
          <Col lg={6} className="p-0 vh-100">
            <img
              src={loginBg}
              alt="poster"
              className="w-100"
              style={{ height: '100vh', objectFit: 'cover' }}
            />
          </Col>
          <Col lg={6} className="admin-right">
            <Button variant="link" className="close-btn" onClick={()=>{navigate("/collegeadmin")}}>×</Button>
            <Row className="h-100 justify-content-center">
              <Col lg={8} className="m-auto">
                <h1 className="welcome-title">Welcome Back!</h1>
                <Form id="profileForm" onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Admin Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="adminname"
                      value={formData.adminname}
                      onChange={handleChange}
                      required
                      disabled={!isEditable}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={!isEditable}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Password</Form.Label>
                    <Form.Control
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      disabled={!isEditable}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Phone</Form.Label>
                    <Form.Control
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      disabled={!isEditable}
                    />
                  </Form.Group>
 
                  <Button type="submit" className="admin-submit w-100">SUBMIT</Button>
                </Form>
 
                <div className="mt-4">
                  <Button
                    variant="danger"
                    className="admin-logout mb-2"
                    onClick={handleLogout}
                  >
                    LOGOUT
                  </Button>
                  {!isEditable && (
                    <Button variant="warning" className="mb-2" onClick={() => setIsEditable(true)}>
                      EDIT
                    </Button>
                  )}
 
                  <Button
                    variant="danger"
                    className="admin-delete"
                    onClick={handleDeleteAccount}
                  >
                    DELETE ACCOUNT
                  </Button>
 
                </div>
              </Col>
            </Row>
          </Col>
        </Row>
      </Container>
    </div>
  );
}