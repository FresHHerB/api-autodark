# 🏗️ Arquitetura do Cloudflare Tunnel

## 📊 Diagrama de Fluxo

```
┌─────────────────────────────────────────────────────────────────┐
│                         INTERNET                                 │
│                                                                  │
│  ┌─────────────────┐         ┌──────────────────┐              │
│  │   Cliente Web   │────────▶│  Cloudflare CDN  │              │
│  │   (Browser)     │         │   Edge Network   │              │
│  └─────────────────┘         └──────────────────┘              │
│                                      │                           │
│                              HTTPS (Público)                     │
│                                      │                           │
└──────────────────────────────────────┼───────────────────────────┘
                                       │
                                       │ Túnel Autenticado
                                       │ (com Token)
                                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SEU SERVIDOR LOCAL                            │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Cloudflare Tunnel Service                   │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │   cloudflared (gerenciado pelo npm cloudflared)   │  │   │
│  │  │   - Token: eyJhIjoiOWYxYjI1OWM5YT...            │  │   │
│  │  │   - Type: Authenticated                           │  │   │
│  │  │   - URL: https://xyz.trycloudflare.com           │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  └──────────────────────────┬──────────────────────────────┘   │
│                              │ localhost                        │
│                              ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            AutoDark Video API (Express)                  │   │
│  │                                                          │   │
│  │  ┌────────────────┐  ┌────────────────┐               │   │
│  │  │   Auth MW      │  │  Video Routes  │               │   │
│  │  │  X-API-Key     │  │  /video/*      │               │   │
│  │  └────────────────┘  └────────────────┘               │   │
│  │                                                          │   │
│  │  ┌────────────────┐  ┌────────────────┐               │   │
│  │  │ FFmpeg Service │  │ Tunnel Status  │               │   │
│  │  │  GPU Detection │  │ /tunnel/status │               │   │
│  │  └────────────────┘  └────────────────┘               │   │
│  │                                                          │   │
│  │  Porta: 1910                                            │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    FFmpeg Engine                         │   │
│  │  - Caption Processing                                    │   │
│  │  - Image to Video                                        │   │
│  │  - GPU Acceleration (opcional)                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              File System                                 │   │
│  │  - temp/   (temporário)                                 │   │
│  │  - output/ (24h)                                        │   │
│  │  - logs/   (permanente)                                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Fluxo de Requisição

### 1. Cliente Faz Requisição

```
POST https://xyz.trycloudflare.com/video/caption
Headers:
  - X-API-Key: coringano
  - Content-Type: application/json
Body:
  {
    "url_video": "https://example.com/video.mp4",
    "url_srt": "https://example.com/subs.srt"
  }
```

### 2. Cloudflare Edge Network

```
┌─────────────────────┐
│  Cloudflare Edge    │
│  - DDoS Protection  │
│  - SSL/TLS          │
│  - Caching          │
│  - Global CDN       │
└──────────┬──────────┘
           │
           ▼
```

### 3. Túnel Cloudflare (cloudflared)

```
┌──────────────────────────┐
│  Cloudflare Tunnel       │
│  - Autenticado via Token │
│  - Conexão Outbound      │
│  - Sem Porta Aberta      │
│  - Seguro                │
└──────────┬───────────────┘
           │
           ▼
     localhost:1910
```

### 4. Express API

```
┌──────────────────────────┐
│  Express Middleware      │
│  1. CORS                 │
│  2. Helmet (Security)    │
│  3. Compression          │
│  4. JSON Parser          │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│  Auth Middleware         │
│  - Verifica X-API-Key    │
│  - Valida: coringano     │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│  Route Handler           │
│  - Valida payload (Joi)  │
│  - Gera requestId        │
│  - Chama FFmpegService   │
└──────────┬───────────────┘
           │
           ▼
```

### 5. Processamento

```
┌──────────────────────────┐
│  FFmpegService           │
│  1. Download arquivos    │
│  2. Validação            │
│  3. Processamento        │
│  4. Upload resultado     │
│  5. Cleanup temp         │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│  FFmpeg                  │
│  - GPU (se disponível)   │
│  - ou CPU                │
│  - Progress tracking     │
└──────────┬───────────────┘
           │
           ▼
