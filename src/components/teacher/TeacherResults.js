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
  Dropdown,
  InputGroup,
  FormControl
} from 'react-bootstrap';
import api from '../../config/api';

const TeacherResults = () => {
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [formData, setFormData] = useState({
    studentId: '',
    semester: '',
    year: '',
    department: '',
    branch: '',
    marks: [{ subject: '', subjectCode: '', internalMarks: '', finalMarks: '', credits: '' }]
  });
  const [editFormData, setEditFormData] = useState({
    marks: []
  });

  const semesters = ['1', '2', '3', '4', '5', '6'];
  const years = ['1st Year', '2nd Year', '3rd Year'];
  const departments = [
    'Computer Engineering',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electronics Engineering',
    'Information Technology'
  ];
  const branches = [
    'Computer Science',
    'Electrical',
    'Mechanical',
    'Civil',
    'Electronics',
    'Information Technology'
  ];

  useEffect(() => {
    fetchResults();
    fetchStudents();
  }, []);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await api.get('/teacher/results');
      setResults(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch results. Please try again.');
      console.error('Error fetching results:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await api.get('/teacher/students');
      setStudents(response.data);
    } catch (err) {
      console.error('Error fetching students:', err);
    }
  };

  const handleShowAddModal = () => {
    setFormData({
      studentId: '',
      semester: '',
      year: '',
      department: '',
      branch: '',
      marks: [{ subject: '', subjectCode: '', internalMarks: '', finalMarks: '', credits: '' }]
    });
    setShowAddModal(true);
  };

  const handleShowEditModal = (result) => {
    setSelectedResult(result);
    setEditFormData({
      marks: result.marks
    });
    setShowEditModal(true);
  };

  const handleShowDetails = (result) => {
    setSelectedResult(result);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setShowDetailsModal(false);
    setSelectedResult(null);
  };

  const handleInputChange = (e, index = null) => {
    const { name, value } = e.target;
    
    if (index !== null) {
      // Update marks array
      const updatedMarks = [...formData.marks];
      updatedMarks[index] = { ...updatedMarks[index], [name]: value };
      setFormData(prev => ({ ...prev, marks: updatedMarks }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleEditInputChange = (e, index) => {
    const { name, value } = e.target;
    const updatedMarks = [...editFormData.marks];
    updatedMarks[index] = { ...updatedMarks[index], [name]: value };
    setEditFormData(prev => ({ ...prev, marks: updatedMarks }));
  };

  const addSubjectField = () => {
    setFormData(prev => ({
      ...prev,
      marks: [...prev.marks, { subject: '', subjectCode: '', internalMarks: '', finalMarks: '', credits: '' }]
    }));
  };

  const removeSubjectField = (index) => {
    if (formData.marks.length > 1) {
      const updatedMarks = formData.marks.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, marks: updatedMarks }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await api.post('/teacher/results', formData);
      handleCloseModal();
      fetchResults();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add result.');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await api.put(`/teacher/results/${selectedResult._id}`, editFormData);
      handleCloseModal();
      fetchResults();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update result.');
    }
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
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2>Results Management</h2>
              <p className="text-muted">Add and manage student results</p>
            </div>
            <Button variant="primary" onClick={handleShowAddModal}>
              <i className="fas fa-plus me-2"></i>
              Add Result
            </Button>
          </div>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      {/* Results Table */}
      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Results List ({results.length})</h5>
            <Button variant="outline-primary" size="sm" onClick={fetchResults}>
              <i className="fas fa-sync-alt me-1"></i> Refresh
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          {results.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-file-alt fa-3x text-muted mb-3"></i>
              <h5>No Results Found</h5>
              <p className="text-muted">Add results for your students</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student</th>
                    <th>Roll No</th>
                    <th>Semester</th>
                    <th>Year</th>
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
                      <td>{result.student?.fullName}</td>
                      <td>
                        <Badge bg="primary">
                          {result.student?.rollNumber}
                        </Badge>
                      </td>
                      <td>Semester {result.semester}</td>
                      <td>{result.year}</td>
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
                              <Dropdown.Item onClick={() => handleShowEditModal(result)}>
                                <i className="fas fa-edit me-2"></i>
                                Edit
                              </Dropdown.Item>
                            )}
                          </Dropdown.Menu>
                        </Dropdown>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Add Result Modal */}
      <Modal show={showAddModal} onHide={handleCloseModal} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>Add New Result</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Student *</Form.Label>
                  <Form.Select
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Student</option>
                    {students.map(student => (
                      <option key={student._id} value={student._id}>
                        {student.rollNumber} - {student.fullName}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Semester *</Form.Label>
                  <Form.Select
                    name="semester"
                    value={formData.semester}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Semester</option>
                    {semesters.map(sem => (
                      <option key={sem} value={sem}>Semester {sem}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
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
            
            <hr />
            <h5>Subject Marks</h5>
            
            {formData.marks.map((mark, index) => (
              <div key={index} className="border p-3 mb-3 rounded">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="mb-0">Subject {index + 1}</h6>
                  {formData.marks.length > 1 && (
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => removeSubjectField(index)}
                    >
                      <i className="fas fa-times"></i>
                    </Button>
                  )}
                </div>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Subject Name *</Form.Label>
                      <Form.Control
                        type="text"
                        name="subject"
                        value={mark.subject}
                        onChange={(e) => handleInputChange(e, index)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Subject Code *</Form.Label>
                      <Form.Control
                        type="text"
                        name="subjectCode"
                        value={mark.subjectCode}
                        onChange={(e) => handleInputChange(e, index)}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Internal Marks (0-40) *</Form.Label>
                      <Form.Control
                        type="number"
                        min="0"
                        max="40"
                        name="internalMarks"
                        value={mark.internalMarks}
                        onChange={(e) => handleInputChange(e, index)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Final Marks (0-60) *</Form.Label>
                      <Form.Control
                        type="number"
                        min="0"
                        max="60"
                        name="finalMarks"
                        value={mark.finalMarks}
                        onChange={(e) => handleInputChange(e, index)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Credits (1-5) *</Form.Label>
                      <Form.Control
                        type="number"
                        min="1"
                        max="5"
                        name="credits"
                        value={mark.credits}
                        onChange={(e) => handleInputChange(e, index)}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </div>
            ))}
            
            <Button
              variant="outline-primary"
              onClick={addSubjectField}
              className="mb-3"
            >
              <i className="fas fa-plus me-2"></i>
              Add Another Subject
            </Button>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Result
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit Result Modal */}
      <Modal show={showEditModal} onHide={handleCloseModal} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            Edit Result - {selectedResult?.student?.fullName} (Semester {selectedResult?.semester})
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            {selectedResult && (
              <>
                <div className="alert alert-info mb-3">
                  <i className="fas fa-info-circle me-2"></i>
                  You can only edit marks. Other details cannot be modified.
                </div>
                
                {editFormData.marks.map((mark, index) => (
                  <div key={index} className="border p-3 mb-3 rounded">
                    <h6 className="mb-3">{mark.subject} ({mark.subjectCode})</h6>
                    
                    <Row>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Internal Marks (0-40) *</Form.Label>
                          <Form.Control
                            type="number"
                            min="0"
                            max="40"
                            name="internalMarks"
                            value={mark.internalMarks}
                            onChange={(e) => handleEditInputChange(e, index)}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Final Marks (0-60) *</Form.Label>
                          <Form.Control
                            type="number"
                            min="0"
                            max="60"
                            name="finalMarks"
                            value={mark.finalMarks}
                            onChange={(e) => handleEditInputChange(e, index)}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Credits (1-5) *</Form.Label>
                          <Form.Control
                            type="number"
                            min="1"
                            max="5"
                            name="credits"
                            value={mark.credits}
                            onChange={(e) => handleEditInputChange(e, index)}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </div>
                ))}
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Update Result
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Result Details Modal */}
      <Modal show={showDetailsModal} onHide={handleCloseModal} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            Result Details - {selectedResult?.student?.fullName} (Semester {selectedResult?.semester})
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
                        </tbody>
                      </table>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <Card className="mb-4">
                <Card.Header>
                  <h6 className="mb-0">Subject-wise Marks</h6>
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
          <Button variant="secondary" onClick={handleCloseModal}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default TeacherResults;