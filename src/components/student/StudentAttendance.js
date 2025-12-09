import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Form,
  Alert,
  Spinner,
  Badge,
  ProgressBar
} from 'react-bootstrap';
import api from '../../config/api';

const StudentAttendance = () => {
  const [attendance, setAttendance] = useState({ records: [], summary: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    subject: '',
    semester: ''
  });

  useEffect(() => {
    fetchAttendance();
  }, [filters]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.subject) params.append('subject', filters.subject);
      if (filters.semester) params.append('semester', filters.semester);
      
      const response = await api.get(`/student/attendance?${params.toString()}`);
      setAttendance(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch attendance. Please try again.');
      console.error('Error fetching attendance:', err);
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

  const handleClearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      subject: '',
      semester: ''
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'present':
        return <Badge bg="success">Present</Badge>;
      case 'absent':
        return <Badge bg="danger">Absent</Badge>;
      case 'leave':
        return <Badge bg="warning">Leave</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
  };

  const calculateSubjectStats = () => {
    const stats = {};
    attendance.records.forEach(record => {
      if (!stats[record.subject]) {
        stats[record.subject] = { present: 0, total: 0 };
      }
      stats[record.subject].total++;
      if (record.status === 'present') {
        stats[record.subject].present++;
      }
    });
    
    return Object.entries(stats).map(([subject, data]) => ({
      subject,
      ...data,
      percentage: data.total > 0 ? ((data.present / data.total) * 100).toFixed(2) : 0
    }));
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <Spinner animation="border" />
      </Container>
    );
  }

  const subjectStats = calculateSubjectStats();

  return (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <h2>My Attendance</h2>
          <p className="text-muted">View your attendance records and statistics</p>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      {/* Attendance Summary */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-uppercase text-muted mb-2">Overall Attendance</h6>
              <h2 className="mb-0">{attendance.summary.percentage || 0}%</h2>
              <ProgressBar 
                now={parseFloat(attendance.summary.percentage) || 0} 
                className="mt-3"
                variant={parseFloat(attendance.summary.percentage) >= 75 ? 'success' : 'warning'}
              />
              <small className="text-muted mt-2 d-block">
                {attendance.summary.present || 0} present out of {attendance.summary.total || 0} classes
              </small>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={8}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Subject-wise Attendance</h5>
            </Card.Header>
            <Card.Body>
              {subjectStats.length === 0 ? (
                <p className="text-muted text-center mb-0">No attendance data available</p>
              ) : (
                <div className="table-responsive">
                  <Table hover size="sm">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Present</th>
                        <th>Total</th>
                        <th>Percentage</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjectStats.map((stat, index) => (
                        <tr key={index}>
                          <td>{stat.subject}</td>
                          <td>{stat.present}</td>
                          <td>{stat.total}</td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="me-2" style={{ width: '60px' }}>
                                <ProgressBar 
                                  now={parseFloat(stat.percentage)} 
                                  variant={parseFloat(stat.percentage) >= 75 ? 'success' : 'warning'}
                                  style={{ height: '8px' }}
                                />
                              </div>
                              <span>{stat.percentage}%</span>
                            </div>
                          </td>
                          <td>
                            <Badge bg={parseFloat(stat.percentage) >= 75 ? 'success' : 'warning'}>
                              {parseFloat(stat.percentage) >= 75 ? 'Good' : 'Need Improvement'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Filters</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Start Date</Form.Label>
                <Form.Control
                  type="date"
                  name="startDate"
                  value={filters.startDate}
                  onChange={handleFilterChange}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>End Date</Form.Label>
                <Form.Control
                  type="date"
                  name="endDate"
                  value={filters.endDate}
                  onChange={handleFilterChange}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Subject</Form.Label>
                <Form.Control
                  type="text"
                  name="subject"
                  value={filters.subject}
                  onChange={handleFilterChange}
                  placeholder="Enter subject name"
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Semester</Form.Label>
                <Form.Control
                  type="text"
                  name="semester"
                  value={filters.semester}
                  onChange={handleFilterChange}
                  placeholder="Enter semester"
                />
              </Form.Group>
            </Col>
          </Row>
          <Row className="mt-3">
            <Col className="d-flex justify-content-end gap-2">
              <Button variant="outline-secondary" onClick={handleClearFilters}>
                Clear Filters
              </Button>
              <Button variant="primary" onClick={fetchAttendance}>
                <i className="fas fa-filter me-2"></i>
                Apply Filters
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Attendance Records */}
      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Attendance Records ({attendance.records.length})</h5>
            <Button variant="outline-primary" size="sm" onClick={fetchAttendance}>
              <i className="fas fa-sync-alt me-1"></i> Refresh
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          {attendance.records.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-calendar-alt fa-3x text-muted mb-3"></i>
              <h5>No Attendance Records Found</h5>
              <p className="text-muted">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Subject</th>
                    <th>Semester</th>
                    <th>Status</th>
                    <th>Teacher</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.records.map((record, index) => (
                    <tr key={record._id}>
                      <td>{index + 1}</td>
                      <td>
                        {new Date(record.date).toLocaleDateString()}
                        <br />
                        <small className="text-muted">
                          {new Date(record.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </small>
                      </td>
                      <td>{record.subject}</td>
                      <td>Semester {record.semester}</td>
                      <td>{getStatusBadge(record.status)}</td>
                      <td>{record.teacher?.fullName}</td>
                      <td>{record.remarks || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default StudentAttendance;