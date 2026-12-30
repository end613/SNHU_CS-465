// Create an account only on the local development server. No credentials are saved here.
const { randomBytes } = require('node:crypto');

async function register() {
  const name = 'Sam';
  const email = 'sam@example.com';
  const password = randomBytes(16).toString('hex');
  const response = await fetch('http://localhost:3001/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    redirect: 'error',
    body: JSON.stringify({ name, email, password })
  });
  if (response.status === 409) {
    throw new Error('The demo account already exists. Use its original password.');
  }
  if (response.status !== 201) {
    throw new Error(`Local registration returned HTTP ${response.status}.`);
  }
  console.log('Local demo email:', email);
  console.log('Temporary demo password:', password);
}

register().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
