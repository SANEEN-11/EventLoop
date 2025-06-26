import { useState, useEffect } from "react";
import "./style.css";
import profile from "../../assets2/profile.svg";
import logout from "../../assets2/logout.svg";
import dashboard from "../../assets2/dashboard.svg";
import mu from "../../assets2/manage user.svg";
import mc from "../../assets2/manage college.svg";
import me from "../../assets2/manage event.svg";
import totalevents from "../../assets2/total events.svg";
import totalends from "../../assets2/total ends.svg";
import ongoing from "../../assets2/ongoing.svg";
import cancelled from "../../assets2/cancelled.svg";
import PieChartCard from "../../component/pie";
import BarGraph from "../../component/bar1";
import BarGraphChart from "../../component/bar2";
import { Link } from "react-router-dom";
import Navbar from "../../component/Navbar";
 
import axios from "axios";
 
function Superadmin() {
  const [count, setCount] = useState(0);
  const [stats, setStats] = useState({
    total_events: 0,
    total_ended: 0,
    total_ongoing: 0,
    total_cancelled: 0,
  });
 
  useEffect(() => {
    axios
      .get("http://localhost:5000/superadmindashboard/1000")
      .then((res) => {
        setStats(res.data);
      })
      .catch((err) => {
        console.error("Error fetching event stats:", err);
      });
  }, []);
 
  return (
    <>
      <Navbar />
      <Navbar showProfile={false} />
      <div className="container-fluid" style={{marginTop: '65px'}}>
        <div className="row">
          <div className="col-12 col-md-3 col-lg-2 border-end min-vh-100">
            <nav className="nav flex-column px-3 pt-5">
              <div className="d-flex align-items-center gap-2 mb-4">
                <img src={dashboard} width="32" alt="Dashboard" />
                <Link className="nav-link active" to="/superadmin">
                  Dashboard
                </Link>
              </div>
              <div className="d-flex align-items-center gap-2 mb-4">
                <img src={mu} width="40" alt="Manage User" />
                <Link className="nav-link" to="/manageuser">
                  Manage User
                </Link>
              </div>
              <div className="d-flex align-items-center gap-2 mb-4">
                <img src={mc} width="40" alt="Manage Colleges" />
                <Link className="nav-link" to="/managecollege">
                  Manage Colleges
                </Link>
              </div>
              <div className="d-flex align-items-center gap-2 mb-4">
                <img src={me} width="40" alt="Manage Events" />
                <Link className="nav-link" to="/manageevent">
                  Manage Events
                </Link>
              </div>
            </nav>
          </div>
 
          <div className="col-12 col-md-9 col-lg-10 px-4 pt-4 main-content">
            <div className="row g-4">
 
              <div className="col-md-3">
                <div
                  className="card shadow-sm p-3 d-flex flex-row justify-content-between align-items-center"
                  style={{ borderRadius: "20px", height: "100px" }}
                >
                  <div>
                    <h4 className="mb-0 fw-bold">{stats.total_events}</h4>
                    <small className="text-muted">Total Events</small>
                  </div>
 
 
                  <img
                    src={totalevents}
                    alt="Total Events"
                    style={{
                      width: "50px",
                      height: "50px",
                      objectFit: "contain",
                    }}
                  />
                </div>
              </div>
 
 
 
              <div className="col-md-3">
                <div
                  className="card shadow-sm p-3 d-flex flex-row justify-content-between align-items-center"
                  style={{ borderRadius: "20px", height: "100px" }}
                >
                  <div>
                    <h4 className="mb-0 fw-bold">{stats.total_ended}</h4>
                    <small className="text-muted">Total Ended</small>
                  </div>
 
 
                  <img
                    src={totalends}
                    alt="Total Ends"
                    style={{
                      width: "50px",
                      height: "50px",
                      objectFit: "contain",
                    }}
                  />
                </div>
              </div>
 
 
              <div className="col-md-3">
                <div
                  className="card shadow-sm p-3 d-flex flex-row justify-content-between align-items-center"
                  style={{ borderRadius: "20px", height: "100px" }}
                >
                  <div>
                    <h4 className="mb-0 fw-bold">{stats.total_ongoing}</h4>
                    <small className="text-muted">Total Ongoing</small>
                  </div>
 
 
                  <img
                    src={ongoing}
                    alt="Total Ongoing"
                    style={{
                      width: "50px",
                      height: "50px",
                      objectFit: "contain",
                    }}
                  />
                </div>
              </div>
 
 
              <div className="col-md-3">
                <div
                  className="card shadow-sm p-3 d-flex flex-row justify-content-between align-items-center"
                  style={{ borderRadius: "20px", height: "100px" }}
                >
                  <div>
                    <h4 className="mb-0 fw-bold">{stats.total_cancelled}</h4>
                    <small className="text-muted">Total Cancelled</small>
                  </div>
 
 
                  <img
                    src={cancelled}
                    alt="Total Cancelled"
                    style={{
                      width: "50px",
                      height: "50px",
                      objectFit: "contain",
                    }}
                  />
                </div>
              </div>
 
 
 
 
            </div>
            <div className="dashboard-content">
              <div className="row g-4 mt-2">
                <div className="col-md-6">
                  <div
                    className="card shadow-sm p-4"
                    style={{ borderRadius: "20px", minHeight: "460px" }}
                  >
                    <h5>Summary</h5>
                    <PieChartCard />
                    <div className="d-flex justify-content-center gap-4">
                      <div className="d-flex align-items-center gap-2">
                        <div
                          style={{
                            width: "16px",
                            height: "16px",
                            backgroundColor: "#96DDA5",
                            borderRadius: "4px",
                          }}
                        ></div>
                        <span>Conducted Events</span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <div
                          style={{
                            width: "16px",
                            height: "16px",
                            backgroundColor: "#1F78B4",
                            borderRadius: "4px",
                          }}
                        ></div>
                        <span>Cancelled Events</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div
                    className="card shadow-sm p-4"
                    style={{ borderRadius: "20px", minHeight: "360px" }}
                  >
                    <h5>User year of study & gender</h5>
                    <div style={{ height: "380px" }}>
                      <BarGraph />
                    </div>
                  </div>
                </div>
              </div>
 
              <div className="row mt-4">
                <div className="col-12">
                  <div
                    className="card shadow-sm p-4"
                    style={{ borderRadius: "20px" }}
                  >
                    <BarGraphChart />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
 
export default Superadmin;
 
 