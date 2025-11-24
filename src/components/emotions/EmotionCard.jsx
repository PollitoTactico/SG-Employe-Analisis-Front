import React from 'react';
import { Box, Card, CardContent, Typography, LinearProgress, Chip } from '@mui/material';
import SentimentVerySatisfiedIcon from '@mui/icons-material/SentimentVerySatisfied'; // Joy
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied'; // Anger, Sadness
import SentimentNeutralIcon from '@mui/icons-material/SentimentNeutral'; // Neutral
import SentimentSatisfiedIcon from '@mui/icons-material/SentimentSatisfied'; // Fear (preocupación)
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'; // Surprise
import FavoriteIcon from '@mui/icons-material/Favorite'; // Love

/**
 * Mapeo de emociones a iconos y colores
 */
const EMOTION_CONFIG = {
  joy: {
    icon: SentimentVerySatisfiedIcon,
    color: '#4caf50', // Verde
    bgColor: '#e8f5e9',
    label: 'Alegría'
  },
  anger: {
    icon: SentimentVeryDissatisfiedIcon,
    color: '#f44336', // Rojo
    bgColor: '#ffebee',
    label: 'Enojo'
  },
  sadness: {
    icon: SentimentVeryDissatisfiedIcon,
    color: '#2196f3', // Azul
    bgColor: '#e3f2fd',
    label: 'Tristeza'
  },
  fear: {
    icon: SentimentSatisfiedIcon,
    color: '#ff9800', // Naranja
    bgColor: '#fff3e0',
    label: 'Miedo'
  },
  surprise: {
    icon: ErrorOutlineIcon,
    color: '#9c27b0', // Púrpura
    bgColor: '#f3e5f5',
    label: 'Sorpresa'
  },
  neutral: {
    icon: SentimentNeutralIcon,
    color: '#607d8b', // Gris
    bgColor: '#eceff1',
    label: 'Neutral'
  },
  disgust: {
    icon: SentimentVeryDissatisfiedIcon,
    color: '#795548', // Marrón
    bgColor: '#efebe9',
    label: 'Disgusto'
  },
  love: {
    icon: FavoriteIcon,
    color: '#e91e63', // Rosa
    bgColor: '#fce4ec',
    label: 'Amor'
  }
};

/**
 * Componente para mostrar una emoción individual con barra de progreso
 */
function EmotionCard({ emotion, value, duration }) {
  const emotionKey = emotion.toLowerCase();
  const config = EMOTION_CONFIG[emotionKey] || EMOTION_CONFIG.neutral;
  const Icon = config.icon;
  
  // value puede ser el porcentaje o necesitamos extraerlo
  const percentage = typeof value === 'number' ? value : parseFloat(value) || 0;
  
  return (
    <Card 
      sx={{ 
        bgcolor: config.bgColor,
        border: '1px solid',
        borderColor: config.color + '40',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4,
        }
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Icon 
            sx={{ 
              fontSize: 40, 
              color: config.color,
              mr: 2
            }} 
          />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: config.color }}>
              {config.label}
            </Typography>
          </Box>
          <Chip 
            label={`${percentage.toFixed(1)}%`}
            size="small"
            sx={{ 
              bgcolor: config.color,
              color: 'white',
              fontWeight: 600
            }}
          />
        </Box>
        
        <LinearProgress 
          variant="determinate" 
          value={percentage}
          sx={{
            height: 8,
            borderRadius: 4,
            bgcolor: config.color + '20',
            '& .MuiLinearProgress-bar': {
              bgcolor: config.color,
              borderRadius: 4,
            }
          }}
        />
        
        {duration && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            Momentos: {duration}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

export default EmotionCard;
