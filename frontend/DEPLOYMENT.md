# Deployment Instructions for Vercel

## Prerequisites

1. Make sure you have a Vercel account
2. Install Vercel CLI: `npm i -g vercel`

## Environment Setup

The frontend is configured to connect to the deployed backend at:
`https://videosharingbackend.icydesert-b17f8634.northeurope.azurecontainerapps.io`

### Option 1: Use the setup script

```bash
npm run setup-env
```

### Option 2: Manual setup

Create a `.env` file in the frontend directory:

```
REACT_APP_API_BASE_URL=https://videosharingbackend.icydesert-b17f8634.northeurope.azurecontainerapps.io
```

## Deploy to Vercel

### Method 1: Vercel CLI

```bash
cd frontend
vercel
```

Follow the prompts:

- Link to existing project or create new
- Choose the framework preset: "Create React App"
- Build command: `npm run build`
- Output directory: `build`
- Development command: `npm start`

### Method 2: Git Integration

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Vercel will automatically detect it's a React app
5. Set environment variables in Vercel dashboard:
   - `REACT_APP_API_BASE_URL` = `https://videosharingbackend.icydesert-b17f8634.northeurope.azurecontainerapps.io`

## Configuration Files

- `vercel.json`: Contains Vercel-specific configuration
- `.env`: Environment variables for local development
- `package.json`: Contains build scripts including `vercel-build`

## Testing the Deployment

1. Once deployed, visit your Vercel URL
2. Test the following features:
   - Home page loads and displays videos
   - User registration and login
   - Video upload (for creators)
   - Video playback
   - Comments and likes

## Troubleshooting

### CORS Issues

If you encounter CORS errors, make sure your backend allows requests from your Vercel domain. Update the backend CORS configuration to include your Vercel URL.

### Environment Variables

- Environment variables in Vercel must be prefixed with `REACT_APP_`
- Make sure the API URL doesn't have a trailing slash
- Check the Vercel dashboard's environment variables section

### Build Errors

- Make sure all dependencies are installed: `npm install`
- Test local build: `npm run build`
- Check for any TypeScript or ESLint errors
