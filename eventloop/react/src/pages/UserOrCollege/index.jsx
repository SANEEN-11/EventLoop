import React from "react";
import "./style.css";
import Navbar from "../../component/Navbar";
import student from "../../assets/student.png";
import college from "../../assets/college_image.png";
import { useNavigate } from "react-router-dom";

const UserOrCollege = () => {
  const navigate = useNavigate();

  const handleStudentClick = () => {
    navigate("/usersignup");
  };

  const handleCollegeCLick = () => {
    navigate("/collegeadminsignup");
  };

  return (
    <>
      <Navbar />
      <div className="container-fluid">
        <div className="row"></div>
      </div>

      <div className="container selection-section">
        <h3 className="mb-5">Which type of user are you?</h3>
        <div className="row justify-content-center">
          {/* Student card-x */}
          <div className="col-md-3">
            <div className="card-x mb-4">
              <img src={student} className="card-x-img-top" alt="Student" />
              <div className="card-x-body text-center">
                <button
                  className="btn btn-select w-100"
                  onClick={handleStudentClick}
                >
                  STUDENT
                </button>
              </div>
            </div>
          </div>

          {/* College card-x */}
          <div className="col-md-3">
            <div className="card-x mb-4">
              <img src={college} className="card-x-img-top" alt="College" />
              <div className="card-x-body text-center">
                <button
                  className="btn btn-select w-100"
                  onClick={handleCollegeCLick}
                >
                  COLLEGE
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserOrCollege;
