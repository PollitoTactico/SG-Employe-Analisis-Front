import React from 'react';
import { Box, Paper, Typography, LinearProgress, Stack } from '@mui/material';
import SentimentVerySatisfiedIcon from '@mui/icons-material/SentimentVerySatisfied';
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import SentimentNeutralIcon from '@mui/icons-material/SentimentNeutral';

/**
 * Componente compacto para mostrar resumen de emociones en el chat
 */
function EmotionSummary({ emotions }) {
  if (!emotions || !emotions.emotions) return null;

  // Obtener las top 3 emociones
  const emotionsList = Object.entries(emotions.emotions)
    .map(([name, data]) => ({
      name,
      value: data.percentage || data.value || 0
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);

  const getEmotionColor = (emotion) => {
    const colors = {
      joy: '#4caf50',
      anger: '#f44336',
      sadness: '#2196f3',
      fear: '#ff9800',
      surprise: '#9c27b0',
      neutral: '#607d8b',
      disgust: '#795548',
      love: '#e91e63'
    };
    return colors[emotion.toLowerCase()] || '#607d8b';
  };

  const getEmotionIcon = (emotion) => {
    const lowerEmotion = emotion.toLowerCase();
    if (lowerEmotion === 'joy' || lowerEmotion === 'love') {
      return <SentimentVerySatisfiedIcon />;
    } else if (lowerEmotion === 'anger' || lowerEmotion === 'sadness' || lowerEmotion === 'disgust') {
      return <SentimentVeryDissatisfiedIcon />;
    }
    return <SentimentNeutralIcon />;
  };

  return (
    <Paper 
      elevation={2} 
      sx={{ 
        p: 2, 
        mt: 2,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white'
      }}
    >
      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600, opacity: 0.9 }}>
        📊 Análisis Emocional Disponible
      </Typography>
      
      <Stack spacing={1.5}>
        {emotionsList.map((emotion, index) => (
          <Box key={index}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {getEmotionIcon(emotion.name)}
                <Typography variant="body2" sx={{ fontWeight: 500, textTransform: 'capitalize' }}>
                  {emotion.name}
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                {emotion.value.toFixed(1)}%
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={emotion.value}
              sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: 'rgba(255,255,255,0.2)',
                '& .MuiLinearProgress-bar': {
                  bgcolor: 'white',
                  borderRadius: 3,
                }
              }}
            />
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}

export default EmotionSummary;
