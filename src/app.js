require('dotenv').config();
const express = require('express');
const cors = require('cors');

const apiRoutes = require('./routes/api');
const { buildAdminRouter } = require('./admin');

let appPromise;

async function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));

  const { admin, router: adminRouter } = await buildAdminRouter();
  app.use(admin.options.rootPath, adminRouter);

  app.use('/api', express.json(), express.urlencoded({ extended: true }), apiRoutes);

  app.get('/', (req, res) => {
    res.json({ message: 'Shookie API is running.' });
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  });

  return app;
}

function getApp() {
  if (!appPromise) {
    appPromise = createApp();
  }
  return appPromise;
}

if (require.main === module) {
  const PORT = process.env.PORT || 8000;
  getApp().then((app) => {
    app.listen(PORT, () => {
      console.log(`Shookie API jalan di http://localhost:${PORT}`);
      console.log(`Admin panel di http://localhost:${PORT}/admin`);
    });
  }).catch((err) => {
    console.error('Gagal start aplikasi:', err);
    process.exit(1);
  });
}

module.exports = getApp;