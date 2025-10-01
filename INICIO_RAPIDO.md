# ⚡ Início Rápido - AutoDark API

## 🚀 3 Passos para Começar

### 1️⃣ Instalar Dependências (apenas primeira vez)
```bash
npm install
```

### 2️⃣ Compilar Projeto (apenas primeira vez ou após mudanças)
```bash
npm run build
```

### 3️⃣ Iniciar Aplicação
```bash
# Opção 1: Usar script helper (recomendado)
start.bat

# Opção 2: Comando direto (desenvolvimento com hot-reload)
npm run dev

# Opção 3: Produção
npm start
```

---

## 🌍 Após Iniciar

Aguarde alguns segundos e você verá nos logs:

```
🌍 ========================================
🌍 CLOUDFLARE TUNNEL ACTIVE!
🌍 Public URL: https://sua-url-unica.trycloudflare.com
🌍 Local: http://localhost:1910
🌍 Type: Authenticated (Token)
🌍 ========================================
```

**Pronto!** Sua API está:
- ✅ Rodando localmente em `http://localhost:1910`
- ✅ Acessível publicamente via URL do Cloudflare
- ✅ Protegida por API Key: `coringano`

---

## 🎯 Testar a API

### 1. Health Check (público, sem autenticação)
```bash
# Local
curl http://localhost:1910/health

# Público (use sua URL do Cloudflare)
curl https://sua-url-unica.trycloudflare.com/health
```

### 2. Adicionar Legendas a Vídeo
```bash
curl -X POST https://sua-url-unica.trycloudflare.com/video/caption \
  -H "X-API-Key: coringano" \
  -H "Content-Type: application/json" \
  -d '{
    "url_video": "https://example.com/video.mp4",
    "url_srt": "https://example.com/legendas.srt"
  }'
```

### 3. Converter Imagem em Vídeo
```bash
curl -X POST https://sua-url-unica.trycloudflare.com/video/img2vid \
  -H "X-API-Key: coringano" \
  -H "Content-Type: application/json" \
  -d '{
    "url_image": "https://example.com/imagem.jpg",
    "frame_rate": 24,
    "duration": 5.0
  }'
```

### 4. Verificar Status do Túnel
```bash
curl http://localhost:1910/tunnel/status
```

---

## 📋 Configurações Atuais

| Configuração | Valor |
|--------------|-------|
| Porta Local | 1910 |
| API Key | coringano |
| Cloudflare | ✅ Autenticado |
| GPU Detection | Automática |
| Cleanup | 24 horas |
| Ambiente | development |

---

## 🔧 Comandos Úteis

```bash
# Ver logs em tempo real
tail -f logs/combined.log

# Ver apenas erros
tail -f logs/error.log

# Limpar build e recompilar
npm run clean && npm run build

# Rodar testes
npm test

# Lint do código
npm run lint
```

---

## 📚 Documentação Completa

- **README.md** - Documentação principal da API
- **CONFIGURACAO_ATUAL.md** - Status e configurações atuais
- **CLOUDFLARE_TUNNEL_SETUP.md** - Guia detalhado do Cloudflare Tunnel

---

## 🆘 Problemas?

### Porta ocupada?
```bash
# Mude a porta no .env
PORT=3000

# Ou encontre o processo usando a porta
netstat -ano | findstr :1910
taskkill /PID <PID> /F
```

### FFmpeg não encontrado?
1. Baixe: https://ffmpeg.org/download.html
2. Adicione ao PATH
3. Reinicie o terminal
4. Teste: `ffmpeg -version`

### Token inválido?
Verifique se o token no `.env` está correto e completo (linha única, sem quebras).

---

## ✅ Checklist de Primeira Execução

- [x] Node.js 18+ instalado
- [x] FFmpeg instalado
- [x] Dependências instaladas (`npm install`)
- [x] Projeto compilado (`npm run build`)
- [x] Token Cloudflare configurado no `.env`
- [ ] **Execute agora**: `start.bat` ou `npm run dev`

---

## 🎉 Pronto!

Execute `start.bat` ou `npm run dev` e comece a usar! 🚀

**Dica**: Salve a URL pública que aparecer nos logs - ela será a mesma sempre que você reiniciar (túnel autenticado).
