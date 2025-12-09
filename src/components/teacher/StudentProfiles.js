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
  Tab,
  Nav,
  ProgressBar
} from 'react-bootstrap';
import api from '../../config/api';

const StudentProfiles = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState('');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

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

  const fetchStudentDetails = async (studentId) => {
    try {
      setLoadingDetails(true);
      const response = await api.get(`/teacher/students/${studentId}/profile`);
      setStudentDetails(response.data);
      setSelectedStudent(studentId);
      setShowProfileModal(true);
      setActiveTab('overview');
    } catch (err) {
      setError('Failed to fetch student details.');
      console.error('Error fetching student details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCloseProfileModal = () => {
    setShowProfileModal(false);
    setStudentDetails(null);
    setSelectedStudent(null);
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
      <Card>
        <Card.Header>
          <h5 className="mb-0">My Students ({students.length})</h5>
        </Card.Header>
        <Card.Body>
          {students.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-user-graduate fa-3x text-muted mb-3"></i>
              <h5>No Students Assigned</h5>
              <p className="text-muted">You don't have any students assigned to you yet</p>
            </div>
          ) : (
            <Row>
              {students.map(student => (
                <Col key={student._id} md={4} className="mb-4">
                  <Card className="h-100">
                    <Card.Body className="text-center">
                      <div className="avatar-circle-lg bg-primary text-white mx-auto mb-3">
                        {student.fullName.charAt(0)}
                      </div>
                      <h5>{student.fullName}</h5>
                      <p className="text-muted mb-2">
                        <Badge bg="primary">{student.rollNumber}</Badge>
                      </p>
                      <p className="text-muted mb-3">
                        {student.department} • {student.year}
                      </p>
                      <Button 
                        variant="outline-primary" 
                        onClick={() => fetchStudentDetails(student._id)}
                        disabled={loadingDetails && selectedStudent === student._id}
                      >
                        {loadingDetails && selectedStudent === student._id ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-user-circle me-2"></i>
                            View Profile
                          </>
                        )}
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Card.Body>
      </Card>

      {/* Student Profile Modal */}
      <Modal show={showProfileModal} onHide={handleCloseProfileModal} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            Student Profile - {studentDetails?.student?.fullName}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {loadingDetails ? (
            <div className="text-center py-5">
              <Spinner animation="border" />
              <p className="mt-3">Loading student profile...</p>
            </div>
          ) : studentDetails ? (
            <>
              {/* Profile Header */}
              <div className="text-center mb-4">
                <div className="avatar-circle-lg bg-primary text-white mx-auto mb-3">
                  {studentDetails.student?.fullName?.charAt(0)}
                </div>
                <h3>{studentDetails.student?.fullName}</h3>
                <p className="text-muted mb-2">
                  <Badge bg="primary">{studentDetails.student?.rollNumber}</Badge>
                  {' '}
                  <Badge bg="info">{studentDetails.student?.year}</Badge>
                  {' '}
                  <Badge bg={studentDetails.student?.isActive ? 'success' : 'secondary'}>
                    {studentDetails.student?.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </p>
                <p className="text-muted mb-0">
                  {studentDetails.student?.department} • {studentDetails.student?.branch}
                </p>
              </div>

              {/* Tabs */}
              <Tab.Container activeKey={activeTab} onSelect={setActiveTab}>
                <Nav variant="tabs" className="mb-4">
                  <Nav.Item>
                    <Nav.Link eventKey="overview">Overview</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="academic">Academic Performance</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="attendance">Attendance</Nav.Link>
                  </Nav.Item>
                </Nav>

                <Tab.Content>
                  {/* Overview Tab */}
                  <Tab.Pane eventKey="overview">
                    <Row>
                      <Col md={6}>
                        <Card className="mb-4">
                          <Card.Header>
                            <h6 className="mb-0">Personal Information</h6>
                          </Card.Header>
                          <Card.Body>
                            <table className="table table-sm">
                              <tbody>
                                <tr>
                                  <th>Full Name:</th>
                                  <td>{studentDetails.student?.fullName}</td>
                                </tr>
                                <tr>
                                  <th>Roll Number:</th>
                                  <td>{studentDetails.student?.rollNumber}</td>
                                </tr>
                                <tr>
                                  <th>Username:</th>
                                  <td>{studentDetails.student?.username}</td>
                                </tr>
                                <tr>
                                  <th>Email:</th>
                                  <td>{studentDetails.student?.email}</td>
                                </tr>
                                <tr>
                                  <th>Account Status:</th>
                                  <td>
                                    <Badge bg={studentDetails.student?.isActive ? 'success' : 'secondary'}>
                                      {studentDetails.student?.isActive ? 'Active' : 'Inactive'}
                                    </Badge>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </Card.Body>
                        </Card>
                      </Col>
                      <Col md={6}>
                        <Card className="mb-4">
                          <Card.Header>
                            <h6 className="mb-0">Academic Information</h6>
                          </Card.Header>
                          <Card.Body>
                            <table className="table table-sm">
                              <tbody>
                                <tr>
                                  <th>Department:</th>
                                  <td>{studentDetails.student?.department}</td>
                                </tr>
                                <tr>
                                  <th>Year:</th>
                                  <td>{studentDetails.student?.year}</td>
                                </tr>
                                <tr>
                                  <th>Branch:</th>
                                  <td>{studentDetails.student?.branch}</td>
                                </tr>
                                <tr>
                                  <th>Class Teacher:</th>
                                  <td>{studentDetails.student?.assignedTeacher?.fullName || 'Not Assigned'}</td>
                                </tr>
                                <tr>
                                  <th>Member Since:</th>
                                  <td>
                                    {new Date(studentDetails.student?.createdAt).toLocaleDateString()}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>
                  </Tab.Pane>

                  {/* Academic Performance Tab */}
                  <Tab.Pane eventKey="academic">
                    {studentDetails.results && studentDetails.results.length > 0 ? (
                      <>
                        <Card className="mb-4">
                          <Card.Header>
                            <h6 className="mb-0">Academic Summary</h6>
                          </Card.Header>
                          <Card.Body>
                            <Row>
                              <Col md={4} className="text-center">
                                <div className="mb-3">
                                  <h6 className="text-uppercase text-muted mb-2">Total Semesters</h6>
                                  <h2 className="mb-0">{studentDetails.results.length}</h2>
                                </div>
                              </Col>
                              <Col md={4} className="text-center">
                                <div className="mb-3">
                                  <h6 className="text-uppercase text-muted mb-2">Average CGPA</h6>
                                  <h2 className="mb-0">
                                    {(
                                      studentDetails.results.reduce((sum, result) => sum + result.cgpa, 0) /
                                      studentDetails.results.length
                                    ).toFixed(2)}
                                  </h2>
                                </div>
                              </Col>
                              <Col md={4} className="text-center">
                                <div className="mb-3">
                                  <h6 className="text-uppercase text-muted mb-2">Best CGPA</h6>
                                  <h2 className="mb-0 text-success">
                                    {Math.max(...studentDetails.results.map(r => r.cgpa)).toFixed(2)}
                                  </h2>
                                </div>
                              </Col>
                            </Row>
                          </Card.Body>
                        </Card>

                        <Card>
                          <Card.Header>
                            <h6 className="mb-0">Semester-wise Results</h6>
                          </Card.Header>
                          <Card.Body>
                            <div className="table-responsive">
                              <Table hover>
                                <thead>
                                  <tr>
                                    <th>Semester</th>
                                    <th>Total Marks</th>
                                    <th>Percentage</th>
                                    <th>CGPA</th>
                                    <th>Status</th>
                                    <th>Published Date</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {studentDetails.results.map((result, index) => (
                                    <tr key={result._id}>
                                      <td>Semester {result.semester}</td>
                                      <td>
                                        <strong>{result.totalMarks}</strong>
                                      </td>
                                      <td>{result.percentage?.toFixed(2)}%</td>
                                      <td>
                                        <Badge bg={result.cgpa >= 7 ? 'success' : result.cgpa >= 5 ? 'warning' : 'danger'}>
                                          {result.cgpa}
                                        </Badge>
                                      </td>
                                      <td>
                                        <Badge bg={result.resultStatus === 'published' ? 'success' : 'info'}>
                                          {result.resultStatus}
                                        </Badge>
                                      </td>
                                      <td>
                                        {result.publishedDate 
                                          ? new Date(result.publishedDate).toLocaleDateString()
                                          : 'Not published'}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>
                            </div>
                          </Card.Body>
                        </Card>
                      </>
                    ) : (
                      <div className="text-center py-5">
                        <i className="fas fa-file-alt fa-3x text-muted mb-3"></i>
                        <h5>No Academic Records</h5>
                        <p className="text-muted">No results have been added for this student yet</p>
                      </div>
                    )}
                  </Tab.Pane>

                  {/* Attendance Tab */}
                  <Tab.Pane eventKey="attendance">
                    {studentDetails.attendance && studentDetails.attendance.summary ? (
                      <>
                        <Card className="mb-4">
                          <Card.Header>
                            <h6 className="mb-0">Attendance Summary</h6>
                          </Card.Header>
                          <Card.Body>
                            <Row>
                              <Col md={3} className="text-center">
                                <div className="mb-3">
                                  <h6 className="text-uppercase text-muted mb-2">Total Classes</h6>
                                  <h2 className="mb-0">{studentDetails.attendance.summary.total}</h2>
                                </div>
                              </Col>
                              <Col md={3} className="text-center">
                                <div className="mb-3">
                                  <h6 className="text-uppercase text-muted mb-2">Present</h6>
                                  <h2 className="mb-0 text-success">
                                    {studentDetails.attendance.summary.present}
                                  </h2>
                                </div>
                              </Col>
                              <Col md={3} className="text-center">
                                <div className="mb-3">
                                  <h6 className="text-uppercase text-muted mb-2">Absent</h6>
                                  <h2 className="mb-0 text-danger">
                                    {studentDetails.attendance.summary.absent}
                                  </h2>
                                </div>
                              </Col>
                              <Col md={3} className="text-center">
                                <div className="mb-3">
                                  <h6 className="text-uppercase text-muted mb-2">Attendance %</h6>
                                  <h2 className="mb-0">{studentDetails.attendance.summary.percentage}%</h2>
                                </div>
                              </Col>
                            </Row>
                            
                            <div className="mt-4">
                              <h6 className="text-uppercase text-muted mb-3">Attendance Progress</h6>
                              <ProgressBar 
                                now={parseFloat(studentDetails.attendance.summary.percentage)} 
                                label={`${studentDetails.attendance.summary.percentage}%`}
                                variant={parseFloat(studentDetails.attendance.summary.percentage) >= 75 ? 'success' : 'warning'}
                                style={{ height: '25px' }}
                              />
                              <div className="d-flex justify-content-between mt-2">
                                <small className="text-muted">0%</small>
                                <small className="text-muted">100%</small>
                              </div>
                            </div>
                          </Card.Body>
                        </Card>

                        <Card>
                          <Card.Header>
                            <h6 className="mb-0">Recent Attendance Records</h6>
                          </Card.Header>
                          <Card.Body>
                            {studentDetails.attendance.records && studentDetails.attendance.records.length > 0 ? (
                              <div className="table-responsive">
                                <Table hover size="sm">
                                  <thead>
                                    <tr>
                                      <th>Date</th>
                                      <th>Subject</th>
                                      <th>Semester</th>
                                      <th>Status</th>
                                      <th>Remarks</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {studentDetails.attendance.records.slice(0, 10).map((record, index) => (
                                      <tr key={record._id}>
                                        <td>
                                          {new Date(record.date).toLocaleDateString()}
                                        </td>
                                        <td>{record.subject}</td>
                                        <td>Semester {record.semester}</td>
                                        <td>
                                          {record.status === 'present' ? (
                                            <Badge bg="success">Present</Badge>
                                          ) : record.status === 'absent' ? (
                                            <Badge bg="danger">Absent</Badge>
                                          ) : (
                                            <Badge bg="warning">Leave</Badge>
                                          )}
                                        </td>
                                        <td>{record.remarks || '-'}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </Table>
                              </div>
                            ) : (
                              <p className="text-muted text-center mb-0">No attendance records found</p>
                            )}
                          </Card.Body>
                        </Card>
                      </>
                    ) : (
                      <div className="text-center py-5">
                        <i className="fas fa-calendar-alt fa-3x text-muted mb-3"></i>
                        <h5>No Attendance Records</h5>
                        <p className="text-muted">No attendance has been marked for this student yet</p>
                      </div>
                    )}
                  </Tab.Pane>
                </Tab.Content>
              </Tab.Container>
            </>
          ) : (
            <div className="text-center py-5">
              <i className="fas fa-exclamation-circle fa-3x text-muted mb-3"></i>
              <h5>No Student Selected</h5>
              <p className="text-muted">Select a student to view their profile</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseProfileModal}>
            Close
          </Button>
        </Modal.Footer>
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