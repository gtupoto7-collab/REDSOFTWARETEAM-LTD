const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3353;
const LEADS_FILE = path.join(__dirname, 'leads.json');
const BASE_URL = (process.env.SITE_URL || 'https://redsoftwareteam-ltd.onrender.com').replace(/\/+$/, '');

const SEO_ROUTES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/uslugi-saitove', priority: '0.9', changefreq: 'weekly' },
  { path: '/botove-i-avtomatizaciya', priority: '0.9', changefreq: 'weekly' },
  { path: '/prilozheniya-i-ai', priority: '0.9', changefreq: 'weekly' }
];

app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: true, limit: '64kb' }));
app.use(express.static(__dirname));

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'RED SOFTWARE TEAM LTD',
    port: Number(PORT),
    uptimeSec: Math.floor(process.uptime())
  });
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain; charset=utf-8').send([
    'User-agent: *',
    'Allow: /',
    `Sitemap: ${BASE_URL}/sitemap.xml`
  ].join('\n'));
});

app.get('/sitemap.xml', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const urlsXml = SEO_ROUTES.map((r) => `  <url>
    <loc>${BASE_URL}${r.path === '/' ? '/' : r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`).join('\n');

  res.type('application/xml; charset=utf-8').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`);
});

app.post('/api/inquiry', (req, res) => {
  const lead = {
    id: Date.now(),
    receivedAt: new Date().toISOString(),
    name: String(req.body.name || '').trim(),
    contact: String(req.body.contact || '').trim(),
    projectType: String(req.body.projectType || '').trim(),
    paymentPlan: String(req.body.paymentPlan || '').trim(),
    message: String(req.body.message || '').trim()
  };

  if (!lead.name || !lead.contact) {
    return res.status(400).json({ ok: false, error: 'Липсват име или контакт.' });
  }

  let leads = [];
  if (fs.existsSync(LEADS_FILE)) {
    try {
      leads = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf8'));
    } catch {
      leads = [];
    }
  }
  leads.unshift(lead);
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');

  return res.status(201).json({ ok: true, id: lead.id });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`RED SOFTWARE TEAM LTD server running on http://localhost:${PORT}`);
});
