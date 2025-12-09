import React, { useState } from 'react';
import { Form, Button, Card, Container, Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../../config/api';
import './Login.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    console.log('🔄 Attempting login...', { username });

    try {
      const response = await api.post('/auth/login', {
        username,
        password
      });

      console.log('✅ Login response:', response.data);

      if (response.data.success) {
        const { user } = response.data;
        
        // Store user info in localStorage
        localStorage.setItem('user', JSON.stringify(user));
        
        // Navigate based on role
        switch (user.role) {
          case 'admin':
            navigate('/admin/dashboard');
            break;
          case 'teacher':
            navigate('/teacher/dashboard');
            break;
          case 'student':
            navigate('/student/dashboard');
            break;
          default:
            setError('Unknown user role');
        }
      } else {
        setError(response.data.message || 'Login failed');
      }
    } catch (err) {
      console.error('❌ Login error:', err);
      const errorMessage = err.response?.data?.message || 
                          err.message || 
                          'Login failed. Please check your credentials and try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    let demoUsername = '';
    let demoPassword = '';
    
    switch(role) {
      case 'admin':
        demoUsername = 'admin';
        demoPassword = 'admin123';
        break;
      case 'teacher':
        demoUsername = 'teacher1';
        demoPassword = 'teacher123';
        break;
      case 'student':
        demoUsername = 'student1';
        demoPassword = 'student123';
        break;
      default:
        return;
    }
    
    setUsername(demoUsername);
    setPassword(demoPassword);
    
    // Auto-submit after a delay
    setTimeout(() => {
      const submitEvent = new Event('submit', { cancelable: true });
      const form = document.querySelector('form');
      if (form) {
        form.dispatchEvent(submitEvent);
      }
    }, 100);
  };

  return (
    <Container className="login-container">
      <div className="login-wrapper">
        <Card className="login-card">
          <Card.Header className="text-center bg-primary text-white">
            <h4 className="mb-0">Polytechnic Result Management System</h4>
          </Card.Header>
          <Card.Body>
            <div className="text-center mb-4">
              <h5>Login to Your Account</h5>
              <p className="text-muted">Enter your credentials to access the system</p>
            </div>

            {error && (
              <Alert variant="danger" onClose={() => setError('')} dismissible>
                <strong>Error:</strong> {error}
              </Alert>
            )}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Username or Email</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter username or email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  disabled={loading}
                  autoFocus
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
              </Form.Group>

              <Button 
                variant="primary" 
                type="submit" 
                className="w-100 mb-3"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Logging in...
                  </>
                ) : (
                  'Login'
                )}
              </Button>
            </Form>

            <div className="text-center mt-4">
              <h6 className="text-muted mb-3">Demo Credentials</h6>
              <div className="d-flex flex-column gap-2">
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={() => handleDemoLogin('admin')}
                  disabled={loading}
                >
                  Login as Admin
                </Button>
                <Button 
                  variant="outline-success" 
                  size="sm"
                  onClick={() => handleDemoLogin('teacher')}
                  disabled={loading}
                >
                  Login as Teacher
                </Button>
                <Button 
                  variant="outline-info" 
                  size="sm"
                  onClick={() => handleDemoLogin('student')}
                  disabled={loading}
                >
                  Login as Student
                </Button>
              </div>
              
              <div className="mt-3">
                <small className="text-muted">
                  <strong>Default passwords:</strong> admin123, teacher123, student123
                </small>
              </div>
            </div>
          </Card.Body>
          <Card.Footer className="text-center text-muted">
            <small>© {new Date().getFullYear()} Polytechnic Result System</small>
          </Card.Footer>
        </Card>
      </div>
    </Container>
  );
};

export default Login;