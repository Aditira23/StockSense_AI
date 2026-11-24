const localtunnel = require('../frontend/node_modules/localtunnel');
const fs = require('fs');
const https = require('https');

async function getPublicIP() {
  return new Promise((resolve) => {
    https.get('https://api.ipify.org', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data.trim()));
    }).on('error', () => resolve('Unknown'));
  });
}

(async () => {
  try {
    const publicIp = await getPublicIP();

    const tunnel = await localtunnel({ 
      port: 8000,
      subdomain: `stocksense-ai-${Math.floor(1000 + Math.random() * 9000)}`
    });

    console.log(`=======================================================`);
    console.log(`StockSense AI is LIVE!`);
    console.log(`Public Live URL: ${tunnel.url}`);
    console.log(`Tunnel Password (if asked): ${publicIp}`);
    console.log(`=======================================================`);

    const info = `StockSense AI Live URL: ${tunnel.url}\nTunnel Password (if prompted): ${publicIp}\nLocal Network URL: http://10.58.156.250:8000\n`;
    fs.writeFileSync('docs/LIVE_URL.txt', info);

    tunnel.on('close', () => {
      console.log('Tunnel was closed.');
    });

    tunnel.on('error', (err) => {
      console.error('Tunnel error:', err);
    });
  } catch (err) {
    console.error('Failed to create tunnel:', err);
  }
})();
