import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Badge,
  Alert,
  Spinner,
  Dropdown,
  Modal,
  Form
} from 'react-bootstrap';
import api from '../../config/api';

const Results = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    department: '',
    semester: ''
  });
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);

  const statusOptions = ['pending', 'approved', 'published'];
  const departments = [
    'Computer Engineering',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electronics Engineering',
    'Information Technology'
  ];
  const semesters = ['1', '2', '3', '4', '5', '6'];

  useEffect(() => {
    fetchResults();
  }, [filters]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.department) params.append('department', filters.department);
      if (filters.semester) params.append('semester', filters.semester);
      
      const response = await api.get(`/admin/results?${params.toString()}`);
      setResults(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch results. Please try again.');
      console.error('Error fetching results:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApprove = async (resultId) => {
    if (window.confirm('Are you sure you want to approve this result?')) {
      try {
        await api.put(`/admin/results/${resultId}/approve`);
        fetchResults();
      } catch (err) {
        setError('Failed to approve result. Please try again.');
      }
    }
  };

  const handlePublish = async (resultId) => {
    if (window.confirm('Are you sure you want to publish this result?')) {
      try {
        await api.put(`/admin/results/${resultId}/publish`);
        fetchResults();
      } catch (err) {
        setError('Failed to publish result. Please try again.');
      }
    }
  };

  const handleShowDetails = (result) => {
    setSelectedResult(result);
    setShowDetailsModal(true);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <Badge bg="warning">Pending</Badge>;
      case 'approved':
        return <Badge bg="info">Approved</Badge>;
      case 'published':
        return <Badge bg="success">Published</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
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
          <h2>Results Management</h2>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                >
                  <option value="">All Status</option>
                  {statusOptions.map(status => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Department</Form.Label>
                <Form.Select
                  name="department"
                  value={filters.department}
                  onChange={handleFilterChange}
                >
                  <option value="">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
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
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Results Table */}
      <Card>
        <Card.Header>
          <h5 className="mb-0">Results List</h5>
        </Card.Header>
        <Card.Body>
          {results.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-file-alt fa-3x text-muted mb-3"></i>
              <h5>No Results Found</h5>
              <p className="text-muted">No results match your filters</p>
            </div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Roll No</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th>Teacher</th>
                  <th>Total Marks</th>
                  <th>CGPA</th>
                  <th>Status</th>
                  <th>Created On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => (
                  <tr key={result._id}>
                    <td>{index + 1}</td>
                    <td>
                      <Button
                        variant="link"
                        className="p-0 text-start"
                        onClick={() => handleShowDetails(result)}
                      >
                        {result.student?.fullName}
                      </Button>
                    </td>
                    <td>
                      <Badge bg="primary">
                        {result.student?.rollNumber}
                      </Badge>
                    </td>
                    <td>{result.department}</td>
                    <td>Semester {result.semester}</td>
                    <td>{result.teacher?.fullName}</td>
                    <td>
                      <strong>{result.totalMarks}</strong>
                    </td>
                    <td>
                      <Badge bg={result.cgpa >= 7 ? 'success' : result.cgpa >= 5 ? 'warning' : 'danger'}>
                        {result.cgpa}
                      </Badge>
                    </td>
                    <td>{getStatusBadge(result.resultStatus)}</td>
                    <td>
                      {new Date(result.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <Dropdown>
                        <Dropdown.Toggle variant="light" size="sm" id="actions-dropdown">
                          <i className="fas fa-ellipsis-v"></i>
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => handleShowDetails(result)}>
                            <i className="fas fa-eye me-2"></i>
                            View Details
                          </Dropdown.Item>
                          {result.resultStatus === 'pending' && (
                            <Dropdown.Item onClick={() => handleApprove(result._id)}>
                              <i className="fas fa-check me-2"></i>
                              Approve
                            </Dropdown.Item>
                          )}
                          {result.resultStatus === 'approved' && (
                            <Dropdown.Item onClick={() => handlePublish(result._id)}>
                              <i className="fas fa-upload me-2"></i>
                              Publish
                            </Dropdown.Item>
                          )}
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

      {/* Result Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>Result Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedResult && (
            <>
              {/* Student Info */}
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
                            <th>Branch:</th>
                            <td>{selectedResult.branch}</td>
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
                            <th>Status:</th>
                            <td>{getStatusBadge(selectedResult.resultStatus)}</td>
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

              {/* Marks Table */}
              <Card className="mb-4">
                <Card.Header>
                  <h6 className="mb-0">Subject-wise Marks</h6>
                </Card.Header>
                <Card.Body>
                  <Table responsive hover>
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
                      <tr>
                        <td colSpan="3"></td>
                        <th>Total:</th>
                        <td>{selectedResult.totalMarks}</td>
                        <td></td>
                        <td>
                          {selectedResult.marks.reduce((sum, mark) => sum + (mark.credits || 0), 0)}
                        </td>
                      </tr>
                    </tfoot>
                  </Table>
                </Card.Body>
              </Card>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          {selectedResult?.resultStatus === 'pending' && (
            <Button variant="primary" onClick={() => handleApprove(selectedResult._id)}>
              Approve Result
            </Button>
          )}
          {selectedResult?.resultStatus === 'approved' && (
            <Button variant="success" onClick={() => handlePublish(selectedResult._id)}>
              Publish Result
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Results;