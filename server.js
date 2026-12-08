/**
 * Aura Perfumada — servidor (backend)
 * Express: publica o site (pasta public/) e entrega o catálogo pela API.
 */
require('dotenv').config();

const path = require('path');
const express = require('express');
const { CATALOGO } = require('./public/catalogo');

// ---------------------------------------------------------------------------
// Configuração (variáveis de ambiente)
// ---------------------------------------------------------------------------
const PORT = Number(process.env.PORT) || 3000;
const BUSINESS_NAME = process.env.BUSINESS_NAME || 'Aura Perfumada';
const WHATSAPP = String(process.env.WHATSAPP || '5513976052211').replace(/\D/g, '');
const WHATSAPP_EXIBICAO = process.env.WHATSAPP_EXIBICAO || '(13) 97605-2211';
const INSTAGRAM = (process.env.INSTAGRAM || '').replace(/^@/, '');
const PUBLIC_DIR = path.join(__dirname, 'public');

if (!/^\d{12,13}$/.test(WHATSAPP)) {
  console.warn('[AVISO] WHATSAPP parece inválido. Use DDI + DDD + número, só dígitos (ex.: 5513976052211).');
}

// O catálogo vem de public/catalogo.js. Editou? Reinicie o servidor (ou use npm run dev).

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
const app = express();
app.disable('x-powered-by');

// Cabeçalhos básicos de segurança
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Página inicial
app.get(['/', '/index.html'], (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// Arquivos do site (css, js, imagens). Só a pasta public/ fica acessível.
app.use(express.static(PUBLIC_DIR, {
  index: false,
  maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
}));

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------
app.get('/api/config', (req, res) => {
  res.json({
    nome: BUSINESS_NAME,
    whatsapp: WHATSAPP,
    whatsappExibicao: WHATSAPP_EXIBICAO,
    instagram: INSTAGRAM,
  });
});

app.get('/api/catalogo', (req, res) => {
  res.json(CATALOGO);
});

// ---------------------------------------------------------------------------
// Erros
// ---------------------------------------------------------------------------
app.use('/api', (req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));
app.use((req, res) => res.status(404).type('text').send('Página não encontrada.'));
app.use((err, req, res, next) => {
  console.error('[ERRO]', err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

app.listen(PORT, () => {
  console.log(`\n✨ ${BUSINESS_NAME} rodando em http://localhost:${PORT}`);
  console.log(`   ${CATALOGO.produtos.length} produtos no catálogo · WhatsApp ${WHATSAPP_EXIBICAO}\n`);
});
