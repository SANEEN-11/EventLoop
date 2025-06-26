import { useState, useEffect } from "react";
import axios from "axios";

function RegisterModal({ show, handleClose, eventId, onSuccess }) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    student_id: "",
    event_id: eventId,
  });

  useEffect(() => {
    const fullName = localStorage.getItem("name") || "";
    const email = localStorage.getItem("email") || "";
    const phone = localStorage.getItem("phone") || "";
    const student_id = localStorage.getItem("student_id") || "";

    setFormData({
      fullName,
      email,
      phone,
      student_id,
      event_id: eventId,
    });
  }, [show]);

  const handleBackdropClick = (e) => {
    if (e.target.classList.contains("modal")) {
      handleClose();
    }
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const payload = {
      student_id: formData.student_id,
      event_id: eventId,
    };

    const response = await axios.post(
      "http://localhost:5000/registerevent",
      payload
    );

    const msg = response?.data?.message;

    if (msg === "Already registered for this event") {
      alert(msg);
      onSuccess?.(); // ✅ still update the state
    } else if (msg === "Registration successful") {
      alert("Registration successful!");
      onSuccess?.(); // ✅ update the state
    } else {
      alert(msg || "Unknown response.");
    }

    handleClose();
  } catch (error) {
    console.error(error);
    alert("Registration failed. Try again.");
  }
};

  return (
    <div
      className={`modal fade ${show ? "show d-block" : ""}`}
      onClick={handleBackdropClick}
      tabIndex="-1"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content bg-light text-black rounded-4">
          <div className="modal-header border-0">
            <h5 className="modal-title">Register</h5>
            <button
              type="button"
              className="btn-close"
              onClick={handleClose}
            ></button>
          </div>
          <div className="modal-body bg-light px-4">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Full Name"
                  name="fullName"
                  value={formData.fullName}
                  readOnly
                />
              </div>
              <div className="mb-3">
                <input
                  type="email"
                  className="form-control"
                  placeholder="Email Address"
                  name="email"
                  value={formData.email}
                  readOnly
                />
              </div>
              <div className="mb-3">
                <input
                  type="tel"
                  className="form-control"
                  placeholder="Phone Number"
                  name="phone"
                  value={formData.phone}
                  readOnly
                />
              </div>
              <button type="submit" className="btn btn-warning w-100 font-bold">
                Register
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterModal;
