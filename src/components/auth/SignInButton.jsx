import React from 'react';
import { useMsal } from '@azure/msal-react';
import { loginRequest } from '../../config/authConfig';
import {
  Box,
  Button,
  Container,
  Typography,
  Paper,
  Stack,
} from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import { motion } from 'framer-motion';

const SignInButton = () => {
  const { instance } = useMsal();

  const handleLogin = () => {
    instance.loginRedirect(loginRequest).catch((e) => {
      console.error('Login error:', e);
    });
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Paper
            elevation={3}
            sx={{
              p: 4,
              borderRadius: 2,
              textAlign: 'center',
            }}
          >
            <Stack spacing={3}>
              <Typography variant="h4" component="h1" fontWeight="bold">
                SG Employee Analysis
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Inicia sesión con tu cuenta de Microsoft para continuar
              </Typography>
              <Button
                variant="contained"
                size="large"
                startIcon={<LoginIcon />}
                onClick={handleLogin}
                sx={{
                  py: 1.5,
                  fontSize: '1.1rem',
                }}
              >
                Iniciar Sesión
              </Button>
            </Stack>
          </Paper>
        </motion.div>
      </Box>
    </Container>
  );
};

export default SignInButton;
