// MSAL Configuration for Azure AD (Entra ID)
export const msalConfig = {
  auth: {
    clientId: process.env.REACT_APP_CLIENT_ID || '',
    authority: `https://login.microsoftonline.com/${process.env.REACT_APP_TENANT_ID}`,
    redirectUri: process.env.REACT_APP_REDIRECT_URI || 'http://localhost:3000',
    postLogoutRedirectUri: process.env.REACT_APP_POST_LOGOUT_REDIRECT_URI || 'http://localhost:3000',
  },
  cache: {
    cacheLocation: 'sessionStorage', // "sessionStorage" or "localStorage"
    storeAuthStateInCookie: false, // Set to true for IE 11 or Edge
  },
};

// Scopes for ID token to be used at Microsoft identity platform endpoints
export const loginRequest = {
  scopes: ['User.Read', 'openid', 'profile', 'email'],
};

// Scopes for access token to be used at API endpoints
export const tokenRequest = {
  scopes: ['api://your-api-client-id/access_as_user'], // Update with your API scope
};

// Dominios permitidos para autenticación
export const ALLOWED_DOMAINS = [
  'emporium.site',
  'sgconsulting.site'
];

/**
 * Valida si el email del usuario pertenece a uno de los dominios permitidos
 * @param {string} email - Email del usuario
 * @returns {boolean} - true si el dominio es válido, false en caso contrario
 */
export const isValidDomain = (email) => {
  if (!email) return false;
  const domain = email.split('@')[1]?.toLowerCase();
  return ALLOWED_DOMAINS.includes(domain);
};

/**
 * Obtiene el dominio de un email
 * @param {string} email - Email del usuario
 * @returns {string} - Dominio del email
 */
export const getDomainFromEmail = (email) => {
  if (!email) return '';
  return email.split('@')[1]?.toLowerCase() || '';
};
