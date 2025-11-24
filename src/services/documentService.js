import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';

class DocumentService {
  constructor() {
    this.apiClient = axios.create({
      baseURL: API_BASE_URL,
      timeout: 300000, // 5 minutos para subida de archivos
    });
  }

  /**
   * Sube un documento PDF o Word al sistema
   * @param {File} file - Archivo a subir
   * @param {Function} onProgress - Callback para progreso de subida
   * @returns {Promise} - Respuesta del servidor
   */
  async uploadDocument(file, onProgress) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await this.apiClient.post('/v1/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percentCompleted);
          }
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error al subir documento:', error);
      
      if (error.response) {
        throw new Error(error.response.data.detail || 'Error al subir el documento');
      } else if (error.request) {
        throw new Error('No se pudo conectar con el servidor');
      } else {
        throw new Error('Error inesperado al subir el documento');
      }
    }
  }

  /**
   * Lista todos los documentos
   * @returns {Promise} - Lista de documentos
   */
  async listDocuments() {
    try {
      const response = await this.apiClient.get('/v1/documents');
      return response.data;
    } catch (error) {
      console.error('Error al listar documentos:', error);
      throw error;
    }
  }

  /**
   * Obtiene estadísticas del almacenamiento
   * @returns {Promise} - Estadísticas
   */
  async getStorageStats() {
    try {
      const response = await this.apiClient.get('/v1/storage/stats');
      return response.data;
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw error;
    }
  }
}

export default new DocumentService();
