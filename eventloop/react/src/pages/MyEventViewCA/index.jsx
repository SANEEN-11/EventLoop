import { useState, useEffect } from 'react';
import '../../index.css';
import Navbar from '../../component/Navbar';
import { useParams } from 'react-router-dom';
import poster from '../../assets/carousel1.jpeg';
import axios from 'axios';
import EditEventModal from '../../component/EditEventModal';

function MyEventViewCA() {
    const { id: event_id } = useParams();
    const user_id = localStorage.getItem('user_id');

    const [eventData, setEventData] = useState(null);
    const [users, setUsers] = useState([]);
    const [showEditEventModal, setEditEventModal] = useState(false);

    // Fetch event data
    useEffect(() => {
        axios.get(`http://127.0.0.1:5000/listeventdetails/${event_id}`)
            .then((response) => {
                setEventData(response.data);
            })
            .catch((error) => {
                console.error("Error fetching event data:", error);
            });
    }, [event_id]);

    // Fetch active registered users
    useEffect(() => {
        if (user_id && event_id) {
            axios.get(`http://127.0.0.1:5000/registeredparticipants/${user_id}/${event_id}`)
                .then((response) => {
                    setUsers(response.data.active || []);
                })
                .catch((error) => {
                    console.error("Error fetching registered users:", error);
                });
        }
    }, [user_id, event_id]);

    const handleshowEditEventModal = () => setEditEventModal(true);
    const handlecloseEditEventModal = () => setEditEventModal(false);

    return (
        <div style={{ maxHeight: '100vh', overflowY: 'auto' }}>
            <div id="main-content">
                <Navbar />
                <div className="container my-4">
                    <button className="btn btn-link text-dark d-flex align-items-center mb-3">
                        <span className="me-2">←</span> Back
                    </button>

                    {eventData ? (
                        <div className="row g-4">
                            <div className="col-md-4 mt-4">
                                <div className="card-style shadow-sm p-4 rounded-lg bg-white">
                                    <div className="poster mb-3 w-full aspect-[3/4] overflow-hidden rounded-lg">
                                        <img
                                            src={poster}
                                            alt={eventData.title}
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                    <p className="event-tag">{eventData.event_tag}</p>
                                    <h5 className="fw-bold">{eventData.title}</h5>
                                    <p className="text-muted mb-1">Date: {eventData.date}</p>
                                    <p className="text-muted mb-1">Time: {eventData.time}</p>
                                    <div className="d-flex justify-content-between align-items-center mt-2">
                                        <p className="text-secondary small mb-0">{eventData.location}</p>
                                        <p className="fw-bold mb-0 text-lg">Slots: {eventData.slots}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="col-md-6 offset-1">
                                <h2 className="mb-4 text-2xl font-bold">Event Details</h2>
                                <div className="overflow-auto" style={{ maxHeight: '550px' }}>
                                    <p className="mb-4">{eventData.description}</p>
                                </div>
                                <div className="d-flex gap-3 mt-4">
                                    <button
                                        className="btn btn-outline-primary"
                                        onClick={handleshowEditEventModal}
                                    >
                                        Edit
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p>Loading event details...</p>
                    )}

                    <div className="mt-5">
                        <h2 className="mb-4 text-2xl font-bold">Registered Users</h2>
                        <div className="overflow-auto" style={{ maxHeight: '300px' }}>
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>E-mail</th>
                                        <th>Phone Number</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.length === 0 ? (
                                        <tr>
                                            <td colSpan="3" className="text-center">
                                                No users registered yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.map((user, index) => (
                                            <tr key={index}>
                                                <td>{user.name}</td>
                                                <td>{user.email}</td>
                                                <td>{user.phone || 'N/A'}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <EditEventModal
                    show={showEditEventModal}
                    handleClose={handlecloseEditEventModal}
                    data={eventData}
                    event_id={event_id}
                />
            </div>
        </div>
    );
}

export default MyEventViewCA;
