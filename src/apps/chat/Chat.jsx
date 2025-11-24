import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Box,
  Container,
  Paper,
  TextField,
  IconButton,
  Typography,
  Avatar,
  Stack,
  AppBar,
  Toolbar,
  Skeleton,
  Alert,
  Snackbar,
  Button,
  Chip,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DescriptionIcon from '@mui/icons-material/Description';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import chatService from '../../services/chatService';
import FileDropZone from '../../components/upload/FileDropZone';

// Barra de carga animada
function ThinkingBar() {
  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 4,
        background: 'linear-gradient(90deg, #1976d2, #9c27b0, #1976d2)',
        backgroundSize: '200% 100%',
        animation: 'gradientShift 2s ease infinite',
        zIndex: 1300,
        '@keyframes gradientShift': {
          '0%': {
            backgroundPosition: '0% 50%',
          },
          '50%': {
            backgroundPosition: '100% 50%',
          },
          '100%': {
            backgroundPosition: '0% 50%',
          },
        },
      }}
    />
  );
}

// Componente de mensaje con skeleton loading y botones para ver CVs
function Message({ message, isLoading, onViewCV }) {
  const isUser = message.role === 'user';
  const navigate = useNavigate();

  // Función para extraer nombres de personas del mensaje
  const extractCandidateNames = (content) => {
    // Buscar patrones como "1. Nombre Apellido" o "**Nombre Apellido**"
    const patterns = [
      /\*\*(\d+\.\s+)?([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){1,3})\*\*/g,
      /^\d+\.\s+\*\*([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){1,3})\*\*/gm,
      /(?:^|\n)(?:\d+\.\s+)?([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){2,3})(?=\s*[-:]|\n|$)/gm,
    ];

    const names = new Set();
    patterns.forEach(pattern => {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        const name = (match[2] || match[1]).trim();
        // Filtrar palabras comunes que no son nombres
        if (name && 
            !name.match(/^(Experiencia|Habilidades|Educación|Certificaciones|Proyectos)$/i) &&
            name.length > 5 && 
            name.split(' ').length >= 2) {
          names.add(name);
        }
      }
    });

    return Array.from(names);
  };

  if (isLoading) {
    return (
      <Stack direction="row" spacing={2} sx={{ mb: 3 }} justifyContent="flex-start">
        <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
          <SmartToyIcon />
        </Avatar>
        <Box sx={{ flex: 1, maxWidth: '70%' }}>
          <Skeleton variant="text" width="60%" height={30} />
          <Skeleton variant="text" width="80%" height={30} />
          <Skeleton variant="text" width="40%" height={30} />
        </Box>
      </Stack>
    );
  }

  const candidateNames = !isUser ? extractCandidateNames(message.content) : [];

  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{
        mb: 3,
        justifyContent: isUser ? 'flex-end' : 'flex-start',
      }}
    >
      {!isUser && (
        <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
          <SmartToyIcon />
        </Avatar>
      )}
      <Box sx={{ maxWidth: '70%' }}>
        <Paper
          elevation={1}
          sx={{
            px: 3,
            py: 2,
            bgcolor: isUser ? 'primary.main' : 'background.paper',
            color: isUser ? 'white' : 'text.primary',
          }}
        >
        {isUser ? (
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
            {message.content}
          </Typography>
        ) : (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children }) => (
                <Typography variant="body1" sx={{ mb: 1 }}>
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
              ul: ({ children }) => (
                <Box component="ul" sx={{ pl: 2, my: 1 }}>
                  {children}
                </Box>
              ),
              ol: ({ children }) => (
                <Box component="ol" sx={{ pl: 2, my: 1 }}>
                  {children}
                </Box>
              ),
              li: ({ children }) => (
                <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                  {children}
                </Typography>
              ),
              code: ({ inline, children }) =>
                inline ? (
                  <Typography
                    component="code"
                    sx={{
                      bgcolor: 'grey.200',
                      px: 0.5,
                      py: 0.25,
                      borderRadius: 0.5,
                      fontFamily: 'monospace',
                      fontSize: '0.875rem',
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
                      my: 1,
                    }}
                  >
                    <Typography
                      component="code"
                      sx={{
                        fontFamily: 'monospace',
                        fontSize: '0.875rem',
                      }}
                    >
                      {children}
                    </Typography>
                  </Box>
                ),
              h1: ({ children }) => (
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 1, mt: 2 }}>
                  {children}
                </Typography>
              ),
              h2: ({ children }) => (
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, mt: 1.5 }}>
                  {children}
                </Typography>
              ),
              h3: ({ children }) => (
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1, mt: 1 }}>
                  {children}
                </Typography>
              ),
              blockquote: ({ children }) => (
                <Box
                  sx={{
                    borderLeft: '4px solid',
                    borderColor: 'primary.main',
                    pl: 2,
                    py: 0.5,
                    my: 1,
                    bgcolor: 'grey.50',
                  }}
                >
                  {children}
                </Box>
              ),
            }}
          >
            {message.content}
          </ReactMarkdown>
        )}
        </Paper>

        {/* Botones de "Ver CV" para candidatos detectados */}
        {!isUser && candidateNames.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
            {candidateNames.map((name, index) => (
              <Button
                key={index}
                size="small"
                variant="outlined"
                startIcon={<DescriptionIcon />}
                onClick={() => navigate(`/cv-detail?name=${encodeURIComponent(name)}`)}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '0.75rem',
                }}
              >
                Ver CV de {name}
              </Button>
            ))}
          </Box>
        )}
      </Box>
      {isUser && (
        <Avatar sx={{ bgcolor: 'secondary.main', width: 40, height: 40 }}>
          <PersonIcon />
        </Avatar>
      )}
    </Stack>
  );
}

