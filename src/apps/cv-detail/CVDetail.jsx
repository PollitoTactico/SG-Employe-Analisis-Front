import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Box,
  Container,
  Paper,
  Typography,
  IconButton,
  AppBar,
  Toolbar,
  CircularProgress,
  Alert,
  Skeleton,
  Chip,
  Stack,
  Divider,
  Grid,
  Card,
  CardContent,
  Button,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DescriptionIcon from '@mui/icons-material/Description';
import WorkIcon from '@mui/icons-material/Work';
import SchoolIcon from '@mui/icons-material/School';
import CodeIcon from '@mui/icons-material/Code';
import PsychologyIcon from '@mui/icons-material/Psychology';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import axios from 'axios';
import sentimentService from '../../services/sentimentService';
import EmotionCard from '../../components/emotions/EmotionCard';
import SentimentCard from '../../components/sentiments/SentimentCard';

const API_URL = process.env.REACT_APP_API_BASE_URL || 'https://sg-agente-cvs.onrender.com/api';

// Función para convertir timestamp a segundos
const timeToSeconds = (timeStr) => {
  const parts = timeStr.split(':');
  let seconds = 0;
  if (parts.length === 3) {
    seconds = parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseFloat(parts[2]);
  } else if (parts.length === 2) {
    seconds = parseInt(parts[0]) * 60 + parseFloat(parts[1]);
  } else {
    seconds = parseFloat(parts[0]);
  }
  return seconds;
};

// Traducción de emociones y sentimientos
const TRANSLATIONS = {
  // Emociones
  'anger': 'Enojo',
  'fear': 'Miedo',
  'joy': 'Alegría',
  'sadness': 'Tristeza',
  'surprise': 'Sorpresa',
  'neutral': 'Neutral',
  'disgust': 'Disgusto',
  'love': 'Amor',
  // Sentimientos
  'positive': 'Positivo',
  'negative': 'Negativo',
  'mixed': 'Mixto'
};

// Transformar datos de emociones del API
const transformEmotionsData = (data, candidateName) => {
  if (!data || !data.emotions || !Array.isArray(data.emotions)) {
    return null;
  }

  // Agrupar emociones por tipo y recopilar rangos de tiempo
  const emotionGroups = {};
  data.emotions.forEach(emotion => {
    const type = emotion.type.toLowerCase();
    
    if (!emotionGroups[type]) {
      emotionGroups[type] = {
        count: 0,
        timeRanges: []
      };
    }
    emotionGroups[type].count++;
    emotionGroups[type].timeRanges.push(`${emotion.start} - ${emotion.end}`);
  });

  // Usar summary del backend si existe
  const summary = data.summary || {};
  
  // Calcular el total real sumando todos los conteos del summary
  let totalEmotions = 0;
  Object.keys(emotionGroups).forEach(emotion => {
    const count = summary[emotion.charAt(0).toUpperCase() + emotion.slice(1)] || emotionGroups[emotion].count;
    totalEmotions += count;
  });

  // Convertir a formato esperado por el frontend con porcentajes que sumen 100%
  const emotions = {};
  Object.keys(emotionGroups).forEach(emotion => {
    const count = summary[emotion.charAt(0).toUpperCase() + emotion.slice(1)] || emotionGroups[emotion].count;
    const percentage = totalEmotions > 0 ? (count / totalEmotions) * 100 : 0;
    
    emotions[emotion] = {
      percentage: percentage,
      value: count,
      duration: emotionGroups[emotion].timeRanges.slice(0, 3).join(', ') // Primeros 3 rangos
    };
  });

  // Encontrar emoción dominante
  let dominantEmotion = null;
  let maxPercentage = 0;
  Object.entries(emotions).forEach(([emotion, data]) => {
    if (data.percentage > maxPercentage) {
      maxPercentage = data.percentage;
      dominantEmotion = emotion;
    }
  });

  return {
    emotions: emotions,
    dominant_emotion: TRANSLATIONS[dominantEmotion] || dominantEmotion,
    video_info: { name: candidateName }
  };
};

