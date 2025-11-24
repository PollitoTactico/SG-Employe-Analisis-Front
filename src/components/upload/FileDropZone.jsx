import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  LinearProgress,
  IconButton,
  Chip,
  Alert,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import documentService from '../../services/documentService';

function FileDropZone({ onUploadComplete, onClose }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const validateFile = (file) => {
    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    
    if (!validTypes.includes(file.type)) {
      setError('Solo se aceptan archivos PDF y Word (.doc, .docx)');
      return false;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB
      setError('El archivo no debe superar los 10MB');
      return false;
    }

    return true;
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setError(null);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  }, []);

  const handleChange = (e) => {
    e.preventDefault();
    setError(null);
    
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setError(null);
    setProgress(0);

    try {
      const result = await documentService.uploadDocument(selectedFile, setProgress);
      setSuccess(true);
      
      setTimeout(() => {
        if (onUploadComplete) {
          onUploadComplete(result);
        }
        handleClose();
      }, 2000);
    } catch (err) {
      setError(err.message);
      setUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setUploading(false);
    setProgress(0);
    setError(null);
    setSuccess(false);
    if (onClose) {
      onClose();
    }
  };

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        mb: 2,
        position: 'relative',
        border: dragActive ? '2px dashed #1976d2' : '2px dashed transparent',
        bgcolor: dragActive ? 'action.hover' : 'background.paper',
        transition: 'all 0.3s ease',
      }}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <IconButton
        size="small"
        onClick={handleClose}
        sx={{ position: 'absolute', top: 8, right: 8 }}
      >
        <CloseIcon />
      </IconButton>

      {!selectedFile ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            py: 4,
          }}
        >
          <CloudUploadIcon sx={{ fontSize: 64, color: 'primary.main', opacity: 0.7 }} />
          <Typography variant="h6" align="center">
            Arrastra un CV aquí o haz clic para seleccionar
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center">
            Formatos aceptados: PDF, Word (.doc, .docx)
          </Typography>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleChange}
            style={{ display: 'none' }}
            id="file-input"
          />
          <label htmlFor="file-input">
            <Chip
              label="Seleccionar archivo"
              component="span"
              clickable
              color="primary"
              sx={{ mt: 1 }}
            />
          </label>
        </Box>
      ) : (
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <InsertDriveFileIcon color="primary" />
            <Box sx={{ flex: 1 }}>
              <Typography variant="body1" noWrap>
                {selectedFile.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </Typography>
            </Box>
            {success && <CheckCircleIcon color="success" />}
          </Box>

          {uploading && (
            <Box sx={{ mb: 2 }}>
              <LinearProgress variant="determinate" value={progress} />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                Subiendo... {progress}%
              </Typography>
            </Box>
          )}

          {!uploading && !success && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Chip
                label="Subir CV"
                onClick={handleUpload}
                color="primary"
                clickable
              />
              <Chip
                label="Cancelar"
                onClick={() => setSelectedFile(null)}
                variant="outlined"
                clickable
              />
            </Box>
          )}

          {success && (
            <Alert severity="success" sx={{ mt: 2 }}>
              ¡CV subido correctamente! El sistema ya está procesando el documento.
            </Alert>
          )}
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
    </Paper>
  );
}

export default FileDropZone;
