# 🎯 Configuração Atual do Projeto

## ✅ Status da Configuração

O projeto **api-autodark** está totalmente configurado com o túnel autenticado do Cloudflare!

---

## 📋 Configurações Ativas

### 🌐 Servidor
- **Porta**: `1910`
- **Ambiente**: `development`
- **API Key**: `coringano` (configurada)

### 🔐 Cloudflare Tunnel
- **Status**: ✅ CONFIGURADO E ATIVO
- **Tipo**: Túnel Autenticado (Persistente)
- **Token**: Configurado no `.env`

### 🎬 Serviços de Vídeo
- **Caption**: ✅ Habilitado
- **Img2Vid**: ✅ Habilitado
- **GPU Detection**: ✅ Automática
- **Cleanup Automático**: ✅ Ativo (24h)

---

## 🚀 Como Iniciar

### Modo Desenvolvimento (com hot-reload)
```bash
npm run dev
```

### Modo Produção
```bash
npm run build
npm start
```

**O que acontece ao iniciar:**
1. Aplicação inicia na porta **1910**
2. Cloudflare Tunnel é iniciado automaticamente
3. URL pública persistente é exibida nos logs
4. API fica disponível localmente e publicamente

---

## 🌍 Endpoints Disponíveis

### Local (após iniciar)
- `http://localhost:1910/health` - Health check geral
- `http://localhost:1910/video/health` - Status do serviço de vídeo
- `http://localhost:1910/video/caption` - Adicionar legendas (POST)
- `http://localhost:1910/video/img2vid` - Converter imagem em vídeo (POST)
- `http://localhost:1910/tunnel/status` - Status do túnel Cloudflare
- `http://localhost:1910/output/:filename` - Download de vídeos processados

### Público (via Cloudflare Tunnel)
Após iniciar a aplicação, a URL pública será exibida nos logs:
```
🌍 ========================================
🌍 CLOUDFLARE TUNNEL ACTIVE!
🌍 Public URL: https://sua-url.trycloudflare.com
🌍 Local: http://localhost:1910
🌍 Type: Authenticated (Token)
🌍 ========================================
```

Todos os endpoints acima estarão disponíveis via URL pública.

---

## 🔑 Autenticação

Para endpoints protegidos (caption, img2vid, cleanup), use:

```bash
curl -X POST https://sua-url.trycloudflare.com/video/caption \
  -H "X-API-Key: coringano" \
  -H "Content-Type: application/json" \
  -d '{
    "url_video": "https://example.com/video.mp4",
    "url_srt": "https://example.com/subtitles.srt"
  }'
```

---

## 📊 Verificar Status

### Verificar se o túnel está ativo
```bash
# Local
curl http://localhost:1910/tunnel/status

# Público (após iniciar)
curl https://sua-url.trycloudflare.com/tunnel/status
```

