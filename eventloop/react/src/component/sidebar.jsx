import dashboard from '../assets2/dashboard.svg'
import mu from '../assets2/manage user.svg'
import mc from '../assets2/manage college.svg'
import me from '../assets2/manage event.svg'


function Sidebar({ isSuperAdmin = true, isCollegeAdmin = true, setViewMode, viewMode }) {
    return (
        <div className="container-fluid">
            <div className="row">

                {isSuperAdmin && (
                    <>
                        <div className="col-12 col-md-3 col-lg-2 border-end min-vh-100" >
                            <nav className="nav flex-column px-3 pt-5">
                                <div className="d-flex align-items-center gap-2 mb-4">
                                    <img src={dashboard} width="32" alt="Dashboard" />
                                    <a className="nav-link active" href="#">Dashboard</a>
                                </div>
                                <div className="d-flex align-items-center gap-2 mb-4">
                                    <img src={mu} width="40" alt="Manage User" />
                                    <a className="nav-link" href="#">Manage User</a>
                                </div>
                                <div className="d-flex align-items-center gap-2 mb-4">
                                    <img src={mc} width="40" alt="Manage Colleges" />
                                    <a className="nav-link" href="#">Manage Colleges</a>
                                </div>
                                <div className="d-flex align-items-center gap-2 mb-4">
                                    <img src={me} width="40" alt="Manage Events" />
                                    <a className="nav-link" href="#">Manage Events</a>
                                </div></nav></div>
                    </>
                )}

                {isCollegeAdmin && (
                    <>
                        <nav className="nav flex-column px-3 pt-5 border-end min-vh-100" style={{marginTop:'65px'}} >
                            <div className="d-flex align-items-center gap-2 mb-4">
                                <img src={me} width="40" alt="allevents" />
                                <a
                                    className={`nav-link ${viewMode === 'all' ? 'active' : ''}`}
                                    href="#"
                                    onClick={(e) => { e.preventDefault(); setViewMode('all'); }}
                                >
                                    All Events
                                </a>
                            </div>
                            <div className="d-flex align-items-center gap-2 mb-4">
                                <img src={me} width="40" alt="myevents" />
                                <a
                                    className={`nav-link ${viewMode === 'my' ? 'active' : ''}`}
                                    href="#"
                                    onClick={(e) => { e.preventDefault(); setViewMode('my'); }}
                                >
                                    My Events
                                </a>
                            </div>
                        </nav>

                    </>
                )}
            </div></div>
    );
}

export default Sidebar

