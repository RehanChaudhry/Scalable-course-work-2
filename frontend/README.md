# Video Sharing Frontend

This is the frontend for the Video Sharing application built with React.

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
REACT_APP_API_BASE_URL=https://videosharingbackend.icydesert-b17f8634.northeurope.azurecontainerapps.io
```

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in development mode.
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### `npm run build`

Builds the app for production to the `build` folder.

### `npm test`

Launches the test runner in interactive watch mode.

## Deployment to Vercel

This app is configured for deployment to Vercel. The `vercel.json` file contains the necessary configuration.

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory
3. Follow the prompts to deploy

The environment variables are set in `vercel.json`, but you can also set them in the Vercel dashboard.

## API Configuration

The app is configured to use the deployed backend API. The API base URL is set through environment variables and handled by the `src/config/api.js` file.
