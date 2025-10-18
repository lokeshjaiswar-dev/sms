const crypto = require('crypto');

// Generate secure random secret
const jwtSecret = crypto.randomBytes(32).toString('hex');
console.log('🔐 YOUR JWT SECRET:');
console.log(jwtSecret);
console.log('\n📋 COPY THIS TO YOUR .env FILE:');
console.log(`JWT_SECRET=${jwtSecret}`);