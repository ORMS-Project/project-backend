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
  ProgressBar,
  InputGroup
} from 'react-bootstrap';
import api from '../../config/api';

const AttendanceReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    department: '',
    year: '',
    startDate: '',
    endDate: ''
  });
  const [stats, setStats] = useState({
    totalStudents: 0,
    averageAttendance: 0,
    goodAttendance: 0,
    poorAttendance: 0
  });

  const departments = [
    'Computer Engineering',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electronics Engineering',
    'Information Technology'
  ];

  const years = ['1st Year', '2nd Year', '3rd Year'];

  useEffect(() => {
    fetchReports();
  }, [filters]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.department) params.append('department', filters.department);
      if (filters.year) params.append('year', filters.year);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      
      const response = await api.get(`/admin/attendance-reports?${params.toString()}`);
      setReports(response.data);
      calculateStats(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch attendance reports. Please try again.');
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    if (data.length === 0) {
      setStats({
        totalStudents: 0,
        averageAttendance: 0,
        goodAttendance: 0,
        poorAttendance: 0
      });
      return;
    }

    const totalStudents = data.length;
    const totalAttendance = data.reduce((sum, report) => 
      sum + parseFloat(report.attendance.percentage), 0);
    const averageAttendance = totalAttendance / totalStudents;
    
    const goodAttendance = data.filter(report => 
      parseFloat(report.attendance.percentage) >= 75).length;
    
    const poorAttendance = data.filter(report => 
      parseFloat(report.attendance.percentage) < 75).length;

    setStats({
      totalStudents,
      averageAttendance: averageAttendance.toFixed(2),
      goodAttendance,
      poorAttendance
    });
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
      department: '',
      year: '',
      startDate: '',
      endDate: ''
    });
  };

  const getAttendanceBadge = (percentage) => {
    const perc = parseFloat(percentage);
    if (perc >= 90) return <Badge bg="success">Excellent</Badge>;
    if (perc >= 75) return <Badge bg="primary">Good</Badge>;
    if (perc >= 60) return <Badge bg="warning">Average</Badge>;
    return <Badge bg="danger">Poor</Badge>;
  };

  const handleExport = () => {
    // Simple CSV export
    const headers = ['Roll No', 'Name', 'Department', 'Year', 'Total Classes', 'Present', 'Absent', 'Attendance %', 'Status'];
    const csvData = reports.map(report => [
      report.student.rollNumber,
      report.student.fullName,
      report.student.department,
      report.student.year,
      report.attendance.total,
      report.attendance.present,
      report.attendance.absent,
      `${report.attendance.percentage}%`,
      parseFloat(report.attendance.percentage) >= 75 ? 'Good' : 'Poor'
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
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
          <h2>Attendance Reports</h2>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-uppercase text-muted mb-2">Total Students</h6>
              <h2 className="mb-0">{stats.totalStudents}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-uppercase text-muted mb-2">Avg Attendance</h6>
              <h2 className="mb-0">{stats.averageAttendance}%</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-uppercase text-muted mb-2">Good Attendance</h6>
              <h2 className="mb-0">{stats.goodAttendance}</h2>
              <small className="text-muted">≥ 75%</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-uppercase text-muted mb-2">Poor Attendance</h6>
              <h2 className="mb-0">{stats.poorAttendance}</h2>
              <small className="text-muted">&lt; 75%</small>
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
            <Col md={3}>
              <Form.Group>
                <Form.Label>Year</Form.Label>
                <Form.Select
                  name="year"
                  value={filters.year}
                  onChange={handleFilterChange}
                >
                  <option value="">All Years</option>
                  {years.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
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
          </Row>
          <Row className="mt-3">
            <Col className="d-flex justify-content-end gap-2">
              <Button variant="outline-secondary" onClick={handleClearFilters}>
                Clear Filters
              </Button>
              <Button variant="primary" onClick={fetchReports}>
                <i className="fas fa-filter me-2"></i>
                Apply Filters
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Actions */}
      <Row className="mb-4">
        <Col className="d-flex justify-content-end">
          <Button variant="success" onClick={handleExport}>
            <i className="fas fa-download me-2"></i>
            Export CSV
          </Button>
        </Col>
      </Row>

      {/* Reports Table */}
      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Attendance Reports ({reports.length})</h5>
            <Button variant="outline-primary" size="sm" onClick={fetchReports}>
              <i className="fas fa-sync-alt me-1"></i> Refresh
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          {reports.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-chart-bar fa-3x text-muted mb-3"></i>
              <h5>No Attendance Reports Found</h5>
              <p className="text-muted">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Roll No</th>
                    <th>Student Name</th>
                    <th>Department</th>
                    <th>Year</th>
                    <th>Total Classes</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Attendance</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report, index) => (
                    <tr key={report.student.id}>
                      <td>{index + 1}</td>
                      <td>
                        <Badge bg="primary">
                          {report.student.rollNumber}
                        </Badge>
                      </td>
                      <td>{report.student.fullName}</td>
                      <td>{report.student.department}</td>
                      <td>{report.student.year}</td>
                      <td>{report.attendance.total}</td>
                      <td>
                        <Badge bg="success">{report.attendance.present}</Badge>
                      </td>
                      <td>
                        <Badge bg="danger">{report.attendance.absent}</Badge>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="me-3" style={{ width: '100px' }}>
                            <ProgressBar 
                              now={parseFloat(report.attendance.percentage)} 
                              label={`${report.attendance.percentage}%`}
                              variant={parseFloat(report.attendance.percentage) >= 75 ? 'success' : 'warning'}
                            />
                          </div>
                          <span>{report.attendance.percentage}%</span>
                        </div>
                      </td>
                      <td>
                        {getAttendanceBadge(report.attendance.percentage)}
                      </td>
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

export default AttendanceReports;