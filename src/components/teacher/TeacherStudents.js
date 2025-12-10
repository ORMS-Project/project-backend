import React, { useState, useEffect } from "react";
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
  InputGroup,
  FormControl,
} from "react-bootstrap";
import api from "../../config/api"; // your axios instance

const TeacherStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Load students on mount
  useEffect(() => {
    fetchStudents();
  }, []);

  // 📌 FETCH STUDENTS LIST
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/teacher/students", {
        withCredentials: true,
      });

      setStudents(res.data);
    } catch (err) {
      console.error("❌ Fetch Students Error:", err);
      setError("Failed to fetch students. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 📌 FILTER STUDENTS
  const filteredStudents = students.filter((student) =>
    student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Container
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "60vh" }}
      >
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <h2>My Students</h2>
          <p className="text-muted">View all students assigned to you</p>
        </Col>
      </Row>

      {/* ERROR ALERT */}
      {error && (
        <Alert variant="danger" onClose={() => setError("")} dismissible>
          {error}
        </Alert>
      )}

      {/* Search Bar */}
      <Card className="mb-4">
        <Card.Body>
          <InputGroup>
            <InputGroup.Text>
              <i className="fas fa-search"></i>
            </InputGroup.Text>
            <FormControl
              placeholder="Search students by name, roll number, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Card.Body>
      </Card>

      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Assigned Students ({filteredStudents.length})</h5>
            <Button variant="outline-primary" size="sm" onClick={fetchStudents}>
              <i className="fas fa-sync-alt me-1"></i> Refresh
            </Button>
          </div>
        </Card.Header>

        <Card.Body>
          {students.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-user-graduate fa-3x text-muted mb-3"></i>
              <h5>No Students Assigned</h5>
              <p className="text-muted">You don't have any students assigned to you yet</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-search fa-3x text-muted mb-3"></i>
              <h5>No matching students found</h5>
              <p className="text-muted">Try a different search term</p>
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
                    <th>Branch</th>
                    <th>Email</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student, index) => (
                    <tr key={student._id}>
                      <td>{index + 1}</td>
                      <td>
                        <Badge bg="primary">{student.rollNumber}</Badge>
                      </td>

                      <td>
                        <div className="d-flex align-items-center">
                          <div className="avatar-circle bg-success text-white me-2">
                            {student.fullName.charAt(0)}
                          </div>
                          {student.fullName}
                        </div>
                      </td>

                      <td>{student.department}</td>
                      <td>
                        <Badge bg="info">{student.year}</Badge>
                      </td>
                      <td>{student.branch}</td>

                      <td>
                        <a
                          href={`mailto:${student.email}`}
                          className="text-decoration-none"
                        >
                          {student.email}
                        </a>
                      </td>

                      <td>
                        <Badge bg={student.isActive ? "success" : "secondary"}>
                          {student.isActive ? "Active" : "Inactive"}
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
    </Container>
  );
};

export default TeacherStudents;
