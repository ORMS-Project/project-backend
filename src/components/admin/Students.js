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
  Dropdown
} from 'react-bootstrap';
import api from '../../config/api';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [modalType, setModalType] = useState('add');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [assignData, setAssignData] = useState({ studentId: '', teacherId: '' });
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    fullName: '',
    department: '',
    year: '',
    branch: '',
    rollNumber: ''
  });

  const departments = [
    'Computer Engineering',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electronics Engineering',
    'Information Technology'
  ];

  const years = ['1st Year', '2nd Year', '3rd Year'];
  const branches = [
    'Computer Science',
    'Electrical',
    'Mechanical',
    'Civil',
    'Electronics',
    'Information Technology'
  ];

  useEffect(() => {
    fetchStudents();
    fetchTeachers();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/students');
      setStudents(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch students. Please try again.');
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/admin/teachers');
      setTeachers(response.data.filter(t => t.isActive));
    } catch (err) {
      console.error('Error fetching teachers:', err);
    }
  };

  const handleShowModal = (type, student = null) => {
    setModalType(type);
    setSelectedStudent(student);
    
    if (type === 'edit' && student) {
      setFormData({
        username: student.username,
        email: student.email,
        password: '',
        fullName: student.fullName,
        department: student.department,
        year: student.year,
        branch: student.branch,
        rollNumber: student.rollNumber
      });
    } else {
      setFormData({
        username: '',
        email: '',
        password: '',
        fullName: '',
        department: '',
        year: '',
        branch: '',
        rollNumber: ''
      });
    }
    
    setShowModal(true);
  };

  const handleShowAssignModal = (student) => {
    setSelectedStudent(student);
    setAssignData({
      studentId: student._id,
      teacherId: student.assignedTeacher?._id || ''
    });
    setShowAssignModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowAssignModal(false);
    setSelectedStudent(null);
    setFormData({
      username: '',
      email: '',
      password: '',
      fullName: '',
      department: '',
      year: '',
      branch: '',
      rollNumber: ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAssignChange = (e) => {
    const { name, value } = e.target;
    setAssignData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (modalType === 'add') {
        await api.post('/admin/students', formData);
      } else {
        await api.put(`/admin/teachers/${selectedStudent._id}`, formData);
      }
      
      handleCloseModal();
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed. Please try again.');
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await api.post('/admin/assign-student', assignData);
      handleCloseModal();
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign student.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await api.delete(`/admin/teachers/${id}`);
        fetchStudents();
      } catch (err) {
        setError('Failed to delete student. Please try again.');
      }
    }
  };

  const handleToggleStatus = async (student) => {
    try {
      await api.put(`/admin/teachers/${student._id}`, {
        ...student,
        isActive: !student.isActive
      });
      fetchStudents();
    } catch (err) {
      setError('Failed to update status. Please try again.');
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
            <h2>Manage Students</h2>
            <Button
              variant="primary"
              onClick={() => handleShowModal('add')}
            >
              <i className="fas fa-plus me-2"></i>
              Add New Student
            </Button>
          </div>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      <Card>
        <Card.Header>
          <h5 className="mb-0">Students List</h5>
        </Card.Header>
        <Card.Body>
          {students.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-user-graduate fa-3x text-muted mb-3"></i>
              <h5>No Students Found</h5>
              <p className="text-muted">Add your first student to get started</p>
            </div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Roll No</th>
                  <th>Full Name</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Branch</th>
                  <th>Assigned To</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={student._id}>
                    <td>{index + 1}</td>
                    <td>
                      <Badge bg="primary">
                        {student.rollNumber}
                      </Badge>
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="avatar-circle bg-success text-white me-2">
                          {student.fullName.charAt(0)}
                        </div>
                        {student.fullName}
                      </div>
                    </td>
                    <td>{student.department}</td>
                    <td>{student.year}</td>
                    <td>{student.branch}</td>
                    <td>
                      {student.assignedTeacher ? (
                        <span className="badge bg-info">
                          {student.assignedTeacher.fullName}
                        </span>
                      ) : (
                        <span className="badge bg-warning">Not Assigned</span>
                      )}
                    </td>
                    <td>
                      <Badge bg={student.isActive ? 'success' : 'secondary'}>
                        {student.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td>
                      <Dropdown>
                        <Dropdown.Toggle variant="light" size="sm" id="actions-dropdown">
                          <i className="fas fa-ellipsis-v"></i>
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => handleShowModal('edit', student)}>
                            <i className="fas fa-edit me-2"></i>
                            Edit
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => handleShowAssignModal(student)}>
                            <i className="fas fa-user-plus me-2"></i>
                            Assign Teacher
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => handleToggleStatus(student)}>
                            <i className={`fas fa-${student.isActive ? 'ban' : 'check'} me-2`}></i>
                            {student.isActive ? 'Deactivate' : 'Activate'}
                          </Dropdown.Item>
                          <Dropdown.Divider />
                          <Dropdown.Item 
                            onClick={() => handleDelete(student._id)}
                            className="text-danger"
                          >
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
          )}
        </Card.Body>
      </Card>

      {/* Add/Edit Student Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalType === 'add' ? 'Add New Student' : 'Edit Student'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Full Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Roll Number *</Form.Label>
                  <Form.Control
                    type="text"
                    name="rollNumber"
                    value={formData.rollNumber}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Username *</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                    disabled={modalType === 'edit'}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            {modalType === 'add' && (
              <Form.Group className="mb-3">
                <Form.Label>Password *</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
              </Form.Group>
            )}
            
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Department *</Form.Label>
                  <Form.Select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Year *</Form.Label>
                  <Form.Select
                    name="year"
                    value={formData.year}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Year</option>
                    {years.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Branch *</Form.Label>
                  <Form.Select
                    name="branch"
                    value={formData.branch}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Branch</option>
                    {branches.map(branch => (
                      <option key={branch} value={branch}>{branch}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {modalType === 'add' ? 'Add Student' : 'Update Student'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Assign Teacher Modal */}
      <Modal show={showAssignModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Assign Teacher to Student</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAssignSubmit}>
          <Modal.Body>
            <div className="mb-3">
              <p><strong>Student:</strong> {selectedStudent?.fullName}</p>
              <p><strong>Roll No:</strong> {selectedStudent?.rollNumber}</p>
              <p><strong>Department:</strong> {selectedStudent?.department}</p>
            </div>
            
            <Form.Group className="mb-3">
              <Form.Label>Select Teacher *</Form.Label>
              <Form.Select
                name="teacherId"
                value={assignData.teacherId}
                onChange={handleAssignChange}
                required
              >
                <option value="">Select Teacher</option>
                {teachers.map(teacher => (
                  <option key={teacher._id} value={teacher._id}>
                    {teacher.fullName} ({teacher.department})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Assign Teacher
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Students;