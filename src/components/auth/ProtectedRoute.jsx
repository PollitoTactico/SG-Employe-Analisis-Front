import React, { useEffect, useState } from 'react';
import { useIsAuthenticated, useMsal } from '@azure/msal-react';
import { Navigate } from 'react-router-dom';
import { Box, CircularProgress, Typography, Paper, Button } from '@mui/material';
import { isValidDomain, ALLOWED_DOMAINS } from '../../config/authConfig';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useIsAuthenticated();
  const { instance, accounts } = useMsal();
  const [isValidating, setIsValidating] = useState(true);
  const [isValidUser, setIsValidUser] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    const validateUser = () => {
      if (!isAuthenticated) {
        setIsValidating(false);
        return;
      }

      const account = accounts[0];
      if (account?.username) {
        const email = account.username;
        setUserEmail(email);
        const valid = isValidDomain(email);
        setIsValidUser(valid);
        
        if (!valid) {
          console.warn(`Acceso denegado: El dominio de ${email} no está autorizado`);
        }
      }
      setIsValidating(false);
    };

    validateUser();
  }, [isAuthenticated, accounts]);

  // Mostrar loading mientras valida
  if (isValidating) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Redirigir a login si no está autenticado
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Mostrar error si el dominio no es válido
  if (!isValidUser) {
    const handleLogout = () => {
      instance.logoutRedirect({
        postLogoutRedirectUri: '/login',
      });
    };

    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          p: 3,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            maxWidth: 500,
            textAlign: 'center',
          }}
        >
          <ErrorOutlineIcon
            sx={{ fontSize: 60, color: 'error.main', mb: 2 }}
          />
          <Typography variant="h5" gutterBottom fontWeight="bold">
            Acceso Denegado
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            Tu cuenta <strong>{userEmail}</strong> no está autorizada para acceder a esta aplicación.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Solo se permite el acceso a usuarios con correos de los siguientes dominios:
          </Typography>
          <Box sx={{ mb: 3 }}>
            {ALLOWED_DOMAINS.map((domain) => (
              <Typography
                key={domain}
                variant="body2"
                sx={{
                  backgroundColor: 'grey.100',
                  p: 1,
                  borderRadius: 1,
                  mb: 1,
                  fontFamily: 'monospace',
                }}
              >
                @{domain}
              </Typography>
            ))}
          </Box>
          <Button
            variant="contained"
            color="primary"
            onClick={handleLogout}
            fullWidth
          >
            Cerrar Sesión
          </Button>
        </Paper>
      </Box>
    );
  }

  return children;
};

export default ProtectedRoute;
