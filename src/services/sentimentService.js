import axios from 'axios';

const SENTIMENT_API_URL = 'https://rag-sentiment-agent.politeplant-2a1fa0f1.eastus2.azurecontainerapps.io/api';
const BLOB_STORAGE_API = `${SENTIMENT_API_URL}/blob-storage`;
const VIDEO_INDEXER_API = `${SENTIMENT_API_URL}/video-indexer`;

/**
 * Servicio para consumir el API de análisis de sentimientos
 */
const sentimentService = {
  /**
   * Lista todos los videos disponibles en Blob Storage
   */
  async listBlobVideos() {
    try {
      console.log('=== LISTANDO VIDEOS EN BLOB STORAGE ===');
      const url = `${BLOB_STORAGE_API}/videos`;
      console.log('Request URL:', url);
      
      const response = await axios.get(url);
      
      console.log('=== RESPUESTA BLOB STORAGE ===');
      console.log('Response data:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('=== ERROR LISTANDO BLOB VIDEOS ===');
      console.error('Error completo:', error);
      console.error('Response:', error.response?.data);
      console.error('Status:', error.response?.status);
      throw error;
    }
  },

  /**
   * Obtiene la URL de descarga de un video específico del Blob Storage
   * @param {string} videoName - Nombre del archivo de video
   * @param {number} expiryHours - Horas de validez del SAS token (default: 24)
   */
  async getVideoUrl(videoName, expiryHours = 24) {
    try {
      console.log('=== OBTENIENDO URL DE VIDEO ===');
      console.log('Video name:', videoName);
      console.log('Expiry hours:', expiryHours);
      
      const url = `${BLOB_STORAGE_API}/videos/${videoName}`;
      console.log('Request URL:', url);
      
      const response = await axios.get(url, {
        params: { url_only: true, expiry_hours: expiryHours }
      });
      
      console.log('=== RESPUESTA DE BLOB STORAGE ===');
      console.log('Response data:', response.data);
      console.log('Tipo de response.data:', typeof response.data);
      console.log('Es string?', typeof response.data === 'string');
      console.log('Tiene propiedad download_url?', response.data.download_url);
      console.log('Tiene propiedad url?', response.data.url);
      
      // Extraer la URL correctamente - el API retorna un objeto con download_url
      let videoUrl;
      if (typeof response.data === 'string') {
        videoUrl = response.data;
      } else if (response.data.download_url) {
        // El API retorna { download_url: "...", metadata: {...}, ... }
        videoUrl = response.data.download_url;
      } else if (response.data.url) {
        videoUrl = response.data.url;
      } else {
        console.error('No se pudo extraer URL del response:', response.data);
        throw new Error('No se encontro URL en la respuesta del servidor');
      }
      
      console.log('Video URL extraida:', videoUrl);
      console.log('Tipo final:', typeof videoUrl);
      
      return videoUrl;
    } catch (error) {
      console.error('=== ERROR OBTENIENDO VIDEO URL ===');
      console.error('Error completo:', error);
      console.error('Response:', error.response?.data);
      console.error('Status:', error.response?.status);
      throw error;
    }
  },

  /**
   * Lista todos los videos disponibles en Video Indexer
   */
  async listVideos() {
    try {
      const response = await axios.get(`${VIDEO_INDEXER_API}/videos`);
      return response.data;
    } catch (error) {
      console.error('Error listing videos:', error);
      throw error;
    }
  },

  /**
   * Obtiene el análisis de emociones de un video específico
   * @param {string} videoId - ID del video en Video Indexer
   */
  async getVideoEmotions(videoId) {
    try {
      console.log('=== LLAMANDO API DE EMOCIONES ===');
      console.log('Video ID:', videoId);
      console.log('URL completa:', `${VIDEO_INDEXER_API}/videos/${videoId}/emotions`);
      
      const response = await axios.get(`${VIDEO_INDEXER_API}/videos/${videoId}/emotions`);
      
      console.log('=== RESPUESTA API EMOCIONES ===');
      console.log('Status:', response.status);
      console.log('Data:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('=== ERROR EN API EMOCIONES ===');
      console.error('Error completo:', error);
      console.error('Response:', error.response?.data);
      console.error('Status:', error.response?.status);
      throw error;
    }
  },

  /**
   * Obtiene el análisis de sentimientos de un video específico
   * @param {string} videoId - ID del video en Video Indexer
   */
  async getVideoSentiments(videoId) {
    try {
      console.log('=== LLAMANDO API DE SENTIMIENTOS ===');
      console.log('Video ID:', videoId);
      console.log('URL completa:', `${VIDEO_INDEXER_API}/videos/${videoId}/sentiments`);
      
      const response = await axios.get(`${VIDEO_INDEXER_API}/videos/${videoId}/sentiments`);
      
      console.log('=== RESPUESTA API SENTIMIENTOS ===');
      console.log('Status:', response.status);
      console.log('Data:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('=== ERROR EN API SENTIMIENTOS ===');
      console.error('Error completo:', error);
      console.error('Response:', error.response?.data);
      console.error('Status:', error.response?.status);
      throw error;
    }
  },

  /**
   * Obtiene el resumen completo de un video (emociones + sentimientos + transcripción)
   * @param {string} videoId - ID del video en Video Indexer
   */
  async getVideoSummary(videoId) {
    try {
      const response = await axios.get(`${VIDEO_INDEXER_API}/videos/${videoId}/summary`);
      return response.data;
    } catch (error) {
      console.error('Error getting video summary:', error);
      throw error;
    }
  },

  /**
   * Busca un video en Blob Storage por nombre de candidato
   * @param {string} candidateName - Nombre del candidato
   * @returns {Promise<Object|null>} Video encontrado con URL o null
   */
  async findBlobVideoByName(candidateName) {
    try {
      const response = await this.listBlobVideos();
      console.log('Videos en Blob Storage:', response);
      
      const videosList = response.videos || response.results || response;
      
      if (!Array.isArray(videosList)) {
        console.error('La respuesta no contiene un array de videos:', response);
        return null;
      }
      
      const normalizedName = candidateName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '');
      
      console.log('Buscando video para:', candidateName, 'normalizado:', normalizedName);
      
      const video = videosList.find(v => {
        const videoName = (v.name || v)
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/\s+/g, '')
          .replace('.mp4', '');
        
        console.log('  Comparando con:', v.name || v, 'normalizado:', videoName);
        
        const match = videoName.includes(normalizedName) || normalizedName.includes(videoName);
        
        if (match) {
          console.log('Video en Blob encontrado!');
        }
        
        return match;
      });
      
      if (!video) {
        console.warn('No se encontro video en Blob para:', candidateName);
        console.log('Videos disponibles:', videosList.map(v => v.name || v));
        return null;
      }
      
      const videoName = video.name || video;
      console.log('Obteniendo URL para:', videoName);
      const videoUrl = await this.getVideoUrl(videoName);
      
      console.log('=== RESULTADO FINAL ===');
      console.log('Tipo de videoUrl:', typeof videoUrl);
      console.log('videoUrl es objeto?', typeof videoUrl === 'object');
      console.log('videoUrl:', videoUrl);
      
      // Asegurar que retornamos un string, no un objeto
      const finalUrl = typeof videoUrl === 'string' ? videoUrl : (videoUrl.url || JSON.stringify(videoUrl));
      console.log('URL final (string):', finalUrl);
      
      return {
        name: videoName,
        url: finalUrl
      };
      
    } catch (error) {
      console.error('Error finding blob video by name:', error);
      return null;
    }
  },

  /**
   * Busca el video de una persona por nombre de archivo
   * @param {string} candidateName - Nombre del candidato (ej: "Hv Sánchez Ortega José Francisco (1)")
   * @returns {Promise<Object|null>} Video encontrado o null
   */
  async findVideoByName(candidateName) {
    try {
      const response = await this.listVideos();
      console.log('=== VIDEOS DISPONIBLES EN VIDEO INDEXER ===');
      console.log('Response completo:', response);
      
      // El API retorna { videos: [...] } no { results: [...] }
      const videosList = response.videos || response.results || response;
      
      if (!Array.isArray(videosList)) {
        console.error('La respuesta no contiene un array de videos:', response);
        return null;
      }
      
      // Función auxiliar para normalizar y extraer palabras clave
      const extractKeywords = (text) => {
        return text
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '') // Quitar acentos
          .replace(/[^\w\s]/g, ' ') // Quitar puntuación
          .split(/\s+/)
          .filter(word => 
            word.length > 2 && // Al menos 3 caracteres
            !['hv', 'cv', 'llamada', 'con', 'grabacion', 'reunion', 'the', 'and'].includes(word) // Ignorar palabras comunes
          );
      };
      
      const candidateKeywords = extractKeywords(candidateName);
      console.log('Palabras clave del candidato:', candidateKeywords);
      
      // Buscar video que tenga al menos 2 palabras del nombre en común
      const video = videosList.find(v => {
        const videoKeywords = extractKeywords(v.name || '');
        console.log('  Video:', v.name);
        console.log('  Palabras video:', videoKeywords);
        
        // Contar cuántas palabras coinciden
        const matches = candidateKeywords.filter(keyword => 
          videoKeywords.some(vk => vk === keyword || vk.includes(keyword) || keyword.includes(vk))
        );
        
        console.log('  Coincidencias:', matches);
        
        // Match si hay al menos 2 palabras en común
        const isMatch = matches.length >= 2;
        
        if (isMatch) {
          console.log('=== MATCH ENCONTRADO ===', v.name, 'con', matches.length, 'palabras');
        }
        
        return isMatch;
      });
      
      if (!video) {
        console.warn('No se encontro video para:', candidateName);
        console.log('Videos disponibles:', videosList.map(v => v.name));
      }
      
      return video || null;
    } catch (error) {
      console.error('Error finding video by name:', error);
      return null;
    }
  },

  /**
   * Obtiene las emociones de un candidato por su nombre
   * @param {string} candidateName - Nombre del candidato
   * @returns {Promise<Object|null>} Emociones o null si no se encuentra
   */
  async getEmotionsByName(candidateName) {
    try {
      console.log('=== OBTENIENDO EMOCIONES PARA:', candidateName, '===');
      
      const video = await this.findVideoByName(candidateName);
      
      if (!video) {
        console.warn('No se encontro video para:', candidateName);
        return null;
      }
      
      console.log('✅ Video encontrado:', video.name, '| ID:', video.id);
      
      const emotions = await this.getVideoEmotions(video.id);
      
      console.log('🎭 Emociones obtenidas:', emotions);
      
      return emotions;
    } catch (error) {
      console.error('❌ Error getting emotions by name:', error);
      return null;
    }
  }
};

export default sentimentService;
