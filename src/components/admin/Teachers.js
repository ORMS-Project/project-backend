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

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' or 'edit'
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    fullName: '',
    department: '',
    isActive: true
  });

  const departments = [
    'Computer Engineering',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electronics Engineering',
    'Information Technology'
  ];

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/teachers');
      setTeachers(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch teachers. Please try again.');
      console.error('Error fetching teachers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleShowModal = (type, teacher = null) => {
    setModalType(type);
    setSelectedTeacher(teacher);
    
    if (type === 'edit' && teacher) {
      setFormData({
        username: teacher.username,
        email: teacher.email,
        password: '', // Don't prefill password
        fullName: teacher.fullName,
        department: teacher.department,
        isActive: teacher.isActive
      });
    } else {
      setFormData({
        username: '',
        email: '',
        password: '',
        fullName: '',
        department: '',
        isActive: true
      });
    }
    
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedTeacher(null);
    setFormData({
      username: '',
      email: '',
      password: '',
      fullName: '',
      department: '',
      isActive: true
    });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (modalType === 'add') {
        await api.post('/admin/teachers', formData);
      } else {
        await api.put(`/admin/teachers/${selectedTeacher._id}`, formData);
      }
      
      handleCloseModal();
      fetchTeachers();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this teacher?')) {
      try {
        await api.delete(`/admin/teachers/${id}`);
        fetchTeachers();
      } catch (err) {
        setError('Failed to delete teacher. Please try again.');
      }
    }
  };

  const handleToggleStatus = async (teacher) => {
    try {
      await api.put(`/admin/teachers/${teacher._id}`, {
        ...teacher,
        isActive: !teacher.isActive
      });
      fetchTeachers();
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
            <h2>Manage Teachers</h2>
            <Button
              variant="primary"
              onClick={() => handleShowModal('add')}
            >
              <i className="fas fa-plus me-2"></i>
              Add New Teacher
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
          <h5 className="mb-0">Teachers List</h5>
        </Card.Header>
        <Card.Body>
          {teachers.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-chalkboard-teacher fa-3x text-muted mb-3"></i>
              <h5>No Teachers Found</h5>
              <p className="text-muted">Add your first teacher to get started</p>
            </div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Full Name</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Assigned Students</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((teacher, index) => (
                  <tr key={teacher._id}>
                    <td>{index + 1}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="avatar-circle bg-primary text-white me-2">
                          {teacher.fullName.charAt(0)}
                        </div>
                        {teacher.fullName}
                      </div>
                    </td>
                    <td>{teacher.username}</td>
                    <td>{teacher.email}</td>
                    <td>{teacher.department}</td>
                    <td>
                      <Badge bg="info">
                        {teacher.assignedStudents?.length || 0} students
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={teacher.isActive ? 'success' : 'secondary'}>
                        {teacher.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td>
                      <Dropdown>
                        <Dropdown.Toggle variant="light" size="sm" id="actions-dropdown">
                          <i className="fas fa-ellipsis-v"></i>
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => handleShowModal('edit', teacher)}>
                            <i className="fas fa-edit me-2"></i>
                            Edit
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => handleToggleStatus(teacher)}>
                            <i className={`fas fa-${teacher.isActive ? 'ban' : 'check'} me-2`}></i>
                            {teacher.isActive ? 'Deactivate' : 'Activate'}
                          </Dropdown.Item>
                          <Dropdown.Divider />
                          <Dropdown.Item 
                            onClick={() => handleDelete(teacher._id)}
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

      {/* Add/Edit Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalType === 'add' ? 'Add New Teacher' : 'Edit Teacher'}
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
                  required={modalType === 'add'}
                />
              </Form.Group>
            )}
            
            {modalType === 'edit' && (
              <Form.Group className="mb-3">
                <Form.Label>Password (Leave blank to keep current)</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter new password"
                />
              </Form.Group>
            )}
            
            {modalType === 'edit' && (
              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  name="isActive"
                  label="Active"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                />
              </Form.Group>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {modalType === 'add' ? 'Add Teacher' : 'Update Teacher'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Teachers;