export default function Chat() {
  const navigate = useNavigate();
  
  // Cargar mensajes desde localStorage o usar el mensaje inicial
  const [messages, setMessages] = useState(() => {
    const savedMessages = localStorage.getItem('chatMessages');
    if (savedMessages) {
      try {
        return JSON.parse(savedMessages);
      } catch (e) {
        console.error('Error al cargar mensajes guardados:', e);
      }
    }
    return [
      {
        role: 'assistant',
        content: '¡Hola! Soy tu asistente de análisis de empleados. ¿En qué puedo ayudarte hoy?',
      },
    ];
  });
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showUploadZone, setShowUploadZone] = useState(false);
  const messagesEndRef = useRef(null);

  // Guardar mensajes en localStorage cada vez que cambien
  useEffect(() => {
    localStorage.setItem('chatMessages', JSON.stringify(messages));
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleUploadComplete = (result) => {
    setShowUploadZone(false);
    // Agregar mensaje de confirmación
    const confirmMessage = {
      role: 'assistant',
      content: `✅ CV procesado exitosamente: **${result.filename || 'archivo'}**\n\nEl documento ha sido indexado y ya puedes hacer preguntas sobre él.`,
    };
    setMessages((prev) => [...prev, confirmMessage]);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      // Enviar mensaje al API
      const response = await chatService.sendMessage(
        userMessage.content,
        messages
      );

      const aiResponse = {
        role: 'assistant',
        content: response,
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (err) {
      setError(err.message || 'Error al obtener respuesta');
      // Agregar mensaje de error en el chat
      const errorMessage = {
        role: 'assistant',
        content: `❌ Error: ${err.message}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    const initialMessage = [
      {
        role: 'assistant',
        content: '¡Hola! Soy tu asistente de análisis de empleados. ¿En qué puedo ayudarte hoy?',
      },
    ];
    setMessages(initialMessage);
    localStorage.setItem('chatMessages', JSON.stringify(initialMessage));
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header eliminado - ahora usa el del MainLayout */}

      {/* Messages Container */}
      <Container
        maxWidth="md"
        sx={{
          flex: 1,
          overflowY: 'auto',
          py: 3,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* File Upload Zone */}
        {showUploadZone && (
          <FileDropZone 
            onUploadComplete={handleUploadComplete}
            onClose={() => setShowUploadZone(false)}
          />
        )}

        {messages.map((message, index) => (
          <Message key={index} message={message} isLoading={false} />
        ))}
        {isLoading && <Message message={{}} isLoading={true} />}
        <div ref={messagesEndRef} />
      </Container>

      {/* Input Area */}
      <Paper
        elevation={3}
        sx={{
          borderRadius: 0,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="md">
          <Stack direction="row" spacing={1} sx={{ py: 2, alignItems: 'center' }}>
            <IconButton
              color="primary"
              onClick={() => setShowUploadZone(!showUploadZone)}
              title="Subir CV"
              sx={{
                bgcolor: showUploadZone ? 'primary.light' : 'transparent',
              }}
            >
              <AttachFileIcon />
            </IconButton>
            <IconButton
              color="error"
              onClick={handleClearChat}
              title="Limpiar conversación"
              disabled={messages.length <= 1}
            >
              <DeleteSweepIcon />
            </IconButton>
            <TextField
              fullWidth
              multiline
              maxRows={4}
              placeholder="Escribe tu pregunta sobre análisis de empleados..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                },
              }}
            />
            <IconButton
              color="primary"
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                width: 56,
                height: 56,
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
                '&.Mui-disabled': {
                  bgcolor: 'action.disabledBackground',
                },
              }}
            >
              <SendIcon />
            </IconButton>
          </Stack>
        </Container>
      </Paper>

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      {/* Thinking Bar */}
      {isLoading && <ThinkingBar />}
    </Box>
  );
}
