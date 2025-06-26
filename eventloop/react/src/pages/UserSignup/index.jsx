import React, { useState, useEffect } from 'react';
import loginBg from "../../assets/loginBg.png";
import './style.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from "react-icons/fa";
 
function UserSignup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
    year_of_study: "",
    role: "student",
  });
 
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
 
  const handleChange = (e) => {
    const { id, value } = e.target;
    const newValue = (id === "password" || id === "confirmPassword") ? value.replace(/\s/g, "") : value;
    setForm((prev) => ({
      ...prev,
      [id]: newValue,
    }));
  };
 
  useEffect(() => {
    const fetchLocation = async () => {
      if (form.pincode.length === 6) {
        try {
          const res = await axios.get(`https://api.postalpincode.in/pincode/${form.pincode}`);
          const data = res.data[0];
          if (data.Status === "Success") {
            const location = data.PostOffice[0];
            setForm((prev) => ({
              ...prev,
              city: location.District,
              state: location.State
            }));
          } else {
            setForm((prev) => ({
              ...prev,
              city: "",
              state: ""
            }));
          }
        } catch (error) {
          console.error("Failed to fetch location from pincode:", error);
        }
      }
    };
    fetchLocation();
  }, [form.pincode]);
 
  const validateForm = () => {
    const newErrors = {};
    const nameRegex = /^[a-zA-Z]+(?:\s[a-zA-Z]+)*$/;
    const emailRegex = /^[a-z0-9]+@[a-z]+\.[a-z]{2,3}$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    const addressRegex = /^[a-zA-Z0-9\s,.'()-/]+$/;
    const phoneRegex = /^[0-9]{10}$/;
    const pincodeRegex = /^[0-9]{6}$/;
 
    if (!form.name.trim()) newErrors.name = "Name is required.";
    else if (!nameRegex.test(form.name)) newErrors.name = "Only letters and spaces allowed.";
 
    if (!form.email.trim()) newErrors.email = "Email is required.";
    else if (!emailRegex.test(form.email)) newErrors.email = "Invalid Email format";
 
    if (!form.password.trim()) newErrors.password = "Password is required.";
    else if (!passwordRegex.test(form.password)) {
      newErrors.password = "Minimum 8 characters, with uppercase, lowercase, number, and symbol.";
    }
 
    if (!form.confirmPassword.trim()) newErrors.confirmPassword = "Confirm password is required.";
    else if (form.confirmPassword !== form.password) newErrors.confirmPassword = "Passwords do not match.";
 
    if (!form.gender) newErrors.gender = "Gender is required.";
 
    if (!form.address.trim()) newErrors.address = "Address is required.";
    else if (!addressRegex.test(form.address)) {
      newErrors.address = "Only letters, digits, commas, apostrophes, and parentheses allowed.";
    }
 
    if (!form.pincode.trim()) newErrors.pincode = "Pincode is required.";
    else if (!pincodeRegex.test(form.pincode)) newErrors.pincode = "Pincode must be 6 digits.";
 
    if (!form.city) newErrors.city = "City is required.";
    if (!form.state) newErrors.state = "State is required.";
 
    if (!form.phone.trim()) newErrors.phone = "Phone number is required.";
    else if (!phoneRegex.test(form.phone)) newErrors.phone = "Phone must be exactly 10 digits.";
 
    if (!form.year_of_study) newErrors.year_of_study = "Year of study is required.";
 
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
 
    try {
      await axios.post("http://127.0.0.1:5000/registerstudent", form);
      alert("Registration successful!");
      navigate("/");
    } catch (error) {
      console.error("Registration failed:", error);
      alert("Registration failed. Please try again.");
    }
  };
 
  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-lg-6 p-0 vh-100">
          <img src={loginBg} alt="poster" className="w-100 h-100 object-fit-cover" />
        </div>
        <div className="col-lg-6 scrollable-form-column">
          <div className="row h-100 justify-content-center">
            <div className="col-lg-8 m-auto">
              <h1 className='signup-heading'>EVENTLOOP</h1>
              <form onSubmit={handleSubmit}>
 
                {/* Username */}
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">Full Name</label>
                  <input type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`} id="name" value={form.name} onChange={handleChange} />
                  {errors.name && <div className="text-danger small">{errors.name}</div>}
                </div>
 
                {/* Email */}
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Email</label>
                  <input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} id="email" value={form.email} onChange={handleChange} />
                  {errors.email && <div className="text-danger small">{errors.email}</div>}
                </div>
 
                {/* Password */}
                <div className="mb-3 position-relative">
                  <label htmlFor="password" className="form-label">Password</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    id="password"
                    value={form.password}
                    onChange={handleChange}
                    style={{ paddingRight: "40px" }}
                  />
                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute", right: "10px", top: "70%",
                      transform: "translateY(-50%)", cursor: "pointer", color: "#666"
                    }}
                  >
                    {showPassword ? <FaEye/> : <FaEyeSlash /> }
                  </span>
                  {errors.password && <div className="text-danger small">{errors.password}</div>}
                </div>
 
                {/* Confirm Password */}
                <div className="mb-3 position-relative">
                  <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    id="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    style={{ paddingRight: "40px" }}
                  />
                  <span
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      position: "absolute", right: "10px", top: "70%",
                      transform: "translateY(-50%)", cursor: "pointer", color: "#666"
                    }}
                  >
                    {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
                  </span>
                  {errors.confirmPassword && <div className="text-danger small">{errors.confirmPassword}</div>}
                </div>
 
                {/* Gender */}
                <div className="mb-3">
                  <label htmlFor="gender" className="form-label">Gender</label>
                  <select className={`form-control ${errors.gender ? 'is-invalid' : ''}`} id="gender" value={form.gender} onChange={handleChange}>
                    <option value="" disabled>Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.gender && <div className="text-danger small">{errors.gender}</div>}
                </div>
 
                {/* Year of Study */}
                <div className="mb-3">
                  <label htmlFor="year_of_study" className="form-label">Year of Study</label>
                  <select className={`form-control ${errors.year_of_study ? 'is-invalid' : ''}`} id="year_of_study" value={form.year_of_study} onChange={handleChange}>
                    <option value="">Select Year</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                  {errors.year_of_study && <div className="text-danger small">{errors.year_of_study}</div>}
                </div>
 
                {/* Address */}
                <div className="mb-3">
                  <label htmlFor="address" className="form-label">Address</label>
                  <input type="text" className={`form-control ${errors.address ? 'is-invalid' : ''}`} id="address" value={form.address} onChange={handleChange} />
                  {errors.address && <div className="text-danger small">{errors.address}</div>}
                </div>
 
                {/* Pincode */}
                <div className="mb-3">
                  <label htmlFor="pincode" className="form-label">Pincode</label>
                  <input type="text" className={`form-control ${errors.pincode ? 'is-invalid' : ''}`} id="pincode" value={form.pincode} onChange={handleChange} />
                  {errors.pincode && <div className="text-danger small">{errors.pincode}</div>}
                </div>
 
                {/* City */}
                <div className="mb-3">
                  <label htmlFor="city" className="form-label">City</label>
                  <input type="text" className={`form-control ${errors.city ? 'is-invalid' : ''}`} id="city" value={form.city} readOnly />
                  {errors.city && <div className="text-danger small">{errors.city}</div>}
                </div>
 
                {/* State */}
                <div className="mb-3">
                  <label htmlFor="state" className="form-label">State</label>
                  <input type="text" className={`form-control ${errors.state ? 'is-invalid' : ''}`} id="state" value={form.state} readOnly />
                  {errors.state && <div className="text-danger small">{errors.state}</div>}
                </div>
 
                {/* Phone */}
                <div className="mb-3">
                  <label htmlFor="phone" className="form-label">Phone No.</label>
                  <input type="tel" className={`form-control ${errors.phone ? 'is-invalid' : ''}`} id="phone" value={form.phone} onChange={handleChange} />
                  {errors.phone && <div className="text-danger small">{errors.phone}</div>}
                </div>
 
                <button type="submit" className="btn signup-btn w-100" >Sign up</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
 
export default UserSignup;