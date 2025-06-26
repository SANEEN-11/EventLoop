import usericon from '../assets2/profile.svg'
import searchicon from '../assets2/search.svg';
import logout from '../assets2/logout.svg'

function Navbar({ showsearch = true, greeting = "" }) {
    return (
        <header>
        <div className="d-flex justify-content-between align-items-center p-2 bg-dark text-white" style={{ fontFamily: 'Poppins, sans-serif'}}>
            <div className="logo text-xl font-bold letter-spacing3 letter-size" style={{ fontSize: '20px' }}>EVENTLOOP</div>
            <div className="nav-icons d-flex gap-2">
                {showsearch && (
                    <>
                        <div className="search-icon">
                            <img src={searchicon} alt="Search" width="20" height="20" style={{ cursor: 'pointer' }} />
                        </div>
                        < div className="profile-icon">
                            <img src={usericon} alt="Profile" width="33" height="33" style={{ cursor: 'pointer' }} /></div>
                    </>)}

                {greeting && (<div className="d-flex align-items-center gap-2">
                    <p className="fw-light mail m-0">Hello College Name!</p>
                    <img src={usericon} width="24" alt="Profile" style={{ cursor: 'pointer' }} />
                    <img src={logout} width="24" alt="Logout" style={{ cursor: 'pointer' }} onClick={() => { window.location.href = '/login'; }} />
                </div>)}

            </div></div>
        </header >
    );
}

export default Navbar;
