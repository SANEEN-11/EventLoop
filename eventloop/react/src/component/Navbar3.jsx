import profile from '../assets/profile-icon.svg';
import logout from '../assets/logout.svg';
import { Link } from "react-router-dom";
import axios from 'axios';

function Navbar3() {
  const handleLogoutClick = async (event) => {
    event.preventDefault(); // Prevent default link behavior

    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (!confirmLogout) return;

    try {
      // Call logout API
      const response = await axios.post('http://localhost:5000/logout');
      console.log(response.data.message);

      // Clear storage
      localStorage.clear();

      // Redirect to login page
      window.location.href = "http://localhost:5173/login";
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <header
      className="fixed-top d-flex justify-content-between align-items-center p-3 bg-black text-white"
      style={{ fontFamily: 'Poppins, sans-serif' }}
    >
      <div className="logo text-xl font-bold letter-spacing3 letter-size">
        EVENTLOOP
      </div>
      <div className="d-flex align-items-center gap-2">
        <p className="fw-light mail m-0">superadmin@gmail.com</p>
        <img src={profile} width="33" alt="Profile" />
        <Link to="/" onClick={handleLogoutClick}>
          <img
            src={logout}
            width="33"
            alt="Logout"
            style={{ verticalAlign: "middle", cursor: "pointer" }}
          />
        </Link>
      </div>
    </header>
  );
}

export default Navbar3;
