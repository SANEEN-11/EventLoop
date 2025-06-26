import { useState } from "react";
import "./style.css";
import signupbg from "../../assets2/poster.png";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function AddCollegeAdmin() {
  const [form, setForm] = useState({
    name: "",
    college_name: "",
    college_location: "",
    email: "",
    password: "",
    phone: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, college_name, college_location, email, password, phone } = form;

    if (!name || !college_name || !college_location || !email || !password || !phone) {
      alert("All required fields must be filled");
      return;
    }

    if (!isNaN(name)) {
      alert("Name cannot be a number");
      return;
    }

    if (phone.length > 10) {
      alert("Phone number cannot exceed 10 digits");
      return;
    }

    if (password.length < 8) {
      alert("Password must be at least 8 characters long");
      return;
    }

    try {
      const payload = {
        name,
        email,
        password,
        phone,
        college_name,
        college_location,
      };

      const res = await axios.post("http://localhost:5000/addcollegeadmin", payload);
      alert("Registration successful");
      navigate("/search");
    } catch (error) {
      console.error("Registration error:", error);
      alert(error.response?.data?.error || "Registration failed");
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="row">
        <div className="col-lg-6">
          <img src={signupbg} alt="poster" className="half-screen-img" />
        </div>
        <div className="col-lg-6 signup-container">
          <div className="row justify-content-center">
            <div className="col-lg-8 mb">
              <h1 className="fw-bold" style={{ marginTop: "30px", marginBottom: "30px", fontSize: "3rem" }}>
                EVENTLOOP
              </h1>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">ADMIN NAME</label>
                  <input type="text" className="form-control" id="name" value={form.name} onChange={handleChange} />
                </div>

                <div className="mb-3">
                  <label htmlFor="college_name" className="form-label">COLLEGE NAME</label>
                  <input type="text" className="form-control" id="college_name" value={form.college_name} onChange={handleChange} />
                </div>

                <div className="mb-3">
                  <label htmlFor="college_location" className="form-label">COLLEGE LOCATION</label>
                  <input type="text" className="form-control" id="college_location" value={form.college_location} onChange={handleChange} />
                </div>

                <div className="mb-3">
                  <label htmlFor="email" className="form-label">EMAIL ID</label>
                  <input type="email" className="form-control" id="email" value={form.email} onChange={handleChange} />
                </div>

                <div className="mb-3">
                  <label htmlFor="password" className="form-label">PASSWORD</label>
                  <input type="password" className="form-control" id="password" value={form.password} onChange={handleChange} />
                </div>

                <div className="mb-3">
                  <label htmlFor="phone" className="form-label">PHONE NO.</label>
                  <input type="text" className="form-control" id="phone" value={form.phone} onChange={handleChange} />
                </div>

                <button type="submit" className="btn btn-lg signup-btn">ADD</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddCollegeAdmin;
