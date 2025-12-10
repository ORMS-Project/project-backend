import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Badge,
  Spinner,
  Alert
} from 'react-bootstrap';
import api from '../../config/api';

const StudentProfiles = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await api.get('/teacher/students');
      setStudents(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch students. Please try again.');
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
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
          <h2>Student Profiles</h2>
          <p className="text-muted">View detailed profiles of your students</p>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      {/* Students List */}
      <Row>
        {students.length === 0 ? (
          <Col className="text-center py-5">
            <i className="fas fa-user-graduate fa-3x text-muted mb-3"></i>
            <h5>No Students Assigned</h5>
            <p className="text-muted">You don't have any students assigned to you yet</p>
          </Col>
        ) : (
          students.map(student => (
            <Col key={student._id} md={4} className="mb-4">
              <Card className="h-100 text-center">
                <Card.Body>
                  <div className="avatar-circle-lg bg-primary text-white mx-auto mb-3">
                    {student.fullName.charAt(0)}
                  </div>
                  <h5>{student.fullName}</h5>
                  <p className="text-muted mb-2">
                    <Badge bg="primary">{student.rollNumber}</Badge>{' '}
                    <Badge bg="info">{student.year}</Badge>
                  </p>
                  <p className="text-muted mb-0">
                    {student.department} • {student.branch}
                  </p>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>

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
