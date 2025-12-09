import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Spinner, Container, Row, Col } from 'react-bootstrap';
import api from '../../config/api';

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await api.get('/auth/check-session');
      setIsAuthenticated(response.data.isAuthenticated);
      if (response.data.isAuthenticated) {
        setUser(response.data.user);
        // Update localStorage
        localStorage.setItem('user', JSON.stringify(response.data.user));
      } else {
        localStorage.removeItem('user');
      }
    } catch (error) {
      setIsAuthenticated(false);
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <Row>
          <Col className="text-center">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Loading...</span>
            </Spinner>
            <p className="mt-3">Checking authentication...</p>
          </Col>
        </Row>
      </Container>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return React.cloneElement(children, { user });
};

export default ProtectedRoute;