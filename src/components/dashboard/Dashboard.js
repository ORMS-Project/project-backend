import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Container, Navbar, Nav, Button, Dropdown } from 'react-bootstrap';
import api from '../../config/api';
import './Dashboard.css';

const Dashboard = ({ user }) => {
  const navigate = useNavigate();
  const currentUser = user || JSON.parse(localStorage.getItem('user'));

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      localStorage.removeItem('user');
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  const getDashboardTitle = () => {
    switch (currentUser?.role) {
      case 'admin':
        return 'Admin Dashboard';
      case 'teacher':
        return 'Teacher Dashboard';
      case 'student':
        return 'Student Dashboard';
      default:
        return 'Dashboard';
    }
  };

  const getNavLinks = () => {
    switch (currentUser?.role) {
      case 'admin':
        return [
          { path: '/admin/dashboard', label: 'Dashboard' },
          { path: '/admin/teachers', label: 'Manage Teachers' },
          { path: '/admin/students', label: 'Manage Students' },
          { path: '/admin/results', label: 'Results' },
          { path: '/admin/attendance', label: 'Attendance Reports' }
        ];
      case 'teacher':
        return [
          { path: '/teacher/dashboard', label: 'Dashboard' },
          { path: '/teacher/students', label: 'My Students' },
          { path: '/teacher/attendance', label: 'Attendance' },
          { path: '/teacher/results', label: 'Results' },
          { path: '/teacher/profile', label: 'Student Profiles' }
        ];
      case 'student':
        return [
          { path: '/student/dashboard', label: 'Dashboard' },
          { path: '/student/profile', label: 'Profile' },
          { path: '/student/attendance', label: 'Attendance' },
          { path: '/student/results', label: 'Results' }
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <div className="dashboard">
      <Navbar bg="white" expand="lg" className="dashboard-navbar shadow-sm">
        <Container fluid>
          <Navbar.Brand href="#">
            <span className="fw-bold text-primary">{getDashboardTitle()}</span>
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="navbar-nav" />
          
          <Navbar.Collapse id="navbar-nav">
            <Nav className="me-auto">
              {navLinks.map((link) => (
                <Nav.Link 
                  key={link.path}
                  href={link.path}
                  active={window.location.pathname === link.path}
                  className="mx-2"
                >
                  {link.label}
                </Nav.Link>
              ))}
            </Nav>
            
            <Dropdown align="end">
              <Dropdown.Toggle variant="light" id="user-dropdown">
                <span className="me-2">
                  <i className="fas fa-user-circle"></i>
                </span>
                {currentUser?.fullName || currentUser?.username}
              </Dropdown.Toggle>
              
              <Dropdown.Menu>
                <Dropdown.Header>
                  <div className="text-muted small">Logged in as</div>
                  <div className="fw-bold">{currentUser?.role?.toUpperCase()}</div>
                </Dropdown.Header>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt me-2"></i>
                  Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container fluid className="dashboard-content">
        <div className="py-4">
          <Outlet />
        </div>
      </Container>
    </div>
  );
};

export default Dashboard;