import { Link } from 'react-router-dom';
import usericon from '../assets/profile-icon.svg';
import searchicon from '../assets/search-icon.svg';

function Navbar({ showSearch = true, showProfile = true }) {
  // Count how many icons are shown
  const visibleIcons = [showSearch, showProfile].filter(Boolean).length;

  // Adjust spacing or justify-content if only one icon is visible
  const iconAlignment =
    visibleIcons === 1 ? 'ms-auto' : ''; // Align single icon to right

    const role = localStorage.getItem("role")

  return (
    <header className="fixed-top d-flex justify-content-between align-items-center p-3 bg-black text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
      <div className="logo text-xl font-bold letter-spacing3 letter-size no-select">
        EVENTLOOP
      </div>

      <div className={`nav-icons d-flex align-items-center gap-3 ${iconAlignment}`}>
        {role==="student" && (
          <Link to="/search">
            <img
              src={searchicon}
              alt="Search"
              width="24"
              height="24"
              style={{ verticalAlign: "middle", cursor: "pointer" }}
            />
          </Link>
        )}

        {showProfile && (
          <Link to={role ==="college_admin"? "/collegeadminprofile":"/userprofile"} >
            <img
              src={usericon}
              alt="Profile"
              width="33"
              height="33"
              style={{ verticalAlign: "middle", cursor: "pointer" }}
            />
          </Link>
        )}
      </div>
    </header>
  );
}

export default Navbar;
