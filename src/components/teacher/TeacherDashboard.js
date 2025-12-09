import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Spinner } from 'react-bootstrap';
import api from '../../config/api';

// Import components
import TeacherStudents from './TeacherStudents';
import TeacherAttendance from './TeacherAttendance';
import TeacherResults from './TeacherResults';
import StudentProfiles from './StudentProfiles';

const TeacherDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch assigned students
      const studentsResponse = await api.get('/teacher/students');
      setStudents(studentsResponse.data);
      
      // Fetch results stats
      const resultsResponse = await api.get('/teacher/results');
      const results = resultsResponse.data;
      
      const pendingResults = results.filter(r => r.resultStatus === 'pending').length;
      const approvedResults = results.filter(r => r.resultStatus === 'approved').length;
      
      setStats({
        totalStudents: studentsResponse.data.length,
        pendingResults,
        approvedResults,
        totalAttendance: 0 // You can fetch actual attendance count if needed
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" />} />
      <Route path="dashboard" element={
        <Container fluid>
          <h2 className="mb-4">Teacher Dashboard</h2>
          
          {/* Stats Cards */}
          <Row className="mb-4">
            <Col md={3} sm={6}>
              <Card className="dashboard-card">
                <Card.Body>
                  <Row className="align-items-center">
                    <Col xs={8}>
                      <h6 className="text-uppercase text-muted mb-2">Students</h6>
                      <h2 className="mb-0">{stats?.totalStudents || 0}</h2>
                    </Col>
                    <Col xs={4} className="text-end">
                      <i className="fas fa-user-graduate fa-2x text-primary"></i>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3} sm={6}>
              <Card className="dashboard-card">
                <Card.Body>
                  <Row className="align-items-center">
                    <Col xs={8}>
                      <h6 className="text-uppercase text-muted mb-2">Pending Results</h6>
                      <h2 className="mb-0">{stats?.pendingResults || 0}</h2>
                    </Col>
                    <Col xs={4} className="text-end">
                      <i className="fas fa-file-alt fa-2x text-warning"></i>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3} sm={6}>
              <Card className="dashboard-card">
                <Card.Body>
                  <Row className="align-items-center">
                    <Col xs={8}>
                      <h6 className="text-uppercase text-muted mb-2">Approved Results</h6>
                      <h2 className="mb-0">{stats?.approvedResults || 0}</h2>
                    </Col>
                    <Col xs={4} className="text-end">
                      <i className="fas fa-check-circle fa-2x text-success"></i>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3} sm={6}>
              <Card className="dashboard-card">
                <Card.Body>
                  <Row className="align-items-center">
                    <Col xs={8}>
                      <h6 className="text-uppercase text-muted mb-2">Attendance Today</h6>
                      <h2 className="mb-0">0</h2>
                    </Col>
                    <Col xs={4} className="text-end">
                      <i className="fas fa-calendar-check fa-2x text-info"></i>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          {/* Recent Students */}
          <Row>
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">My Students</h5>
                </Card.Header>
                <Card.Body>
                  {students.length === 0 ? (
                    <div className="text-center py-3">
                      <p className="text-muted">No students assigned yet</p>
                    </div>
                  ) : (
                    <div className="list-group">
                      {students.slice(0, 5).map(student => (
                        <div key={student._id} className="list-group-item list-group-item-action">
                          <div className="d-flex w-100 justify-content-between align-items-center">
                            <div>
                              <h6 className="mb-1">{student.fullName}</h6>
                              <small className="text-muted">
                                {student.rollNumber} • {student.department}
                              </small>
                            </div>
                            <span className="badge bg-primary">{student.year}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {students.length > 5 && (
                    <div className="text-center mt-3">
                      <Button variant="link" href="/teacher/students">
                        View All Students
                      </Button>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Quick Actions</h5>
                </Card.Header>
                <Card.Body>
                  <Row className="g-3">
                    <Col md={6}>
                      <Button 
                        variant="outline-primary" 
                        className="w-100 d-flex align-items-center justify-content-center"
                        href="/teacher/attendance"
                      >
                        <i className="fas fa-calendar-plus me-2"></i>
                        Mark Attendance
                      </Button>
                    </Col>
                    <Col md={6}>
                      <Button 
                        variant="outline-success" 
                        className="w-100 d-flex align-items-center justify-content-center"
                        href="/teacher/results"
                      >
                        <i className="fas fa-plus me-2"></i>
                        Add Result
                      </Button>
                    </Col>
                    <Col md={6}>
                      <Button 
                        variant="outline-info" 
                        className="w-100 d-flex align-items-center justify-content-center"
                        href="/teacher/profile"
                      >
                        <i className="fas fa-user-graduate me-2"></i>
                        View Profiles
                      </Button>
                    </Col>
                    <Col md={6}>
                      <Button 
                        variant="outline-warning" 
                        className="w-100 d-flex align-items-center justify-content-center"
                        href="/teacher/results"
                      >
                        <i className="fas fa-edit me-2"></i>
                        Edit Results
                      </Button>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      } />
      <Route path="students/*" element={<TeacherStudents />} />
      <Route path="attendance/*" element={<TeacherAttendance />} />
      <Route path="results/*" element={<TeacherResults />} />
      <Route path="profile/*" element={<StudentProfiles />} />
    </Routes>
  );
};

export default TeacherDashboard;