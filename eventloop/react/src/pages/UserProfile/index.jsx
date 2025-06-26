import { useState, useEffect } from "react";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import Slider from "react-slick";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./style.css";
import loginBg from "../../assets/loginbg.png";
import axios from "axios";
 
export default function ProfilePage() {
  const userId = localStorage.getItem("user_id");
  const navigate = useNavigate();
 
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    gender: "",
    address: "",
    pincode: "",
    city: "",
    state: "",
    phone: "",
  });
 
  const [errors, setErrors] = useState({});
  const [isEditable, setIsEditable] = useState(false);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
 
  useEffect(() => {
    if (userId) {
      axios.get(`http://127.0.0.1:5000/regdupcomingevents/${userId}`)
        .then((response) => {
          if (response.data && response.data.upcoming_events) {
            setUpcomingEvents(response.data.upcoming_events);
          }
        })
        .catch((error) => {
          console.error("Error fetching upcoming events:", error);
        });
    }
  }, [userId]);
 
  useEffect(() => {
    axios
      .get(`http://127.0.0.1:5000/viewprofile/${userId}`)
      .then((response) => {
        if (response.data) {
          setFormData(response.data);
        }
      })
      .catch((error) => {
        console.error("Error fetching profile:", error);
      });
  }, [userId]);
 
  useEffect(() => {
    const fetchLocation = async () => {
      if (/^\d{6}$/.test(formData.pincode)) {
        try {
          const res = await axios.get(`https://api.postalpincode.in/pincode/${formData.pincode}`);
          const data = res.data[0];
          if (data.Status === "Success") {
            const location = data.PostOffice[0];
            setFormData((prev) => ({
              ...prev,
              city: location.District,
              state: location.State,
            }));
          } else {
            setFormData((prev) => ({ ...prev, city: "", state: "" }));
          }
        } catch (err) {
          console.error("Error fetching pincode info", err);
        }
      }
    };
    fetchLocation();
  }, [formData.pincode]);
 
  const handleChange = (e) => {
    const { name, value } = e.target;
    const newValue = name === "password" ? value.replace(/\s/g, "") : value;
    setFormData({ ...formData, [name]: newValue });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };
 
  const validateForm = () => {
    const newErrors = {};
    const nameRegex = /^[a-zA-Z]+(?:\s[a-zA-Z]+)*$/;
    const emailRegex = /^[a-z0-9]+@[a-z]+\.[a-z]{2,3}$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    const addressRegex = /^[a-zA-Z0-9\s,.'()\-\/]+$/;
    const phoneRegex = /^[0-9]{10}$/;
    const pincodeRegex = /^[0-9]{6}$/;
 
    if (!formData.name.trim()) newErrors.name = "Name is required.";
    else if (!nameRegex.test(formData.name)) newErrors.name = "Only letters and spaces allowed.";
 
    if (!formData.email.trim()) newErrors.email = "Email is required.";
    else if (!emailRegex.test(formData.email)) newErrors.email = "Invalid email format.";
 
    if (!formData.password.trim()) newErrors.password = "Password is required.";
    else if (!passwordRegex.test(formData.password)) newErrors.password = "At least 8 characters, including uppercase, lowercase, number, and symbol.";
 
    if (!formData.gender) newErrors.gender = "Gender is required.";
 
    if (!formData.address.trim()) newErrors.address = "Address is required.";
    else if (!addressRegex.test(formData.address)) newErrors.address = "Invalid address format.";
 
    if (!formData.pincode.trim()) newErrors.pincode = "Pincode is required.";
    else if (!pincodeRegex.test(formData.pincode)) newErrors.pincode = "Pincode must be 6 digits.";
 
    if (!formData.city) newErrors.city = "City is required.";
    if (!formData.state) newErrors.state = "State is required.";
 
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required.";
    else if (!phoneRegex.test(formData.phone)) newErrors.phone = "Phone must be 10 digits.";
 
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
 
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    axios
      .put(`http://127.0.0.1:5000/editstudent/${userId}`, formData)
      .then((response) => {
        alert("Profile updated successfully!");
        setIsEditable(false);
      })
      .catch((error) => {
        console.error("Error updating profile:", error);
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
 
  const slickSettings = {
    dots: true,
    infinite: true,
    slidesToShow: 3,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1000,
        settings: { slidesToShow: 3, slidesToScroll: 1, infinite: false, dots: true },
      },
      {
        breakpoint: 600,
        settings: { slidesToShow: 3, slidesToScroll: 1, dots: false },
      },
      {
        breakpoint: 480,
        settings: { slidesToShow: 1, slidesToScroll: 1, dots: true },
      },
    ],
  };
 
  return (
    <div className="profile-page">
      <Container fluid className="p-0">
        <Row className="g-0">
          <Col lg={3} className="p-0 vh-100">
            <div className="left-side">
              <img src={loginBg} alt="poster" className="w-100" style={{ height: "100vh", objectFit: "cover" }} />
            </div>
          </Col>
          <Col lg={9} className="right-side">
            <Button variant="link" className="close-btn" onClick={()=>{navigate("/search")}}>×</Button>
            <Col lg={8} className="m-auto">
              <h1 className="welcome-title">Welcome Back!</h1>
              <Form id="profileForm" onSubmit={handleSubmit}>
                {Object.entries(formData).map(([key, value]) => (
                  <Form.Group className="mb-3" key={key}>
                    <Form.Label>{key.charAt(0).toUpperCase() + key.slice(1)}</Form.Label>
                    {key === "gender" ? (
                      <Form.Select name="gender" value={formData.gender} onChange={handleChange} disabled={!isEditable}>
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </Form.Select>
                    ) : (
                      <Form.Control
                        type={key === "password" ? "password" : "text"}
                        name={key}
                        value={value}
                        onChange={handleChange}
                        disabled={!isEditable}
                        isInvalid={!!errors[key]}
                      />
                    )}
                    {errors[key] && <Form.Text className="text-danger small">{errors[key]}</Form.Text>}
                  </Form.Group>
                ))}
                {isEditable && (
                  <Button type="submit" className="save-btn-custom w-100">
                    SAVE CHANGES
                  </Button>
                )}
              </Form>
              <section className="mt-4">
                <h2 className="upcoming-title">Upcoming Events</h2>
                <Slider {...slickSettings}>
                  {upcomingEvents.map((event, index) => (
                    <div key={index}>
                      <img
                        src={event.poster_url}
                        alt={`Event ${event.event_id}`}
                        className="d-block w-100"
                        style={{ height: "300px", objectFit: "cover" }}
                      />
                    </div>
                  ))}
                </Slider>
              </section>
              <div className="mt-4 text-center">
                <a href="/pastevents" className="font-poppins" style={{ fontSize: "20px", fontWeight: "500", color: "black", marginLeft: "650px", textDecoration: "underline", marginTop: "40px" }}>
                  Past Events
                </a>
              </div>
              <div className="mt-4">
                <Button variant="warning" className="mb-2 me-2" style={{ marginTop: '20px' }} onClick={() => setIsEditable(true)}>EDIT</Button>
                <Button variant="danger" className="me-2" onClick={handleLogout} style={{ marginLeft: "700px" }}>LOGOUT</Button>
              </div>
            </Col>
          </Col>
        </Row>
      </Container>
    </div>
  );
}