// Transformar datos de sentimientos del API
const transformSentimentsData = (data, candidateName) => {
  if (!data || !data.sentiments || !Array.isArray(data.sentiments)) {
    return null;
  }

  // Agrupar sentimientos por tipo y recopilar rangos de tiempo
  const sentimentGroups = {};
  data.sentiments.forEach(sentiment => {
    const type = sentiment.type.toLowerCase();
    
    if (!sentimentGroups[type]) {
      sentimentGroups[type] = {
        count: 0,
        timeRanges: []
      };
    }
    sentimentGroups[type].count++;
    sentimentGroups[type].timeRanges.push(`${sentiment.start} - ${sentiment.end}`);
  });

  // Usar summary del backend
  const summary = data.summary || {};
  
  // Calcular el total real sumando todos los conteos del summary
  let totalSentiments = 0;
  Object.keys(sentimentGroups).forEach(sentiment => {
    const count = summary[sentiment.charAt(0).toUpperCase() + sentiment.slice(1)] || sentimentGroups[sentiment].count;
    totalSentiments += count;
  });

  // Convertir a formato esperado por el frontend con porcentajes que sumen 100%
  const sentiments = {};
  Object.keys(sentimentGroups).forEach(sentiment => {
    const count = summary[sentiment.charAt(0).toUpperCase() + sentiment.slice(1)] || sentimentGroups[sentiment].count;
    const percentage = totalSentiments > 0 ? (count / totalSentiments) * 100 : 0;
    
    sentiments[sentiment] = {
      percentage: percentage,
      value: count,
      duration: sentimentGroups[sentiment].timeRanges.slice(0, 3).join(', ') // Primeros 3 rangos
    };
  });

  // Encontrar sentimiento dominante
  let dominantSentiment = null;
  let maxPercentage = 0;
  Object.entries(sentiments).forEach(([sentiment, data]) => {
    if (data.percentage > maxPercentage) {
      maxPercentage = data.percentage;
      dominantSentiment = sentiment;
    }
  });

  return {
    sentiments: sentiments,
    dominant_sentiment: TRANSLATIONS[dominantSentiment] || dominantSentiment,
    video_info: { name: candidateName }
  };
};