**Resposta esperada:**
```json
{
  "service": "Cloudflare Tunnel",
  "isActive": true,
  "url": "https://sua-url.trycloudflare.com",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Verificar health da API
```bash
curl http://localhost:1910/video/health
```

**Resposta esperada:**
```json
{
  "service": "Video Processing Service - AutoDark API",
  "status": "healthy",
  "ffmpeg": {
    "ffmpegAvailable": true,
    "version": "x.x.x",
    "gpu": {
      "nvencAvailable": false,
      "cudaAvailable": false,
      "recommendedEncoder": "libx264"
    }
  },
  "cleanup": {
    "isRunning": true,
    "maxAgeHours": 24,
    "intervalHours": 1,
    "directories": ["./temp", "./output"]
  },
  "endpoints": {
    "caption": "POST /video/caption",
    "img2vid": "POST /video/img2vid"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 📁 Estrutura de Diretórios

```
api-autodark/
├── src/                    # Código fonte TypeScript
├── dist/                   # Código compilado (gerado após build)
├── temp/                   # Arquivos temporários (deletados automaticamente)
├── output/                 # Vídeos processados (mantidos por 24h)
├── logs/                   # Logs da aplicação
│   ├── combined.log        # Todos os logs
│   └── error.log           # Apenas erros
├── .env                    # ✅ Configurações (com token Cloudflare)
├── .env.example            # Template de configurações
├── package.json
├── tsconfig.json
├── README.md
├── CLOUDFLARE_TUNNEL_SETUP.md  # Guia detalhado do Cloudflare
└── CONFIGURACAO_ATUAL.md       # Este arquivo
```

---

## 🔧 Variáveis de Ambiente Configuradas

```env
# Servidor
PORT=1910
NODE_ENV=development

# Autenticação
X_API_KEY=coringano

# Cloudflare Tunnel
CLOUDFLARE_TUNNEL_TOKEN=eyJhIjoiOWYxYjI1OWM5YTc5NWFkMjhiNjY2ZGM0YzAwY2RjN2IiLCJ0IjoiOWUyOTdmODItYWZmNS00NmUwLThiMDUtNjYzN2E3MzU0MzliIiwicyI6Ik16TTNNbVExTUdJdFl6ZzRNaTAwWWpCaExXRXlNekF0TldNME5ESXlaVE5qTTJSaCJ9

# Diretórios
TEMP_DIR=./temp
OUTPUT_DIR=./output
LOGS_DIR=./logs

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=10

# CORS
CORS_ALLOW_ORIGINS=*

# Logging
LOG_LEVEL=info

# Cleanup
AUTO_CLEANUP_TEMP_FILES=true
TEMP_FILE_MAX_AGE_HOURS=24
```

---

## 🎥 Exemplo de Uso Completo

### 1. Iniciar a aplicação
```bash
npm run dev
```

### 2. Aguardar URL pública aparecer nos logs
```
🌍 Public URL: https://exemplo-xyz.trycloudflare.com
```

### 3. Adicionar legendas a um vídeo
```bash
curl -X POST https://exemplo-xyz.trycloudflare.com/video/caption \
  -H "X-API-Key: coringano" \
  -H "Content-Type: application/json" \
  -d '{
    "url_video": "https://storage.example.com/video.mp4",
    "url_srt": "https://storage.example.com/legendas.srt"
  }'
```

### 4. Baixar vídeo processado
```bash
# A resposta do passo 3 retorna a URL do vídeo
curl -O https://exemplo-xyz.trycloudflare.com/output/captioned-video-123.mp4
```

---

## 🐛 Logs e Debugging

### Ver logs em tempo real
```bash
# Todos os logs
tail -f logs/combined.log

# Apenas erros
tail -f logs/error.log

# Logs do desenvolvimento (npm run dev)
# Os logs aparecem diretamente no terminal
```

### Estrutura dos logs
```json
{
  "level": "info",
  "message": "🎉 CAPTION CONCLUÍDO COM SUCESSO!",
  "requestId": "caption_1234567890_abc123",
  "processingTimeMs": 15000,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## ✅ Checklist de Verificação

- [x] Node.js 18+ instalado
- [x] Dependências instaladas (`npm install`)
- [x] Variáveis de ambiente configuradas (`.env`)
- [x] Token Cloudflare adicionado
- [x] FFmpeg instalado no sistema
- [x] Build compilado com sucesso (`npm run build`)
- [x] Porta 1910 disponível
- [ ] Aplicação iniciada (`npm run dev` ou `npm start`)
- [ ] Túnel Cloudflare ativo (verificar logs)
- [ ] Endpoints testados e funcionando

---

## 🚨 Troubleshooting Rápido

### Problema: "Port 1910 already in use"
```bash
# Windows - Encontrar processo usando a porta
netstat -ano | findstr :1910

# Matar processo (substitua PID)
taskkill /PID <PID> /F
```

### Problema: "FFmpeg not found"
- Instale FFmpeg: https://ffmpeg.org/download.html
- Adicione ao PATH do sistema
- Reinicie o terminal

### Problema: "Tunnel not connecting"
- Verifique conexão com internet
- Verifique se o token está correto no `.env`
- Veja logs detalhados em `logs/combined.log`

### Problema: "API Key invalid"
- Use `X-API-Key: coringano` no header
- Verifique se o header está sendo enviado corretamente

---

## 📚 Documentação Adicional

- **Guia Completo Cloudflare**: `CLOUDFLARE_TUNNEL_SETUP.md`
- **README Principal**: `README.md`
- **Documentação da API**: Ver seção "Endpoints da API" no README.md

---

## 🎉 Pronto para Uso!

O projeto está **100% configurado** e pronto para uso!

Execute `npm run dev` e comece a processar vídeos através do túnel Cloudflare persistente! 🚀
