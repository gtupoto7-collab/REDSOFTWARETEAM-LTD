const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3353;
const LEADS_FILE = path.join(__dirname, 'leads.json');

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
    return res.status(400).json({ ok: false, error: 'Lipsvat ime ili kontakt.' });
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
