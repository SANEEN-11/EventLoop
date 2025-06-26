import { useEffect, useState } from 'react';
import axios from 'axios';

function ContactModal({ show, handleClose, id }) {
    const [contactInfo, setContactInfo] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (show && id) {
            setLoading(true);
            axios.get(`http://localhost:5000/viewcontact/${id}`)
                .then(response => {
                    setContactInfo(response.data);
                })
                .catch(error => {
                    console.error('Error fetching contact info:', error);
                    setContactInfo(null);
                })
                .finally(() => setLoading(false));
        }
    }, [show, id]);

    const handleBackdropClick = (e) => {
        if (e.target.classList.contains('modal')) {
            handleClose();
        }
    };

    return (
        <div
            className={`modal fade ${show ? 'show d-block' : ''}`}
            id="contactModal"
            tabIndex="-1"
            aria-labelledby="contactModalLabel"
            aria-hidden={!show}
            onClick={handleBackdropClick}
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content rounded-4">
                    <div className="modal-header border-0">
                        <h5 className="modal-title" id="contactModalLabel">Contact Information</h5>
                        <button type="button" className="btn-close" onClick={handleClose} aria-label="Close"></button>
                    </div>
                    <div className="modal-body">
                        <div className="bg-light p-4 rounded text-center">
                            {loading ? (
                                <p>Loading...</p>
                            ) : contactInfo ? (
                                <>
                                    <p className="mb-2">Email Id: <strong>{contactInfo.email}</strong></p>
                                    <p>Phone No: <strong>{contactInfo.phone}</strong></p>
                                </>
                            ) : (
                                <p className="text-danger">Failed to load contact info.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ContactModal;
