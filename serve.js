const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

// Serve static files from current directory
app.use(express.static(__dirname));

// Specific routes for HTML files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/index.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.get('/orders.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'orders.html'));
});

app.get('/bundles.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'bundles.html'));
});

app.get('/quality.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'quality.html'));
});

app.get('/reports.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'reports.html'));
});

// 404 handler
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
    console.log(`
    ╔══════════════════════════════════════════════════════════╗
    ║         GARMENT ERP FRONTEND                             ║
    ║                                                          ║
    ║     Server: http://localhost:${port}                        ║
    ║     Login: http://localhost:${port}/                        ║
    ║     Status: RUNNING                                      ║
    ╚══════════════════════════════════════════════════════════╝
    `);
});