import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import axios from "axios";
import loginBg from "../../assets/loginBg.png";

const Login = () => {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/login", form);
      const { data } = response;

      console.log("Login API response:", data);

      localStorage.clear();

      localStorage.setItem("user_id", data.user_id);
      localStorage.setItem("role", data.role);
      localStorage.setItem("name", data.name);
      localStorage.setItem("email", data.email);
      if (data.phone) localStorage.setItem("phone", data.phone);

      if (data.role === "student") {
        localStorage.setItem("student_id", data.student_id);
        navigate("/Search");
      } else if (data.role === "college_admin") {
        localStorage.setItem("college_id", data.college_id);
        navigate("/collegeadmin");
      } else if (data.role === "superadmin") {
        localStorage.setItem("super_admin_id", data.super_admin_id);
        navigate("/superadmin"); // 🚀 redirect for superadmin
      } else {
        alert("Unknown role. Cannot navigate.");
      }
    } catch (error) {
      console.error(
        "Login failed:",
        error.response?.data?.error || error.message
      );
      toast.error("Invalid credentials");
    }
  };

  return (
    <div className="container-fluid">
      <div className="row">
        {/* Left side with image */}
        <div className="col-lg-6 p-0 vh-100">
          <img
            src={loginBg}
            alt="Login Background"
            className="w-100"
            style={{ height: "100vh", objectFit: "cover" }}
          />
        </div>

        {/* Right side with form */}
        <div className="col-lg-6 d-flex align-items-center">
          <div className="col-lg-8 mx-auto">
            <h1 className="custom-login"style={{ fontFamily: 'Poppins, sans-serif' }}>EVENTLOOP</h1>
            <form onSubmit={onSubmit}>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email address
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
                <div id="emailHelp" className="form-text">
                  We'll never share your email with anyone else.
                </div>
              </div>
              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="d-grid gap-2">
                <button type="submit" className="btn btn-primary btn-lg custom-login-btn">
                  Login
                </button>
              </div>
            </form>
            <div className="mt-3 text-center">
              <Link to="/userorcollege" style={{color:"black"}}>New to Eventloop? Register here.</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
