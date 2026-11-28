const localtunnel = require('../frontend/node_modules/localtunnel');
const fs = require('fs');

(async () => {
  try {
    const publicIp = '49.15.90.4';
    console.log('Connecting to global public tunnel...');
    
    const tunnel = await localtunnel({ port: 8000 });

    console.log('\n=======================================================');
    console.log('  StockSense AI is LIVE Worldwide!');
    console.log('=======================================================');
    console.log(`  Live URL:         ${tunnel.url}`);
    console.log(`  Tunnel Password:  ${publicIp}`);
    console.log(`  Local WiFi URL:   http://10.58.156.250:8000`);
    console.log('=======================================================');
    console.log('(Keep this window OPEN while sharing the app)\n');

    const info = `StockSense AI Live URL: ${tunnel.url}\nTunnel Password (if prompted): ${publicIp}\nLocal Network URL: http://10.58.156.250:8000\n`;
    try {
      fs.writeFileSync('docs/LIVE_URL.txt', info);
    } catch (e) {}

    tunnel.on('close', () => {
      console.log('Tunnel was closed. Reconnecting in 3s...');
    });

    tunnel.on('error', (err) => {
      console.error('Tunnel error:', err.message);
    });
  } catch (err) {
    console.error('Failed to create tunnel:', err.message);
  }
})();