function CVDetail() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const candidateName = searchParams.get('name');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cvData, setCvData] = useState(null);
  const [emotions, setEmotions] = useState(null);
  const [emotionsLoading, setEmotionsLoading] = useState(false);
  const [emotionsError, setEmotionsError] = useState(null);
  const [sentiments, setSentiments] = useState(null);
  const [sentimentsLoading, setSentimentsLoading] = useState(false);
  const [sentimentsError, setSentimentsError] = useState(null);
  const [videoData, setVideoData] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(null);

  // Cargar datos del cache si existen
  useEffect(() => {
    const cacheKey = `cv-detail-${candidateName}`;
    const cachedData = sessionStorage.getItem(cacheKey);
    
    if (cachedData) {
      try {
        const parsed = JSON.parse(cachedData);
        const cacheAge = Date.now() - parsed.timestamp;
        
        // Cache válido por 10 minutos
        if (cacheAge < 10 * 60 * 1000) {
          console.log('Cargando datos desde cache');
          if (parsed.cvData) setCvData(parsed.cvData);
          if (parsed.videoData) setVideoData(parsed.videoData);
          if (parsed.emotions) setEmotions(parsed.emotions);
          if (parsed.sentiments) setSentiments(parsed.sentiments);
          return; // Salir si hay cache válido
        }
      } catch (e) {
        console.error('Error al cargar cache:', e);
      }
    }
    
    // Si no hay cache válido, cargar datos
    if (candidateName) {
      loadCVDetail();
      loadVideo();
      loadEmotionsAndSentiments();
    }
  }, [candidateName]);

  // Guardar en cache cuando cambien los datos
  useEffect(() => {
    if (candidateName && cvData) {
      const cacheKey = `cv-detail-${candidateName}`;
      const dataToCache = {
        timestamp: Date.now(),
        cvData,
        videoData,
        emotions,
        sentiments
      };
      sessionStorage.setItem(cacheKey, JSON.stringify(dataToCache));
    }
  }, [candidateName, cvData, videoData, emotions, sentiments]);

  const loadCVDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}/v1/cv/detail`, {
        params: { name: candidateName }
      });
      setCvData(response.data);
    } catch (err) {
      console.error('Error cargando CV:', err);
      setError(err.response?.data?.detail || 'Error al cargar el CV');
    } finally {
      setLoading(false);
    }
  };

  const loadVideo = async () => {
    try {
      setVideoLoading(true);
      setVideoError(null);
      console.log('=== INICIANDO CARGA DE VIDEO ===');
      console.log('Candidato:', candidateName);
      
      const video = await sentimentService.findBlobVideoByName(candidateName);
      
      console.log('=== RESULTADO DE BUSQUEDA ===');
      console.log('Video encontrado:', video);
      console.log('Tipo de video:', typeof video);
      console.log('Video.url tipo:', typeof video?.url);
      console.log('Video.url valor:', video?.url);
      
      if (video) {
        console.log('Video name:', video.name);
        console.log('Video URL:', video.url);
        console.log('Verificando URL es string:', typeof video.url === 'string');
        setVideoData(video);
      } else {
        console.warn('No se encontro video');
        setVideoError('No se encontro video de entrevista para este candidato');
      }
    } catch (err) {
      console.error('=== ERROR CARGANDO VIDEO ===');
      console.error('Error completo:', err);
      console.error('Mensaje:', err.message);
      console.error('Stack:', err.stack);
      setVideoError('Error al cargar el video de entrevista: ' + err.message);
    } finally {
      setVideoLoading(false);
    }
  };

  const loadEmotionsAndSentiments = async () => {
    try {
      setEmotionsLoading(true);
      setSentimentsLoading(true);
      setEmotionsError(null);
      setSentimentsError(null);
      
      console.log('=== CARGANDO ANALISIS DE VIDEO ===');
      console.log('Candidato:', candidateName);
      
      // Buscar el video en Video Indexer
      const video = await sentimentService.findVideoByName(candidateName);
      
      if (!video) {
        const errorMsg = `No se encontro video de entrevista para "${candidateName}"`;
        setEmotionsError(errorMsg);
        setSentimentsError(errorMsg);
        return;
      }
      
      console.log('=== VIDEO ENCONTRADO ===');
      console.log('Video completo:', video);
      console.log('Video.name:', video.name);
      console.log('Video.id:', video.id);
      console.log('Video.thumbnail_url:', video.thumbnail_url);
      
      // IMPORTANTE: usar thumbnail_url como video_id para los endpoints
      const videoId = video.thumbnail_url;
      console.log('Video ID para analisis (thumbnail_url):', videoId);
      
      if (!videoId) {
        const errorMsg = 'No se encontro video_id (thumbnail_url) en el video';
        setEmotionsError(errorMsg);
        setSentimentsError(errorMsg);
        return;
      }
      
      // Cargar emociones
      try {
        console.log(`Llamando a getVideoEmotions con video_id: ${videoId}`);
        const emotionData = await sentimentService.getVideoEmotions(videoId);
        console.log('=== EMOCIONES RECIBIDAS ===');
        console.log('Respuesta completa:', emotionData);
        
        // Transformar datos de emociones
        const transformedEmotions = transformEmotionsData(emotionData, candidateName);
        console.log('Emociones transformadas:', transformedEmotions);
        
        setEmotions(transformedEmotions);
      } catch (err) {
        console.error('=== ERROR CARGANDO EMOCIONES ===');
        console.error('Error completo:', err);
        setEmotionsError('Error al cargar emociones: ' + err.message);
      }
      
      // Cargar sentimientos
      try {
        console.log(`Llamando a getVideoSentiments con video_id: ${videoId}`);
        const sentimentData = await sentimentService.getVideoSentiments(videoId);
        console.log('=== SENTIMIENTOS RECIBIDOS ===');
        console.log('Respuesta completa:', sentimentData);
        
        // Transformar datos de sentimientos
        const transformedSentiments = transformSentimentsData(sentimentData, candidateName);
        console.log('Sentimientos transformados:', transformedSentiments);
        
        setSentiments(transformedSentiments);
      } catch (err) {
        console.error('=== ERROR CARGANDO SENTIMIENTOS ===');
        console.error('Error completo:', err);
        setSentimentsError('Error al cargar sentimientos: ' + err.message);
      }
      
    } catch (err) {
      console.error('Error general cargando analisis:', err);
      const errorMsg = 'Error al cargar analisis de video: ' + err.message;
      setEmotionsError(errorMsg);
      setSentimentsError(errorMsg);
    } finally {
      setEmotionsLoading(false);
      setSentimentsLoading(false);
    }
  };



  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Container
        maxWidth="lg"
        sx={{
          flex: 1,
          overflowY: 'auto',
          py: 4,
        }}
      >
        {loading ? (
          <Box>
            <Skeleton variant="text" width="60%" height={50} sx={{ mb: 3 }} />
            <Skeleton variant="rectangular" height={200} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={150} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={150} />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : cvData ? (
          <Paper elevation={2} sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main', flex: 1 }}>
                {candidateName}
              </Typography>
              <Stack direction="row" spacing={1}>
                <Chip 
                  label={`${cvData.chunk_count} secciones analizadas`} 
                  color="primary" 
                  variant="outlined"
                  size="small"
                />
                <Button
                  variant="contained"
                  startIcon={<ArrowBackIcon />}
                  onClick={() => navigate('/chat')}
                  size="small"
                >
                  Volver al Chat
                </Button>
              </Stack>
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <VideoLibraryIcon sx={{ fontSize: 32, color: 'error.main', mr: 1.5 }} />
                <Typography variant="h5" sx={{ fontWeight: 600, color: 'error.main' }}>
                  Video de Entrevista
                </Typography>
              </Box>

              {videoLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : videoError ? (
                <Alert 
                  severity="warning" 
                  icon={<VideoLibraryIcon />}
                  action={
                    <Button 
                      color="inherit" 
                      size="small"
                      onClick={async () => {
                        const videos = await sentimentService.listBlobVideos();
                        console.log('Videos en Blob Storage:', videos);
                        alert('Videos disponibles en consola (F12)');
                      }}
                    >
                      Ver Videos
                    </Button>
                  }
                >
                  {videoError}
                </Alert>
              ) : videoData ? (
                <Card elevation={3}>
                  <CardContent>
                    <Typography variant="h6" color="success.main" sx={{ mb: 2, fontWeight: 600 }}>
                      Video Encontrado Exitosamente
                    </Typography>
                    
                    <Stack spacing={2}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip label="Candidato" color="primary" size="small" />
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {candidateName}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip label="Archivo" color="secondary" size="small" />
                        <Typography variant="body2" color="text.secondary">
                          {videoData.name}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip label="URL Generada" color="success" size="small" />
                        <Typography variant="caption" color="text.secondary" sx={{ 
                          wordBreak: 'break-all',
                          bgcolor: 'grey.100',
                          p: 1,
                          borderRadius: 1,
                          flex: 1
                        }}>
                          {videoData.url ? videoData.url.substring(0, 100) + '...' : 'No disponible'}
                        </Typography>
                      </Box>
                      
                      <Alert severity="success" icon={<VideoLibraryIcon />}>
                        El video del candidato <strong>{candidateName}</strong> fue encontrado exitosamente en Azure Blob Storage.
                      </Alert>
                    </Stack>
                  </CardContent>
                </Card>
              ) : null}
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PsychologyIcon sx={{ fontSize: 32, color: 'secondary.main', mr: 1.5 }} />
                <Typography variant="h5" sx={{ fontWeight: 600, color: 'secondary.main' }}>
                  Analisis Emocional
                </Typography>
              </Box>
              
              {emotionsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : emotionsError ? (
                <Alert 
                  severity="info" 
                  icon={<VideoLibraryIcon />}
                  action={
                    <Button 
                      color="inherit" 
                      size="small"
                      onClick={async () => {
                        const videos = await sentimentService.listVideos();
                        console.log('Videos disponibles:', videos);
                        alert('Videos disponibles en consola (F12)');
                      }}
                    >
                      Ver Videos
                    </Button>
                  }
                >
                  {emotionsError}
                </Alert>
              ) : emotions ? (
                <Box>
                  {emotions.video_info && (
                    <Card sx={{ mb: 3, bgcolor: 'background.default' }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                          <VideoLibraryIcon sx={{ color: 'primary.main' }} />
                          <Typography variant="body2" color="text.secondary">
                            Video: <strong>{emotions.video_info.name}</strong>
                          </Typography>
                          {emotions.video_info.duration && (
                            <Chip 
                              label={`Duracion: ${emotions.video_info.duration}`} 
                              size="small" 
                              variant="outlined"
                            />
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  )}
                  
                  <Grid container spacing={2}>
                    {emotions.emotions && Object.entries(emotions.emotions).map(([emotion, data]) => (
                      <Grid item xs={12} sm={6} md={4} key={emotion}>
                        <EmotionCard 
                          emotion={emotion}
                          value={data.percentage || data.value || 0}
                          duration={data.duration}
                        />
                      </Grid>
                    ))}
                  </Grid>
                  
                  {emotions.dominant_emotion && (
                    <Card sx={{ mt: 3, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                      <CardContent>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                          Emocion Dominante
                        </Typography>
                        <Typography variant="body1">
                          El candidato mostro principalmente <strong>{emotions.dominant_emotion}</strong> durante la entrevista
                        </Typography>
                      </CardContent>
                    </Card>
                  )}
                </Box>
              ) : null}
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PsychologyIcon sx={{ fontSize: 32, color: 'info.main', mr: 1.5 }} />
                <Typography variant="h5" sx={{ fontWeight: 600, color: 'info.main' }}>
                  Analisis de Sentimientos
                </Typography>
              </Box>
              
              {sentimentsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : sentimentsError ? (
                <Alert severity="info">
                  {sentimentsError}
                </Alert>
              ) : sentiments ? (
                <Box>
                  {sentiments.video_info && (
                    <Card sx={{ mb: 3, bgcolor: 'background.default' }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                          <VideoLibraryIcon sx={{ color: 'primary.main' }} />
                          <Typography variant="body2" color="text.secondary">
                            Analisis de sentimientos del video: <strong>{sentiments.video_info.name}</strong>
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  )}
                  
                  <Grid container spacing={2}>
                    {sentiments.sentiments && Object.entries(sentiments.sentiments).map(([sentiment, data]) => (
                      <Grid item xs={12} sm={6} md={3} key={sentiment}>
                        <SentimentCard 
                          sentiment={sentiment}
                          value={data.percentage || data.value || 0}
                          duration={data.duration}
                        />
                      </Grid>
                    ))}
                  </Grid>
                  
                  {sentiments.dominant_sentiment && (
                    <Card sx={{ mt: 3, bgcolor: 'info.light', color: 'info.contrastText' }}>
                      <CardContent>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                          Sentimiento Dominante
                        </Typography>
                        <Typography variant="body1">
                          Durante la entrevista, el candidato mostro principalmente un sentimiento <strong>{sentiments.dominant_sentiment}</strong>
                        </Typography>
                      </CardContent>
                    </Card>
                  )}
                </Box>
              ) : null}
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ mb: 4 }}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ children }) => (
                    <Typography variant="h5" sx={{ fontWeight: 600, mb: 2, mt: 3, color: 'primary.main' }}>
                      {children}
                    </Typography>
                  ),
                  h2: ({ children }) => (
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5, mt: 2 }}>
                      {children}
                    </Typography>
                  ),
                  h3: ({ children }) => (
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1, mt: 1.5 }}>
                      {children}
                    </Typography>
                  ),
                  p: ({ children }) => (
                    <Typography variant="body1" sx={{ mb: 1.5, lineHeight: 1.7 }}>
                      {children}
                    </Typography>
                  ),
                  ul: ({ children }) => (
                    <Box component="ul" sx={{ pl: 3, my: 1.5 }}>
                      {children}
                    </Box>
                  ),
                  ol: ({ children }) => (
                    <Box component="ol" sx={{ pl: 3, my: 1.5 }}>
                      {children}
                    </Box>
                  ),
                  li: ({ children }) => (
                    <Typography component="li" variant="body1" sx={{ mb: 0.75 }}>
                      {children}
                    </Typography>
                  ),
                  strong: ({ children }) => (
                    <Typography component="span" sx={{ fontWeight: 700 }}>
                      {children}
                    </Typography>
                  ),
                  em: ({ children }) => (
                    <Typography component="span" sx={{ fontStyle: 'italic' }}>
                      {children}
                    </Typography>
                  ),
                  code: ({ inline, children }) =>
                    inline ? (
                      <Typography
                        component="code"
                        sx={{
                          bgcolor: 'grey.100',
                          px: 0.75,
                          py: 0.25,
                          borderRadius: 0.5,
                          fontFamily: 'monospace',
                          fontSize: '0.9rem',
                        }}
                      >
                        {children}
                      </Typography>
                    ) : (
                      <Box
                        component="pre"
                        sx={{
                          bgcolor: 'grey.100',
                          p: 2,
                          borderRadius: 1,
                          overflow: 'auto',
                          my: 2,
                        }}
                      >
                        <code
                          style={{
                            fontFamily: 'monospace',
                            fontSize: '0.875rem',
                          }}
                        >
                          {children}
                        </code>
                      </Box>
                    ),
                }}
              >
                {cvData.content}
              </ReactMarkdown>
            </Box>

            {cvData.sources && cvData.sources.length > 0 && (
              <Box sx={{ mt: 4, p: 3, bgcolor: 'grey.50', borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center' }}>
                  <DescriptionIcon sx={{ mr: 1 }} />
                  Fuentes del CV
                </Typography>
                <Stack spacing={1}>
                  {cvData.sources.slice(0, 5).map((source, index) => (
                    <Box 
                      key={index}
                      sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 1,
                        p: 1,
                        bgcolor: 'white',
                        borderRadius: 1,
                      }}
                    >
                      <Chip 
                        label={`Pagina ${source.page}`} 
                        size="small" 
                        color="primary" 
                        variant="outlined"
                      />
                      <Typography variant="body2" sx={{ flex: 1 }}>
                        {source.document}
                      </Typography>
                      <Chip 
                        label={`${(source.relevance * 100).toFixed(0)}%`}
                        size="small"
                        color="success"
                        variant="outlined"
                      />
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}
          </Paper>
        ) : null}
      </Container>
    </Box>
  );
}

export default CVDetail;
