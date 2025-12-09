import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Alert,
  Spinner,
  Badge,
  Modal,
  Tab,
  Nav
} from 'react-bootstrap';
import api from '../../config/api';

const StudentResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [academicSummary, setAcademicSummary] = useState(null);

  useEffect(() => {
    fetchResults();
    fetchAcademicSummary();
  }, []);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await api.get('/student/results');
      setResults(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch results. Please try again.');
      console.error('Error fetching results:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAcademicSummary = async () => {
    try {
      const response = await api.get('/student/academic-summary');
      setAcademicSummary(response.data);
    } catch (err) {
      console.error('Error fetching academic summary:', err);
    }
  };

  const handleShowDetails = (result) => {
    setSelectedResult(result);
    setShowDetailsModal(true);
  };

  const getGradeColor = (grade) => {
    switch (grade) {
      case 'A+':
      case 'A':
        return 'success';
      case 'B+':
      case 'B':
        return 'primary';
      case 'C+':
      case 'C':
        return 'warning';
      case 'D':
        return 'info';
      case 'F':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  const handleDownloadPDF = async (semester) => {
    try {
      const response = await api.get(`/student/results/${semester}/pdf`);
      // In a real application, you would generate and download PDF here
      alert('PDF generation would happen here. Data ready for PDF generation.');
      console.log('PDF data:', response.data);
    } catch (err) {
      setError('Failed to generate PDF. Please try again.');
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
          <h2>My Results</h2>
          <p className="text-muted">View all your semester results and academic performance</p>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      {/* Academic Summary */}
      {academicSummary && (
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Academic Summary</h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={3} className="text-center">
                <div className="mb-3">
                  <h6 className="text-uppercase text-muted mb-2">Overall CGPA</h6>
                  <h2 className="mb-0">{academicSummary.overallCGPA}</h2>
                  <small className="text-muted">Based on {academicSummary.totalSemesters} semesters</small>
                </div>
              </Col>
              <Col md={3} className="text-center">
                <div className="mb-3">
                  <h6 className="text-uppercase text-muted mb-2">Total Credits</h6>
                  <h2 className="mb-0">{academicSummary.totalCredits}</h2>
                  <small className="text-muted">Completed credits</small>
                </div>
              </Col>
              <Col md={6}>
                <h6 className="text-uppercase text-muted mb-3">Semester-wise Performance</h6>
                <div className="table-responsive">
                  <Table size="sm">
                    <thead>
                      <tr>
                        <th>Semester</th>
                        <th>CGPA</th>
                        <th>Total Marks</th>
                        <th>Percentage</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {academicSummary.semesterWise.map((semester, index) => (
                        <tr key={index}>
                          <td>Semester {semester.semester}</td>
                          <td>
                            <Badge bg={semester.cgpa >= 7 ? 'success' : semester.cgpa >= 5 ? 'warning' : 'danger'}>
                              {semester.cgpa}
                            </Badge>
                          </td>
                          <td>{semester.totalMarks}</td>
                          <td>{semester.percentage?.toFixed(2)}%</td>
                          <td>
                            <Badge bg={semester.status === 'published' ? 'success' : 'info'}>
                              {semester.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Results Tabs */}
      <Card>
        <Card.Header>
          <Tab.Container defaultActiveKey="all">
            <Nav variant="tabs" className="mb-0">
              <Nav.Item>
                <Nav.Link eventKey="all">All Results ({results.length})</Nav.Link>
              </Nav.Item>
              {results.map(result => (
                <Nav.Item key={result._id}>
                  <Nav.Link eventKey={`sem${result.semester}`}>
                    Semester {result.semester}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>
          </Tab.Container>
        </Card.Header>
        <Card.Body>
          <Tab.Content>
            <Tab.Pane eventKey="all">
              {results.length === 0 ? (
                <div className="text-center py-5">
                  <i className="fas fa-file-alt fa-3x text-muted mb-3"></i>
                  <h5>No Results Published</h5>
                  <p className="text-muted">Your results will appear here once published</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Semester</th>
                        <th>Year</th>
                        <th>Total Marks</th>
                        <th>Percentage</th>
                        <th>CGPA</th>
                        <th>Published Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map(result => (
                        <tr key={result._id}>
                          <td>
                            <strong>Semester {result.semester}</strong>
                          </td>
                          <td>{result.year}</td>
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
                            {result.publishedDate 
                              ? new Date(result.publishedDate).toLocaleDateString()
                              : 'Not published'}
                          </td>
                          <td>
                            <Badge bg={result.resultStatus === 'published' ? 'success' : 'info'}>
                              {result.resultStatus}
                            </Badge>
                          </td>
                          <td>
                            <div className="d-flex gap-2">
                              <Button 
                                variant="outline-primary" 
                                size="sm"
                                onClick={() => handleShowDetails(result)}
                              >
                                <i className="fas fa-eye"></i>
                              </Button>
                              <Button 
                                variant="outline-success" 
                                size="sm"
                                onClick={() => handleDownloadPDF(result.semester)}
                              >
                                <i className="fas fa-download"></i>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Tab.Pane>
            
            {results.map(result => (
              <Tab.Pane key={result._id} eventKey={`sem${result.semester}`}>
                <div className="mb-4">
                  <Row>
                    <Col md={6}>
                      <Card>
                        <Card.Body>
                          <h6>Result Summary - Semester {result.semester}</h6>
                          <table className="table table-sm">
                            <tbody>
                              <tr>
                                <th>Total Marks:</th>
                                <td>{result.totalMarks}</td>
                              </tr>
                              <tr>
                                <th>Percentage:</th>
                                <td>{result.percentage?.toFixed(2)}%</td>
                              </tr>
                              <tr>
                                <th>CGPA:</th>
                                <td>{result.cgpa}</td>
                              </tr>
                              <tr>
                                <th>Published Date:</th>
                                <td>
                                  {result.publishedDate 
                                    ? new Date(result.publishedDate).toLocaleDateString()
                                    : 'Not published'}
                                </td>
                              </tr>
                              <tr>
                                <th>Approved By:</th>
                                <td>{result.approvedBy?.fullName || 'Pending'}</td>
                              </tr>
                            </tbody>
                          </table>
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col md={6}>
                      <Card>
                        <Card.Body>
                          <h6>Subject-wise Marks</h6>
                          <div className="table-responsive">
                            <Table size="sm">
                              <thead>
                                <tr>
                                  <th>Subject</th>
                                  <th>Total</th>
                                  <th>Grade</th>
                                </tr>
                              </thead>
                              <tbody>
                                {result.marks.map((mark, idx) => (
                                  <tr key={idx}>
                                    <td>{mark.subject}</td>
                                    <td>{mark.totalMarks}</td>
                                    <td>
                                      <Badge bg={getGradeColor(mark.grade)}>
                                        {mark.grade}
                                      </Badge>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </Table>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                </div>
                
                <div className="text-center">
                  <Button 
                    variant="primary"
                    onClick={() => handleShowDetails(result)}
                    className="me-2"
                  >
                    <i className="fas fa-eye me-2"></i>
                    View Full Details
                  </Button>
                  <Button 
                    variant="success"
                    onClick={() => handleDownloadPDF(result.semester)}
                  >
                    <i className="fas fa-download me-2"></i>
                    Download PDF
                  </Button>
                </div>
              </Tab.Pane>
            ))}
          </Tab.Content>
        </Card.Body>
      </Card>

      {/* Result Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            Result Details - Semester {selectedResult?.semester}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedResult && (
            <>
              <Row className="mb-4">
                <Col md={6}>
                  <Card>
                    <Card.Body>
                      <h6>Student Information</h6>
                      <table className="table table-sm">
                        <tbody>
                          <tr>
                            <th>Name:</th>
                            <td>{selectedResult.student?.fullName}</td>
                          </tr>
                          <tr>
                            <th>Roll No:</th>
                            <td>{selectedResult.student?.rollNumber}</td>
                          </tr>
                          <tr>
                            <th>Department:</th>
                            <td>{selectedResult.department}</td>
                          </tr>
                          <tr>
                            <th>Year:</th>
                            <td>{selectedResult.year}</td>
                          </tr>
                        </tbody>
                      </table>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card>
                    <Card.Body>
                      <h6>Result Information</h6>
                      <table className="table table-sm">
                        <tbody>
                          <tr>
                            <th>Semester:</th>
                            <td>Semester {selectedResult.semester}</td>
                          </tr>
                          <tr>
                            <th>Total Marks:</th>
                            <td>{selectedResult.totalMarks}</td>
                          </tr>
                          <tr>
                            <th>Percentage:</th>
                            <td>{selectedResult.percentage?.toFixed(2)}%</td>
                          </tr>
                          <tr>
                            <th>CGPA:</th>
                            <td>{selectedResult.cgpa}</td>
                          </tr>
                          <tr>
                            <th>Teacher:</th>
                            <td>{selectedResult.teacher?.fullName}</td>
                          </tr>
                        </tbody>
                      </table>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <Card className="mb-4">
                <Card.Header>
                  <h6 className="mb-0">Detailed Marks</h6>
                </Card.Header>
                <Card.Body>
                  <div className="table-responsive">
                    <Table hover>
                      <thead>
                        <tr>
                          <th>Subject</th>
                          <th>Code</th>
                          <th>Internal</th>
                          <th>Final</th>
                          <th>Total</th>
                          <th>Grade</th>
                          <th>Credits</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedResult.marks.map((mark, idx) => (
                          <tr key={idx}>
                            <td>{mark.subject}</td>
                            <td>{mark.subjectCode}</td>
                            <td>{mark.internalMarks}</td>
                            <td>{mark.finalMarks}</td>
                            <td>
                              <strong>{mark.totalMarks}</strong>
                            </td>
                            <td>
                              <Badge bg={getGradeColor(mark.grade)}>
                                {mark.grade}
                              </Badge>
                            </td>
                            <td>{mark.credits}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="table-active">
                          <td colSpan="3"></td>
                          <th>Total:</th>
                          <td><strong>{selectedResult.totalMarks}</strong></td>
                          <td></td>
                          <td>
                            <strong>
                              {selectedResult.marks.reduce((sum, mark) => sum + (mark.credits || 0), 0)}
                            </strong>
                          </td>
                        </tr>
                      </tfoot>
                    </Table>
                  </div>
                </Card.Body>
              </Card>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          {selectedResult && (
            <Button variant="success" onClick={() => handleDownloadPDF(selectedResult.semester)}>
              <i className="fas fa-download me-2"></i>
              Download PDF
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default StudentResults;