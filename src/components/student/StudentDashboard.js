import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Spinner, ProgressBar } from 'react-bootstrap';
import api from '../../config/api';

// Import components
import StudentProfile from './StudentProfiles';
import StudentAttendance from './StudentAttendance';
import StudentResults from './StudentResults';

const StudentDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [results, setResults] = useState([]);
  const [attendance, setAttendance] = useState({ records: [], summary: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch profile
      const profileResponse = await api.get('/student/profile');
      setProfile(profileResponse.data);
      
      // Fetch results
      const resultsResponse = await api.get('/student/results');
      setResults(resultsResponse.data);
      
      // Fetch attendance summary
      const attendanceResponse = await api.get('/student/attendance');
      setAttendance(attendanceResponse.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getOverallCGPA = () => {
    if (results.length === 0) return 0;
    const totalCredits = results.reduce((sum, result) => {
      return sum + result.marks.reduce((markSum, mark) => markSum + (mark.credits || 0), 0);
    }, 0);
    
    const weightedSum = results.reduce((sum, result) => {
      const semesterCredits = result.marks.reduce((markSum, mark) => markSum + (mark.credits || 0), 0);
      return sum + (result.cgpa * semesterCredits);
    }, 0);
    
    return totalCredits > 0 ? (weightedSum / totalCredits).toFixed(2) : 0;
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
          <h2 className="mb-4">Student Dashboard</h2>
          
          {/* Welcome Card */}
          <Row className="mb-4">
            <Col>
              <Card className="bg-primary text-white">
                <Card.Body>
                  <Row className="align-items-center">
                    <Col md={8}>
                      <h4 className="mb-2">Welcome back, {profile?.fullName}!</h4>
                      <p className="mb-0">
                        Roll Number: <strong>{profile?.rollNumber}</strong> | 
                        Department: <strong>{profile?.department}</strong> | 
                        Year: <strong>{profile?.year}</strong>
                      </p>
                      {profile?.assignedTeacher && (
                        <small>
                          Class Teacher: <strong>{profile.assignedTeacher.fullName}</strong>
                        </small>
                      )}
                    </Col>
                    <Col md={4} className="text-end">
                      <i className="fas fa-user-graduate fa-5x opacity-50"></i>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          {/* Stats Cards */}
          <Row className="mb-4">
            <Col md={3} sm={6}>
              <Card>
                <Card.Body className="text-center">
                  <h6 className="text-uppercase text-muted mb-2">Overall CGPA</h6>
                  <h2 className="mb-0">{getOverallCGPA()}</h2>
                  <small className="text-muted">Based on {results.length} semesters</small>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3} sm={6}>
              <Card>
                <Card.Body className="text-center">
                  <h6 className="text-uppercase text-muted mb-2">Attendance</h6>
                  <h2 className="mb-0">{attendance.summary.percentage || 0}%</h2>
                  <ProgressBar 
                    now={parseFloat(attendance.summary.percentage) || 0} 
                    className="mt-2"
                    variant={parseFloat(attendance.summary.percentage) >= 75 ? 'success' : 'warning'}
                  />
                  <small className="text-muted">
                    {attendance.summary.present || 0} of {attendance.summary.total || 0} classes
                  </small>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3} sm={6}>
              <Card>
                <Card.Body className="text-center">
                  <h6 className="text-uppercase text-muted mb-2">Published Results</h6>
                  <h2 className="mb-0">{results.length}</h2>
                  <small className="text-muted">Total semesters published</small>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3} sm={6}>
              <Card>
                <Card.Body className="text-center">
                  <h6 className="text-uppercase text-muted mb-2">Department Rank</h6>
                  <h2 className="mb-0">--</h2>
                  <small className="text-muted">To be calculated</small>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          {/* Recent Results */}
          <Row>
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Recent Results</h5>
                </Card.Header>
                <Card.Body>
                  {results.length === 0 ? (
                    <div className="text-center py-3">
                      <p className="text-muted">No results published yet</p>
                    </div>
                  ) : (
                    <div className="list-group">
                      {results.slice(0, 3).map(result => (
                        <div key={result._id} className="list-group-item">
                          <div className="d-flex w-100 justify-content-between">
                            <h6 className="mb-1">Semester {result.semester}</h6>
                            <span className={`badge bg-${result.cgpa >= 7 ? 'success' : result.cgpa >= 5 ? 'warning' : 'danger'}`}>
                              CGPA: {result.cgpa}
                            </span>
                          </div>
                          <small className="text-muted">
                            Total Marks: {result.totalMarks} | Percentage: {result.percentage?.toFixed(2)}%
                          </small>
                          <div className="mt-2">
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              href={`/student/results/${result.semester}`}
                            >
                              View Details
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {results.length > 3 && (
                    <div className="text-center mt-3">
                      <Button variant="link" href="/student/results">
                        View All Results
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
                        href="/student/profile"
                      >
                        <i className="fas fa-user-edit me-2"></i>
                        Update Profile
                      </Button>
                    </Col>
                    <Col md={6}>
                      <Button 
                        variant="outline-success" 
                        className="w-100 d-flex align-items-center justify-content-center"
                        href="/student/attendance"
                      >
                        <i className="fas fa-calendar-alt me-2"></i>
                        View Attendance
                      </Button>
                    </Col>
                    <Col md={6}>
                      <Button 
                        variant="outline-info" 
                        className="w-100 d-flex align-items-center justify-content-center"
                        href="/student/results"
                      >
                        <i className="fas fa-file-alt me-2"></i>
                        View All Results
                      </Button>
                    </Col>
                    <Col md={6}>
                      <Button 
                        variant="outline-warning" 
                        className="w-100 d-flex align-items-center justify-content-center"
                        onClick={() => window.print()}
                      >
                        <i className="fas fa-print me-2"></i>
                        Print Results
                      </Button>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      } />
      <Route path="profile/*" element={<StudentProfile />} />
      <Route path="attendance/*" element={<StudentAttendance />} />
      <Route path="results/*" element={<StudentResults />} />
    </Routes>
  );
};

export default StudentDashboard;