```

### 6. Resposta

```
┌──────────────────────────┐
│  Response JSON           │
│  {                       │
│    "code": 200,          │
│    "video_url": "...",   │
│    "stats": {...}        │
│  }                       │
└──────────┬───────────────┘
           │
           ▼
     Cliente recebe
```

---

## 🔐 Segurança em Camadas

### Camada 1: Cloudflare Edge
- ✅ DDoS Protection
- ✅ WAF (Web Application Firewall)
- ✅ SSL/TLS automático
- ✅ Rate limiting global

### Camada 2: Túnel Autenticado
- ✅ Sem portas abertas no firewall
- ✅ Conexão outbound apenas
- ✅ Token de autenticação
- ✅ Criptografia end-to-end

### Camada 3: API Key
- ✅ Autenticação por header
- ✅ Validação em todos endpoints protegidos
- ✅ Key configurável via .env

### Camada 4: Validação de Input
- ✅ Joi schema validation
- ✅ Sanitização de URLs
- ✅ Verificação de tipos de arquivo

---

## 📊 Comparação: Tradicional vs Cloudflare Tunnel

### Servidor Tradicional (Porta Exposta)

```
Internet ─────▶ Firewall ─────▶ Servidor
                    │
              Porta 1910
         (Aberta para Internet)

❌ Riscos:
  - Porta exposta a ataques
  - Necessita configurar firewall
  - IP público necessário
  - Vulnerável a port scanning
```

### Com Cloudflare Tunnel

```
Internet ─────▶ Cloudflare Edge ─────▶ Túnel (Outbound) ─────▶ Servidor
                     │                        │
              Proteção DDoS          Sem porta aberta
                                     Conexão iniciada
                                     pelo servidor

✅ Vantagens:
  - Nenhuma porta aberta
  - Proteção DDoS grátis
  - SSL automático
  - Não precisa IP público
  - Conexão outbound apenas
```

---

## 🌐 Tipos de Túnel Disponíveis

### 1. TryCloudflare (Gratuito)

```
┌────────────────────────────────────┐
│  TryCloudflare                     │
│  - URL: https://random.trycloudflare.com │
│  - Token: Não requerido            │
│  - Duração: Temporária             │
│  - Uso: Desenvolvimento/Teste      │
└────────────────────────────────────┘

Quando usar:
✅ Testes rápidos
✅ Desenvolvimento local
✅ Demos temporários
```

### 2. Túnel Autenticado (Configurado)

```
┌────────────────────────────────────┐
│  Authenticated Tunnel              │
│  - URL: https://fixo.trycloudflare.com │
│  - Token: Configurado no .env      │
│  - Duração: Persistente            │
│  - Uso: Produção/Staging           │
└────────────────────────────────────┘

Quando usar:
✅ Produção
✅ URL fixa necessária
✅ APIs públicas
✅ Integração com terceiros
✅ Webhooks

🎯 CONFIGURAÇÃO ATUAL
```

---

## 📈 Monitoramento e Logs

### Estrutura de Logs

```
logs/
├── combined.log    ─── Todos os logs
│   ├── [info]  Túnel iniciado
│   ├── [info]  URL pública: https://...
│   ├── [info]  Requisição recebida
│   ├── [info]  Processamento concluído
│   └── [info]  Túnel ativo
│
└── error.log       ─── Apenas erros
    ├── [error] Falha no túnel
    ├── [error] FFmpeg error
    └── [error] Download failed
```

### Endpoints de Status

```
GET /tunnel/status
Response:
{
  "service": "Cloudflare Tunnel",
  "isActive": true,
  "url": "https://xyz.trycloudflare.com",
  "timestamp": "2024-01-01T00:00:00.000Z"
}

