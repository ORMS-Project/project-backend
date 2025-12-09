import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Spinner,
  Badge,
  Modal
} from 'react-bootstrap';
import api from '../../config/api';

const StudentProfiles = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({
    email: '',
    fullName: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/student/profile');
      setProfile(response.data);
      setEditData({
        email: response.data.email,
        fullName: response.data.fullName
      });
      setError('');
    } catch (err) {
      setError('Failed to fetch profile. Please try again.');
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleShowEditModal = () => {
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await api.put('/student/profile', editData);
      setSuccess('Profile updated successfully!');
      fetchProfile();
      handleCloseEditModal();
    } catch (err) {
      setError('Failed to update profile. Please try again.');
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
            <h2>My Profile</h2>
            <Button variant="primary" onClick={handleShowEditModal}>
              <i className="fas fa-edit me-2"></i>
              Edit Profile
            </Button>
          </div>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      {success && (
        <Alert variant="success" onClose={() => setSuccess('')} dismissible>
          {success}
        </Alert>
      )}

      {/* Profile Information */}
      <Row>
        <Col md={4}>
          <Card className="mb-4">
            <Card.Body className="text-center">
              <div className="avatar-circle-lg bg-primary text-white mx-auto mb-3">
                {profile?.fullName?.charAt(0)}
              </div>
              <h4>{profile?.fullName}</h4>
              <p className="text-muted mb-2">
                <Badge bg="primary">{profile?.rollNumber}</Badge>
              </p>
              <p className="text-muted mb-0">{profile?.role?.toUpperCase()}</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Personal Information</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label text-muted mb-1">Full Name</label>
                    <p className="mb-0">{profile?.fullName}</p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label text-muted mb-1">Username</label>
                    <p className="mb-0">{profile?.username}</p>
                  </div>
                </Col>
              </Row>
              
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label text-muted mb-1">Email Address</label>
                    <p className="mb-0">{profile?.email}</p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label text-muted mb-1">Account Status</label>
                    <p className="mb-0">
                      <Badge bg={profile?.isActive ? 'success' : 'secondary'}>
                        {profile?.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </p>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Academic Information</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label text-muted mb-1">Department</label>
                    <p className="mb-0">{profile?.department}</p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label text-muted mb-1">Year</label>
                    <p className="mb-0">
                      <Badge bg="info">{profile?.year}</Badge>
                    </p>
                  </div>
                </Col>
              </Row>
              
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label text-muted mb-1">Branch</label>
                    <p className="mb-0">{profile?.branch}</p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label text-muted mb-1">Class Teacher</label>
                    <p className="mb-0">
                      {profile?.assignedTeacher ? (
                        <Badge bg="success">{profile.assignedTeacher.fullName}</Badge>
                      ) : (
                        <Badge bg="warning">Not Assigned</Badge>
                      )}
                    </p>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h5 className="mb-0">Account Information</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label text-muted mb-1">Member Since</label>
                    <p className="mb-0">
                      {new Date(profile?.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label text-muted mb-1">Last Updated</label>
                    <p className="mb-0">
                      {new Date(profile?.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Edit Profile Modal */}
      <Modal show={showEditModal} onHide={handleCloseEditModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Profile</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                type="text"
                name="fullName"
                value={editData.fullName}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email Address</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={editData.email}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <div className="alert alert-info">
              <small>
                <i className="fas fa-info-circle me-2"></i>
                Note: You can only update your name and email. Other information can only be updated by administrator.
              </small>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseEditModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Changes
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Custom CSS */}
      <style>{`
        .avatar-circle-lg {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          font-weight: bold;
        }
      `}</style>
    </Container>
  );
};

export default StudentProfiles;