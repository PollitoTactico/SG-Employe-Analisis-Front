import React from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
} from '@mui/material';
import { motion } from 'framer-motion';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

const Dashboard = () => {
  const cards = [
    {
      title: 'Total Empleados',
      value: '0',
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      color: '#1976d2',
    },
    {
      title: 'Análisis Pendientes',
      value: '0',
      icon: <AssessmentIcon sx={{ fontSize: 40 }} />,
      color: '#dc004e',
    },
    {
      title: 'Rendimiento',
      value: '0%',
      icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
      color: '#4caf50',
    },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Bienvenido al sistema de análisis de empleados
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {cards.map((card, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Paper
                elevation={2}
                sx={{
                  p: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  height: 160,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: -10,
                    right: -10,
                    opacity: 0.1,
                  }}
                >
                  {React.cloneElement(card.icon, {
                    sx: { fontSize: 100, color: card.color },
                  })}
                </Box>
                <Box sx={{ position: 'relative', zIndex: 1 }}>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    {card.title}
                  </Typography>
                  <Typography variant="h3" fontWeight="bold" color={card.color}>
                    {card.value}
                  </Typography>
                </Box>
              </Paper>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Paper elevation={2} sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Próximas Funcionalidades
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • Gestión de empleados
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • Análisis de rendimiento
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • Reportes y estadísticas
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default Dashboard;
