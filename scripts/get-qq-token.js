const QQ_TOKEN_URL = process.env.QQ_TOKEN_URL || 'https://login.qqcatalyst.com/oauth/token';
const QQ_CLIENT_ID = process.env.QQCATALYST_CLIENT_ID || process.env.QQ_CLIENT_ID || '';
const QQ_CLIENT_SECRET = process.env.QQCATALYST_CLIENT_SECRET || process.env.QQ_CLIENT_SECRET || '';
const QQ_USERNAME = process.env.QQ_USERNAME || '';
const QQ_PASSWORD = process.env.QQ_PASSWORD || '';

console.log('Credentials check:', {
  QQ_CLIENT_ID: QQ_CLIENT_ID ? 'set' : 'MISSING',
  QQ_CLIENT_SECRET: QQ_CLIENT_SECRET ? 'set' : 'MISSING',
  QQ_USERNAME: QQ_USERNAME ? 'set' : 'MISSING',
  QQ_PASSWORD: QQ_PASSWORD ? 'set' : 'MISSING',
});

if (!QQ_CLIENT_ID || !QQ_CLIENT_SECRET) {
  console.error('Missing client credentials');
  process.exit(1);
}

const basicAuth = Buffer.from(`${QQ_CLIENT_ID}:${QQ_CLIENT_SECRET}`).toString('base64');
const grantType = QQ_USERNAME && QQ_PASSWORD ? 'password' : 'client_credentials';

const bodyParams = new URLSearchParams({ grant_type: grantType });
if (grantType === 'password') {
  bodyParams.append('username', QQ_USERNAME);
  bodyParams.append('password', QQ_PASSWORD);
}

console.log(`Using grant_type: ${grantType}`);

fetch(QQ_TOKEN_URL, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    Authorization: `Basic ${basicAuth}`,
  },
  body: bodyParams,
})
  .then(async (res) => {
    const text = await res.text();
    if (!res.ok) {
      console.error(`Token fetch failed: ${res.status} - ${text}`);
      process.exit(1);
    }
    const data = JSON.parse(text);
    console.log('Token response:', JSON.stringify(data, null, 2));
  })
  .catch((err) => {
    console.error('Token fetch error:', err.message);
    process.exit(1);
  });
