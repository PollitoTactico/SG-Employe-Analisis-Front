import React from 'react';
import { Card, CardContent, Typography, Box, LinearProgress, Chip } from '@mui/material';
import SentimentVerySatisfiedIcon from '@mui/icons-material/SentimentVerySatisfied';
import SentimentSatisfiedIcon from '@mui/icons-material/SentimentSatisfied';
import SentimentNeutralIcon from '@mui/icons-material/SentimentNeutral';
import SentimentDissatisfiedIcon from '@mui/icons-material/SentimentDissatisfied';
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';

const SENTIMENT_CONFIG = {
  positive: {
    icon: SentimentVerySatisfiedIcon,
    color: '#4caf50',
    label: 'Positivo'
  },
  neutral: {
    icon: SentimentNeutralIcon,
    color: '#9e9e9e',
    label: 'Neutral'
  },
  negative: {
    icon: SentimentVeryDissatisfiedIcon,
    color: '#f44336',
    label: 'Negativo'
  },
  mixed: {
    icon: SentimentSatisfiedIcon,
    color: '#ff9800',
    label: 'Mixto'
  }
};

function SentimentCard({ sentiment, value, duration }) {
  const config = SENTIMENT_CONFIG[sentiment.toLowerCase()] || SENTIMENT_CONFIG.neutral;
  const Icon = config.icon;
  const percentage = typeof value === 'number' ? value : parseFloat(value) || 0;

  return (
    <Card
      elevation={2}
      sx={{
        transition: 'all 0.3s ease',
        '&:hover': {
          elevation: 6,
          transform: 'translateY(-4px)',
        },
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Icon
            sx={{
              fontSize: 40,
              color: config.color,
              mr: 2,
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
            backgroundColor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              backgroundColor: config.color,
              borderRadius: 4,
            },
          }}
        />

        {duration && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Momentos: {duration}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

export default SentimentCard;
