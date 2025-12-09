import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Spinner } from 'react-bootstrap';
import api from '../../config/api';

// Import components
import Teachers from './Teachers';
import Students from './Students';
import Results from './Results';
import AttendanceReports from './AttendanceReports';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get('/admin/dashboard-stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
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
          <h2 className="mb-4">Admin Dashboard</h2>
          
          {/* Stats Cards */}
          <Row className="mb-4">
            <Col md={3} sm={6}>
              <Card className="dashboard-card">
                <Card.Body>
                  <Row className="align-items-center">
                    <Col xs={8}>
                      <h6 className="text-uppercase text-muted mb-2">Teachers</h6>
                      <h2 className="mb-0">{stats?.totalTeachers || 0}</h2>
                    </Col>
                    <Col xs={4} className="text-end">
                      <i className="fas fa-chalkboard-teacher fa-2x text-primary"></i>
                    </Col>
                  </Row>
                </Card.Body>
                <Card.Footer className="py-2 bg-transparent">
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="px-0"
                    onClick={() => navigate('/admin/teachers')}
                  >
                    View All
                    <i className="fas fa-arrow-right ms-1"></i>
                  </Button>
                </Card.Footer>
              </Card>
            </Col>
            
            <Col md={3} sm={6}>
              <Card className="dashboard-card">
                <Card.Body>
                  <Row className="align-items-center">
                    <Col xs={8}>
                      <h6 className="text-uppercase text-muted mb-2">Students</h6>
                      <h2 className="mb-0">{stats?.totalStudents || 0}</h2>
                    </Col>
                    <Col xs={4} className="text-end">
                      <i className="fas fa-user-graduate fa-2x text-success"></i>
                    </Col>
                  </Row>
                </Card.Body>
                <Card.Footer className="py-2 bg-transparent">
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="px-0"
                    onClick={() => navigate('/admin/students')}
                  >
                    View All
                    <i className="fas fa-arrow-right ms-1"></i>
                  </Button>
                </Card.Footer>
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
                <Card.Footer className="py-2 bg-transparent">
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="px-0"
                    onClick={() => navigate('/admin/results')}
                  >
                    View All
                    <i className="fas fa-arrow-right ms-1"></i>
                  </Button>
                </Card.Footer>
              </Card>
            </Col>
            
            <Col md={3} sm={6}>
              <Card className="dashboard-card">
                <Card.Body>
                  <Row className="align-items-center">
                    <Col xs={8}>
                      <h6 className="text-uppercase text-muted mb-2">Published Results</h6>
                      <h2 className="mb-0">{stats?.publishedResults || 0}</h2>
                    </Col>
                    <Col xs={4} className="text-end">
                      <i className="fas fa-check-circle fa-2x text-info"></i>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          {/* Quick Actions */}
          <Row>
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
                        onClick={() => navigate('/admin/teachers/add')}
                      >
                        <i className="fas fa-plus me-2"></i>
                        Add Teacher
                      </Button>
                    </Col>
                    <Col md={6}>
                      <Button 
                        variant="outline-success" 
                        className="w-100 d-flex align-items-center justify-content-center"
                        onClick={() => navigate('/admin/students/add')}
                      >
                        <i className="fas fa-plus me-2"></i>
                        Add Student
                      </Button>
                    </Col>
                    <Col md={6}>
                      <Button 
                        variant="outline-warning" 
                        className="w-100 d-flex align-items-center justify-content-center"
                        onClick={() => navigate('/admin/results')}
                      >
                        <i className="fas fa-check me-2"></i>
                        Approve Results
                      </Button>
                    </Col>
                    <Col md={6}>
                      <Button 
                        variant="outline-info" 
                        className="w-100 d-flex align-items-center justify-content-center"
                        onClick={() => navigate('/admin/attendance')}
                      >
                        <i className="fas fa-chart-bar me-2"></i>
                        View Reports
                      </Button>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">System Status</h5>
                </Card.Header>
                <Card.Body>
                  <div className="list-group list-group-flush">
                    <div className="list-group-item d-flex justify-content-between align-items-center border-0 px-0">
                      <span>Database Connection</span>
                      <span className="badge bg-success">Connected</span>
                    </div>
                    <div className="list-group-item d-flex justify-content-between align-items-center border-0 px-0">
                      <span>Session Management</span>
                      <span className="badge bg-success">Active</span>
                    </div>
                    <div className="list-group-item d-flex justify-content-between align-items-center border-0 px-0">
                      <span>User Authentication</span>
                      <span className="badge bg-success">Enabled</span>
                    </div>
                    <div className="list-group-item d-flex justify-content-between align-items-center border-0 px-0">
                      <span>Data Backup</span>
                      <span className="badge bg-warning">Configure</span>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      } />
      <Route path="teachers/*" element={<Teachers />} />
      <Route path="students/*" element={<Students />} />
      <Route path="results/*" element={<Results />} />
      <Route path="attendance/*" element={<AttendanceReports />} />
    </Routes>
  );
};

export default AdminDashboard;