import { useState } from 'react';

import posterImage from '../../assets/carousel1.jpeg';
import Navbar from '../../component/Navbar';
import RegisterModal from '../../component/RegisterModal';
import ContactModal from '../../component/ContactModal';

function CollegeAdminEventView() {
    const [users, setUsers] = useState([
  {
    fullName: "Tomin Michael",
    email: "tomin@example.com",
    phone: "9876543210"
  },
  {
    fullName: "Diya N",
    email: "diya@example.com",
    phone: "9123456780"
  },
  {
    fullName: "Ravi Kumar",
    email: "ravi.kumar@example.com",
    phone: "9988776655"
  }
]);

    const [count, setCount] = useState(0);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
    const [isRegistered, setIsRegistered] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState([]);

    const loremIpsum = `Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.`;

    const handleShowRegisterModal = () => setShowRegisterModal(true);
    const handleCloseRegisterModal = () => setShowRegisterModal(false);

    const handleShowContactModal = () => setShowContactModal(true);
    const handleCloseContactModal = () => setShowContactModal(false);

    const handleRegisterSubmit = (formData) => {
        setUsers((prev) => [...prev, formData]);
        setIsRegistered(true);
    };

    const handleSelectUser = (index) => {
        setSelectedUsers((prev) =>
            prev.includes(index)
                ? prev.filter((i) => i !== index)
                : [...prev, index]
        );
    };

    const handleDeleteSelected = () => {
        setUsers((prev) => prev.filter((_, index) => !selectedUsers.includes(index)));
        setSelectedUsers([]);
    };
    const eventTag = "Music"

    return (
        <>
            <div style={{ maxHeight: '100vh', overflowY: 'auto' }}>
                <div id="main-content">
                    <Navbar />
                    <div className="container my-4">
                        <button className="btn btn-link text-dark d-flex align-items-center mb-3">
                            <span className="me-2">←</span> Back
                        </button>

                        <div className="row g-4">
                            <div className="col-md-4 mt-4">
                                <div className="card-style shadow-sm p-4 rounded-lg bg-white">
                                    <div className="poster mb-3 w-full aspect-[3/4] overflow-hidden rounded-lg">
                                        <img src={posterImage} alt="Music Show Poster" className="w-full h-full object-contain" />
                                    </div>
                                    <p className="event-tag">{eventTag}</p>
                                    <h5 className="fw-bold">MUSIC SHOW</h5>
                                    <p className="text-muted mb-1">Date: 12/06/24</p>
                                    <p className="text-muted mb-1">Time: 7 TO 9PM</p>
                                    <div className="d-flex justify-content-between align-items-center mt-2">
                                        <p className="text-secondary small mb-0">CET, TVPM</p>
                                        <p className="fw-bold mb-0 text-lg">FREE</p>

                                    </div>
                                </div>
                            </div>

                            <div className="col-md-6 offset-1">
                                <h2 className="mb-4 text-2xl font-bold">Event Details</h2>
                                <div className="overflow-auto" style={{ maxHeight: '550px' }}>
                                    {[...Array(4)].map((_, index) => (
                                        <p key={index} className="mb-4">{loremIpsum}</p>
                                    ))}
                                </div>
                                <div className="d-flex gap-3 mt-4">
                                    {!isRegistered && (
                                        <button
                                            className="btn btn-warning"
                                            onClick={handleShowRegisterModal}
                                        >
                                            Register Now
                                        </button>
                                    )}
                                    <button
                                        className="btn btn-outline-dark"
                                        onClick={handleShowContactModal}
                                    >
                                        Contact Us
                                    </button>
                                    <button
                                        className="btn btn-outline-primary"
                                        onClick={() => alert("Edit clicked!")}
                                    >
                                        Edit
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="mt-5">
                            <h2 className="mb-4 text-2xl font-bold">Registered Users</h2>
                            <div className="overflow-auto" style={{ maxHeight: '300px' }}>
                                <table className="table table-bordered">
                                    <thead>
                                        <tr>
                                            <th style={{ width: '50px' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedUsers.length === users.length && users.length > 0}
                                                    onChange={() =>
                                                        setSelectedUsers(
                                                            selectedUsers.length === users.length
                                                                ? []
                                                                : users.map((_, index) => index)
                                                        )
                                                    }
                                                />
                                            </th>
                                            <th>Name</th>
                                            <th>E-mail</th>
                                            <th>Phone Number</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="text-center">
                                                    No users registered yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            users.map((user, index) => (
                                                <tr key={index}>
                                                    <td>
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedUsers.includes(index)}
                                                            onChange={() => handleSelectUser(index)}
                                                        />
                                                    </td>
                                                    <td>{user.fullName}</td>
                                                    <td>{user.email}</td>
                                                    <td>{user.phone || 'N/A'}</td>
                                                    <td>
                                                        <button
                                                            className="btn btn-link text-danger"
                                                            onClick={() =>
                                                                setUsers((prev) => prev.filter((_, i) => i !== index))
                                                            }
                                                            aria-label="Delete user"
                                                        >
                                                            <i className="bi bi-trash"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            <button
                                className="btn btn-link trash-icon mt-3"
                                onClick={handleDeleteSelected}
                                disabled={selectedUsers.length === 0}
                                aria-label="Delete selected users"
                            >
                                <i className="bi bi-trash fs-5"></i> Delete Selected
                            </button>
                        </div>
                    </div>
                </div>

                <RegisterModal
                    show={showRegisterModal}
                    handleClose={handleCloseRegisterModal}
                    onSubmit={handleRegisterSubmit}
                />
                <ContactModal show={showContactModal} handleClose={handleCloseContactModal} />
            </div>
        </>
    );
}

export default CollegeAdminEventView;