GET /video/health
Response:
{
  "service": "Video Processing Service",
  "status": "healthy",
  "ffmpeg": {
    "available": true,
    "version": "4.4.2"
  },
  "tunnel": {
    "active": true,
    "type": "authenticated"
  }
}
```

---

## 🔄 Ciclo de Vida do Túnel

### Inicialização

```
1. npm run dev
   │
   ├─▶ Load .env
   │   └─▶ CLOUDFLARE_TUNNEL_TOKEN encontrado
   │
   ├─▶ Start Express (porta 1910)
   │
   └─▶ Start Tunnel Service
       │
       ├─▶ Detecta token
       │   └─▶ Usa Tunnel.withToken()
       │
       ├─▶ Conecta ao Cloudflare
       │   └─▶ Estabelece túnel outbound
       │
       ├─▶ Recebe URL pública
       │   └─▶ https://xyz.trycloudflare.com
       │
       └─▶ Emite logs
           └─▶ "🔐 Authenticated tunnel - Persistent"
```

### Durante Execução

```
Túnel Ativo
   │
   ├─▶ Mantém conexão com Cloudflare
   │   ├─▶ Heartbeat periódico
   │   └─▶ Reconexão automática
   │
   ├─▶ Encaminha requisições
   │   └─▶ Cloudflare ──▶ Tunnel ──▶ Express
   │
   └─▶ Monitora eventos
       ├─▶ 'connected'
       ├─▶ 'disconnected'
       └─▶ 'error'
```

### Desligamento

```
Ctrl+C ou SIGTERM
   │
   ├─▶ Graceful shutdown iniciado
   │
   ├─▶ Stop Tunnel Service
   │   ├─▶ Fecha conexão com Cloudflare
   │   └─▶ Limpa recursos
   │
   ├─▶ Stop Express
   │   └─▶ Fecha conexões HTTP
   │
   └─▶ Exit limpo
```

---

## 🎯 Configuração Atual

### Túnel

| Propriedade | Valor |
|-------------|-------|
| Tipo | Autenticado (Token) |
| Porta Local | 1910 |
| URL Pública | Gerada pelo Cloudflare |
| Persistência | ✅ Sim |
| SSL/TLS | ✅ Automático |

### Token

```bash
CLOUDFLARE_TUNNEL_TOKEN=eyJhIjoiOWYxYjI1OWM5YTc5NWFkMjhiNjY2ZGM0YzAwY2RjN2IiLCJ0IjoiOWUyOTdmODItYWZmNS00NmUwLThiMDUtNjYzN2E3MzU0MzliIiwicyI6Ik16TTNNbVExTUdJdFl6ZzRNaTAwWWpCaExXRXlNekF0TldNME5ESXlaVE5qTTJSaCJ9
```

### Serviço

```typescript
// tunnelService.ts
if (config.cloudflare.tunnelToken) {
  // Túnel Autenticado
  this.tunnel = Tunnel.withToken(token, {
    '--url': 'http://localhost:1910'
  });
} else {
  // TryCloudflare (fallback)
  this.tunnel = Tunnel.quick('http://localhost:1910');
}
```

---

## 💡 Dicas e Melhores Práticas

### Performance
- ✅ Use GPU quando disponível (NVIDIA)
- ✅ Cleanup automático a cada 1h
- ✅ Compressão de responses ativada
- ✅ Cache de assets estáticos

### Segurança
- ✅ Token em .env (não no código)
- ✅ .env no .gitignore
- ✅ API Key obrigatória
- ✅ Validação de inputs com Joi

### Monitoramento
- ✅ Logs estruturados (Winston)
- ✅ RequestId único por operação
- ✅ Métricas de processamento
- ✅ Health checks detalhados

### Operação
- ✅ Graceful shutdown
- ✅ Reconexão automática
- ✅ Error handling robusto
- ✅ Documentação completa

---

## 📚 Referências

- **Cloudflare Tunnel Docs**: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/
- **Node Cloudflared**: https://github.com/JacobLinCool/node-cloudflared
- **Express.js**: https://expressjs.com/
- **FFmpeg**: https://ffmpeg.org/

---

**Diagrama criado por:** Claude Code
**Data:** 2025-09-30
**Projeto:** api-autodark v1.0.0
