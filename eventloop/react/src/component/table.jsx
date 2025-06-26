import React, { useState } from 'react';
import { Form, Table, Nav } from 'react-bootstrap';

import { BiSearch } from 'react-icons/bi';

const TableChart = ({ viewMode }) => {
    const initialEvents = [
        {
            name: 'Tech Talk',
            startDate: '2025-06-15',
            endDate: '2025-06-17',
            slots: 50,
            createdAt: '2025-06-01',
            createdBy: 'Admin',
            type: 'Seminar',
            status: 'Upcoming',
        },
        {
            name: 'Art Workshop',
            startDate: '2025-05-01',
            endDate: '2025-05-03',
            slots: 30,
            createdAt: '2025-04-20',
            createdBy: 'Keerthi',
            type: 'Workshop',
            status: 'Elapsed',
        },
        {
            name: 'CodeFest 2025',
            startDate: '2025-07-10',
            endDate: '2025-07-12',
            slots: 100,
            createdAt: '2025-06-15',
            createdBy: 'John',
            type: 'Hackathon',
            status: 'Upcoming',
        },
        {
            name: 'Design Sprint',
            startDate: '2025-03-05',
            endDate: '2025-03-06',
            slots: 25,
            createdAt: '2025-02-20',
            createdBy: 'Priya',
            type: 'Workshop',
            status: 'Elapsed',
        },
        {
            name: 'Alumni Meet',
            startDate: '2025-08-20',
            endDate: '2025-08-20',
            slots: 200,
            createdAt: '2025-07-30',
            createdBy: 'Admin',
            type: 'Gathering',
            status: 'Upcoming',
        },
        {
            name: 'Data Science Bootcamp',
            startDate: '2025-04-01',
            endDate: '2025-04-05',
            slots: 40,
            createdAt: '2025-03-10',
            createdBy: 'Sonal',
            type: 'Bootcamp',
            status: 'Elapsed',
        },
        {
            name: 'Entrepreneurship Summit',
            startDate: '2025-09-10',
            endDate: '2025-09-12',
            slots: 120,
            createdAt: '2025-08-01',
            createdBy: 'Rahul',
            type: 'Seminar',
            status: 'Upcoming',
        },
        {
            name: 'Photography Contest',
            startDate: '2025-01-15',
            endDate: '2025-01-15',
            slots: 60,
            createdAt: '2024-12-20',
            createdBy: 'Arun',
            type: 'Competition',
            status: 'Elapsed',
        },
    ];

    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('Upcoming');
    const isMyEvents = viewMode === 'my';

    const handleSearch = (e) => {
        setSearchTerm(e.target.value.toLowerCase());
    };

    const filteredEvents = initialEvents.filter((event) => {
        const matchesSearch = (
            event.name.toLowerCase().includes(searchTerm) ||
            event.type.toLowerCase().includes(searchTerm) ||
            event.createdBy.toLowerCase().includes(searchTerm)
        );
        const matchesTab = event.status === activeTab;
        const matchesCreator = !isMyEvents || event.createdBy.toLowerCase() === 'admin';

        return matchesSearch && matchesTab && matchesCreator;
    });

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2 mt-4">
                <Nav variant="tabs" activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                    <Nav.Item>
                        <Nav.Link eventKey="Upcoming">Upcoming Events</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link eventKey="Elapsed">Elapsed Events</Nav.Link>
                    </Nav.Item>
                </Nav>

                <div className="custom-search-container mt-3 d-flex align-items-center gap-2">
                    <Form.Control
                        type="text"
                        placeholder="Search"
                        className="custom-search-input"
                        value={searchTerm}
                        onChange={handleSearch}
                    />
                    <BiSearch className="search-icon" />
                </div>
            </div>

            <div className="table-responsive">
                <Table hover bordered size="sm" className="mt-3">
                    <thead className="table-light">
                        <tr>
                            <th>Event Name</th>
                            <th>Start Date</th>
                            <th>End Date</th>
                            <th>Slots</th>
                            <th>Created At</th>
                            <th>Created By</th>
                            <th>Type</th>
                            <th>Status</th>
                            {isMyEvents && <th>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredEvents.length > 0 ? (
                            filteredEvents.map((event, index) => (
                                <tr key={index}>
                                    <td>{event.name}</td>
                                    <td>{event.startDate}</td>
                                    <td>{event.endDate}</td>
                                    <td>{event.slots}</td>
                                    <td>{event.createdAt}</td>
                                    <td>{event.createdBy}</td>
                                    <td>{event.type}</td>
                                    <td>{event.status}</td>
                                    {isMyEvents && (
                                        <td className="text-center">
                                            <i className="bi bi-pencil-square text-primary me-2" role="button" title="Edit"></i>
                                            <i className="bi bi-trash text-danger" role="button" title="Delete"></i>
                                        </td>
                                    )}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={isMyEvents ? 9 : 8} className="text-center text-muted">
                                    No events found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </Table>
            </div>
        </>
    );
};

export default TableChart;
