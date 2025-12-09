import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Modal,
  Form,
  Alert,
  Spinner,
  Badge,
  Dropdown,
  InputGroup,
  FormControl
} from 'react-bootstrap';
import api from '../../config/api';

const TeacherAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [formData, setFormData] = useState({
    studentId: '',
    date: new Date().toISOString().split('T')[0],
    status: 'present',
    subject: '',
    semester: '',
    remarks: ''
  });
  const [filters, setFilters] = useState({
    studentId: '',
    startDate: '',
    endDate: '',
    subject: '',
    semester: ''
  });

  const statusOptions = ['present', 'absent', 'leave'];
  const subjects = [
    'Data Structures',
    'Database Systems',
    'Operating Systems',
    'Computer Networks',
    'Software Engineering',
    'Web Development',
    'Mathematics',
    'Physics'
  ];
  const semesters = ['1', '2', '3', '4', '5', '6'];

  useEffect(() => {
    fetchStudents();
    fetchAttendance();
  }, [filters]);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/teacher/students');
      setStudents(response.data);
    } catch (err) {
      console.error('Error fetching students:', err);
    }
  };

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.studentId) params.append('studentId', filters.studentId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.subject) params.append('subject', filters.subject);
      if (filters.semester) params.append('semester', filters.semester);
      
      const response = await api.get(`/teacher/attendance?${params.toString()}`);
      setAttendance(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch attendance. Please try again.');
      console.error('Error fetching attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleShowMarkModal = () => {
    setFormData({
      studentId: '',
      date: new Date().toISOString().split('T')[0],
      status: 'present',
      subject: '',
      semester: '',
      remarks: ''
    });
    setShowMarkModal(true);
  };

  const handleCloseMarkModal = () => {
    setShowMarkModal(false);
  };

  const handleShowFilterModal = () => {
    setShowFilterModal(true);
  };

  const handleCloseFilterModal = () => {
    setShowFilterModal(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await api.post('/teacher/attendance', formData);
      handleCloseMarkModal();
      fetchAttendance();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark attendance.');
    }
  };

  const handleClearFilters = () => {
    setFilters({
      studentId: '',
      startDate: '',
      endDate: '',
      subject: '',
      semester: ''
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'present':
        return <Badge bg="success">Present</Badge>;
      case 'absent':
        return <Badge bg="danger">Absent</Badge>;
      case 'leave':
        return <Badge bg="warning">Leave</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2>Attendance Management</h2>
              <p className="text-muted">Mark and view student attendance</p>
            </div>
            <div className="d-flex gap-2">
              <Button variant="outline-primary" onClick={handleShowFilterModal}>
                <i className="fas fa-filter me-2"></i>
                Filters
              </Button>
              <Button variant="primary" onClick={handleShowMarkModal}>
                <i className="fas fa-plus me-2"></i>
                Mark Attendance
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-uppercase text-muted mb-2">Total Records</h6>
              <h2 className="mb-0">{attendance.length}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-uppercase text-muted mb-2">Present</h6>
              <h2 className="mb-0 text-success">
                {attendance.filter(a => a.status === 'present').length}
              </h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-uppercase text-muted mb-2">Absent</h6>
              <h2 className="mb-0 text-danger">
                {attendance.filter(a => a.status === 'absent').length}
              </h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-uppercase text-muted mb-2">On Leave</h6>
              <h2 className="mb-0 text-warning">
                {attendance.filter(a => a.status === 'leave').length}
              </h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Attendance Table */}
      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Attendance Records ({attendance.length})</h5>
            <Button variant="outline-primary" size="sm" onClick={fetchAttendance}>
              <i className="fas fa-sync-alt me-1"></i> Refresh
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          {attendance.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-calendar-alt fa-3x text-muted mb-3"></i>
              <h5>No Attendance Records</h5>
              <p className="text-muted">Mark attendance for your students</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Student</th>
                    <th>Roll No</th>
                    <th>Subject</th>
                    <th>Semester</th>
                    <th>Status</th>
                    <th>Remarks</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((record, index) => (
                    <tr key={record._id}>
                      <td>{index + 1}</td>
                      <td>
                        {new Date(record.date).toLocaleDateString()}
                        <br />
                        <small className="text-muted">
                          {new Date(record.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </small>
                      </td>
                      <td>{record.student?.fullName}</td>
                      <td>
                        <Badge bg="primary">
                          {record.student?.rollNumber}
                        </Badge>
                      </td>
                      <td>{record.subject}</td>
                      <td>Semester {record.semester}</td>
                      <td>{getStatusBadge(record.status)}</td>
                      <td>{record.remarks || '-'}</td>
                      <td>
                        <Dropdown>
                          <Dropdown.Toggle variant="light" size="sm" id="actions-dropdown">
                            <i className="fas fa-ellipsis-v"></i>
                          </Dropdown.Toggle>
                          <Dropdown.Menu>
                            <Dropdown.Item onClick={() => {/* Edit functionality */}}>
                              <i className="fas fa-edit me-2"></i>
                              Edit
                            </Dropdown.Item>
                            <Dropdown.Item className="text-danger">
                              <i className="fas fa-trash me-2"></i>
                              Delete
                            </Dropdown.Item>
                          </Dropdown.Menu>
                        </Dropdown>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Mark Attendance Modal */}
      <Modal show={showMarkModal} onHide={handleCloseMarkModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Mark Attendance</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Student *</Form.Label>
                  <Form.Select
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Student</option>
                    {students.map(student => (
                      <option key={student._id} value={student._id}>
                        {student.rollNumber} - {student.fullName} ({student.year})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Date *</Form.Label>
                  <Form.Control
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Subject *</Form.Label>
                  <Form.Select
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Subject</option>
                    {subjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Semester *</Form.Label>
                  <Form.Select
                    name="semester"
                    value={formData.semester}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Semester</option>
                    {semesters.map(sem => (
                      <option key={sem} value={sem}>Semester {sem}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status *</Form.Label>
                  <Form.Select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    {statusOptions.map(status => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Remarks</Form.Label>
                  <Form.Control
                    type="text"
                    name="remarks"
                    value={formData.remarks}
                    onChange={handleInputChange}
                    placeholder="Optional remarks"
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseMarkModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Mark Attendance
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Filter Modal */}
      <Modal show={showFilterModal} onHide={handleCloseFilterModal}>
        <Modal.Header closeButton>
          <Modal.Title>Filter Attendance</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Student</Form.Label>
              <Form.Select
                name="studentId"
                value={filters.studentId}
                onChange={handleFilterChange}
              >
                <option value="">All Students</option>
                {students.map(student => (
                  <option key={student._id} value={student._id}>
                    {student.rollNumber} - {student.fullName}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Subject</Form.Label>
              <Form.Control
                type="text"
                name="subject"
                value={filters.subject}
                onChange={handleFilterChange}
                placeholder="Enter subject name"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Semester</Form.Label>
              <Form.Select
                name="semester"
                value={filters.semester}
                onChange={handleFilterChange}
              >
                <option value="">All Semesters</option>
                {semesters.map(sem => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Start Date</Form.Label>
              <Form.Control
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>End Date</Form.Label>
              <Form.Control
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClearFilters}>
            Clear Filters
          </Button>
          <Button variant="primary" onClick={handleCloseFilterModal}>
            Apply Filters
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default TeacherAttendance;