# SG Employee Analysis - Frontend

Frontend application for Employee Analysis with Entra ID authentication using MSAL.

## 🔐 Domain Restriction

This application is configured to only allow users with email addresses from the following domains:
- `@emporium.site`
- `@sgconsulting.site`

Users from other domains will see an "Access Denied" message even after authenticating with Microsoft.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Azure AD (Entra ID) App Registration

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Entra ID

Create a `.env` file in the root directory with your Azure AD configuration:

```env
REACT_APP_CLIENT_ID=your-client-id
REACT_APP_TENANT_ID=your-tenant-id
REACT_APP_REDIRECT_URI=http://localhost:3000
REACT_APP_POST_LOGOUT_REDIRECT_URI=http://localhost:3000
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

### 3. Azure AD Setup

**📚 For detailed setup instructions, see:**
- **[MSAL_SETUP_GUIDE.md](./MSAL_SETUP_GUIDE.md)** - Complete MSAL and Azure configuration
- **[AZURE_AD_USER_MANAGEMENT.md](./AZURE_AD_USER_MANAGEMENT.md)** - How to manage users and domains

**Quick steps:**
1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to Microsoft Entra ID > App registrations
3. Create a new registration (see MSAL_SETUP_GUIDE.md for details)
4. Copy Client ID and Tenant ID to `.env` file
5. Configure users with allowed domains

### 4. Run the Application

```bash
npm start
```

Visit [http://localhost:3000](http://localhost:3000)

## Available Scripts

### `npm start`

Runs the app in development mode at [http://localhost:3000](http://localhost:3000)

### `npm test`

Launches the test runner in interactive watch mode.

### `npm run build`

Builds the app for production to the `build` folder.

## Project Structure

```
src/
├── apps/           # Application pages/modules
├── components/     # Reusable components
│   ├── auth/       # Authentication components (SignIn, ProtectedRoute)
│   └── layout/     # Layout components
├── config/         # Configuration files (authConfig.js)
├── services/       # API services
└── styles/         # Theme and global styles
```

## 🔒 Authentication Flow

This application uses Microsoft Authentication Library (MSAL) for Azure AD authentication:

1. User clicks "Sign In"
2. Redirected to Microsoft login page
3. After authentication, receives tokens
4. **Application validates user's email domain**
5. If domain is valid (`@emporium.site` or `@sgconsulting.site`):
   - ✅ User gains access to protected routes
6. If domain is NOT valid:
   - ❌ User sees "Access Denied" message
   - User can logout and try with different account

## 🎯 Domain Configuration

To modify the allowed domains, edit `src/config/authConfig.js`:

```javascript
export const ALLOWED_DOMAINS = [
  'emporium.site',
  'sgconsulting.site'
];
```

## Technologies

- React 18
- Material-UI (MUI)
- MSAL React (Azure AD authentication)
- Axios (HTTP client)
- React Router (Navigation)
- Framer Motion (Animations)

## 📚 Additional Documentation

- [MSAL Setup Guide](./MSAL_SETUP_GUIDE.md) - Complete Azure AD configuration
- [User Management Guide](./AZURE_AD_USER_MANAGEMENT.md) - Managing users and domains

## 🆘 Troubleshooting

### "AADSTS50011: Redirect URI mismatch"
- Verify redirect URI in Azure Portal matches `.env` configuration

### "Access Denied" after successful login
- Check that user's email domain is `@emporium.site` or `@sgconsulting.site`
- Verify user exists in your Azure AD

### Authentication not working
- Ensure `.env` file has correct Client ID and Tenant ID
- Check that app registration in Azure is configured correctly

For more troubleshooting, see [MSAL_SETUP_GUIDE.md](./MSAL_SETUP_GUIDE.md)
