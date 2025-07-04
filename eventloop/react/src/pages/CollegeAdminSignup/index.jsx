import { useState } from "react";
import "./style.css";
import signupbg from "../../assets2/poster.png";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
 
function CollegeAdminSignup() {
  const [form, setForm] = useState({
    name: "",
    college_name: "",
    email: "",
    password: "",
    phone: "",
    location: "",
    contact_email: "",
    contact_phone: "",
  });
 
  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [id]: value,
    }));
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
 
    // Validation
    if (
      !form.name ||
      !form.college_name ||
      !form.email ||
      !form.password ||
      !form.phone
    ) {
      toast.error("All required fields must be filled");
      return;
    }
 
    if (!isNaN(form.name)) {
      toast.error("Name cannot be a number");
      return;
    }
 
    if (form.phone.length > 10) {
      toast.error("Phone number cannot exceed 10 digits");
      return;
    }
 
    if (form.password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }
 
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        college_name: form.college_name,
        location: form.location,
        contact_email: form.contact_email,
        contact_phone: form.contact_phone,
      };
 
      const res = await axios.post(
        "http://127.0.0.1:5000/registercollegeadmin",
        payload
      );
 
      
      toast.success("Your request has been sent");
      // navigate("/search"); ← removed
 
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(error.response?.data?.error || "Registration failed");
    }
  };
 
  return (
    <div className="container-fluid p-0">
      <ToastContainer position="top-center" autoClose={3000} />
      <div className="row">
        <div className="col-lg-6">
          <img src={signupbg} alt="poster" className="half-screen-img" />
        </div>
        <div className="col-lg-6 signup-container">
          <div className="row justify-content-center">
            <div className="col-lg-8 mb">
              <h1
                className="fw-bold"
                style={{
                  marginTop: "30px",
                  marginBottom: "30px",
                  fontSize: "3rem",
                }}
              >
                EVENTLOOP
              </h1>
 
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">
                    ADMIN NAME
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    value={form.name}
                    onChange={handleChange}
                  />
                </div>
 
                <div className="mb-3">
                  <label htmlFor="college_name" className="form-label">
                    COLLEGE NAME
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="college_name"
                    value={form.college_name}
                    onChange={handleChange}
                  />
                </div>
 
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">
                    EMAIL ID
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
 
                <div className="mb-3">
                  <label htmlFor="password" className="form-label">
                    PASSWORD
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    value={form.password}
                    onChange={handleChange}
                  />
                </div>
 
                <div className="mb-3">
                  <label htmlFor="phone" className="form-label">
                    PHONE NO.
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="phone"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
 
                {/* Optional Fields */}
                <div className="mb-3">
                  <label htmlFor="location" className="form-label">
                    COLLEGE LOCATION
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="location"
                    value={form.location}
                    onChange={handleChange}
                  />
                </div>
 
                <div className="mb-3">
                  <label htmlFor="contact_email" className="form-label">
                    COLLEGE CONTACT EMAIL 
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="contact_email"
                    value={form.contact_email}
                    onChange={handleChange}
                  />
                </div>
 
                <div className="mb-3">
                  <label htmlFor="contact_phone" className="form-label">
                    COLLEGE CONTACT PHONE
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="contact_phone"
                    value={form.contact_phone}
                    onChange={handleChange}
                  />
                </div>
 
                <button type="submit" className="btn btn-lg signup-btn">
                  SIGN UP
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
 
export default CollegeAdminSignup;