import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'https://sg-agente-cvs.onrender.com/api';

class ChatService {
  constructor() {
    this.apiClient = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 120000, // 2 minutos para respuestas de IA
    });
  }

  /**
   * Envía un mensaje al chat y recibe una respuesta
   * @param {string} message - Mensaje del usuario
   * @param {Array} history - Historial de mensajes previos
   * @returns {Promise<string>} - Respuesta de la IA
   */
  async sendMessage(message, history = []) {
    try {
      const response = await this.apiClient.post('/v1/query', {
        query: message,
        chat_history: history.map(msg => ({
          role: msg.role,
          content: msg.content
        }))
      });

      return response.data.response || response.data.answer || response.data.message || 'No se recibió respuesta';
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      
      if (error.response) {
        // Error de respuesta del servidor
        throw new Error(error.response.data.error || 'Error al procesar la solicitud');
      } else if (error.request) {
        // Error de red
        throw new Error('No se pudo conectar con el servidor. Verifica tu conexión.');
      } else {
        // Otro tipo de error
        throw new Error('Error inesperado al enviar el mensaje');
      }
    }
  }

  /**
   * Verifica el estado del servicio
   * @returns {Promise<boolean>} - true si el servicio está disponible
   */
  async checkHealth() {
    try {
      const response = await this.apiClient.get('/health');
      return response.status === 200;
    } catch (error) {
      console.error('Error al verificar salud del servicio:', error);
      return false;
    }
  }
}

export default new ChatService();
