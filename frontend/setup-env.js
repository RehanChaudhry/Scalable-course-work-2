const fs = require('fs');
const path = require('path');

const envContent =
  'REACT_APP_API_BASE_URL=https://videosharingbackend.icydesert-b17f8634.northeurope.azurecontainerapps.io\n';

// Create .env file
fs.writeFileSync(path.join(__dirname, '.env'), envContent);

console.log('✅ .env file created successfully!');
console.log(
  'Backend API URL:',
  'https://videosharingbackend.icydesert-b17f8634.northeurope.azurecontainerapps.io'
);
