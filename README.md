# AutoDark Video Processing API

API robusta para processamento de vídeo com FFmpeg, focada em integração de legendas e conversão de imagens em vídeos com efeitos de zoom.

## 🚀 Início Rápido

**Primeira vez usando o projeto?**
- 📖 Leia o **[INICIO_RAPIDO.md](INICIO_RAPIDO.md)** - Guia em 3 passos
- ⚙️ Veja **[CONFIGURACAO_ATUAL.md](CONFIGURACAO_ATUAL.md)** - Configurações ativas
- 🌐 Consulte **[CLOUDFLARE_TUNNEL_SETUP.md](CLOUDFLARE_TUNNEL_SETUP.md)** - Guia completo do túnel

**Para iniciar rapidamente:**
```bash
npm install
npm run build
npm run dev
# ou use: start.bat
```

## 🚀 Funcionalidades

### 🎬 **Processamento de Vídeo**
- **Caption Integration**: Adiciona legendas SRT a vídeos
- **Image to Video**: Converte imagens em vídeos com efeito zoom (Ken Burns)
- **FFmpeg Integration**: Processamento profissional de vídeo
- **Progress Tracking**: Rastreamento detalhado de progresso
- **GPU Acceleration**: Suporte automático para NVIDIA CUDA/NVENC (até 5-10x mais rápido)

### 🔧 **Recursos Principais**
- **Autenticação Segura**: API key-based authentication
- **Cleanup Automático**: Temp files deletados imediatamente, outputs mantidos por 24h
- **Health Monitoring**: Verificação de saúde do serviço
- **Logging Detalhado**: Logs estruturados com Winston
- **Docker Ready**: Suporte completo para containerização
- **Auto GPU Detection**: Detecção automática de GPU NVIDIA com fallback para CPU
- **Cloudflare Tunnel**: Exposição pública com suporte a túneis autenticados ou TryCloudflare gratuito

## 📋 Pré-requisitos

### Obrigatórios
- Node.js 18+
- FFmpeg instalado no sistema
- npm ou yarn

### Opcionais (para aceleração GPU)
- GPU NVIDIA (série GTX 900+, RTX, Tesla, Quadro)
- Drivers NVIDIA atualizados
- FFmpeg compilado com suporte NVENC (`--enable-nvenc --enable-cuda`)
- CUDA Toolkit (opcional, mas recomendado)

## 🛠️ Instalação

1. Clone o repositório:
```bash
git clone <repository-url>
cd api-autodark
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
# Edite o arquivo .env com suas configurações
```

4. Build e inicie:
```bash
npm run build
npm start
```

### Desenvolvimento

```bash
npm run dev
```

## 🐳 Docker

```bash
# Build
docker build -t api-autodark .

# Run
docker run -p 3000:3000 --env-file .env api-autodark
```

## 📡 Endpoints da API

### 🎬 Video Caption

**POST** `/video/caption`

Adiciona legendas SRT a vídeos.

**Headers:**
```
X-API-Key: YOUR_API_KEY
Content-Type: application/json
```

**Payload:**
```json
{
  "url_video": "https://example.com/video.mp4",
  "url_srt": "https://example.com/subtitles.srt"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/video/caption \
  -H "X-API-Key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url_video": "https://example.com/video.mp4",
    "url_srt": "https://example.com/subtitles.srt"
  }'
```

**Response:**
```json
{
  "code": 200,
  "message": "Video caption added successfully",
  "video_url": "http://localhost:3000/output/captioned-video-123.mp4",
  "execution": {
    "startTime": "2024-01-01T00:00:00.000Z",
    "endTime": "2024-01-01T00:02:30.000Z",
    "durationMs": 150000,
    "durationSeconds": 150.0
  },
  "stats": {
    "inputVideoSize": 52428800,
    "outputVideoSize": 54525952,
    "compressionRatio": "104.0%",
    "processingTimeMs": 150000,
    "processingTimeSeconds": 150.0
  }
}
```

---

### 🎥 Image to Video

**POST** `/video/img2vid`

Converte imagem em vídeo com efeito zoom (Ken Burns).

**Headers:**
```
X-API-Key: YOUR_API_KEY
Content-Type: application/json
```

**Payload:**
```json
{
  "url_image": "https://example.com/image.jpg",
  "frame_rate": 24,
  "duration": 5.0
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/video/img2vid \
  -H "X-API-Key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url_image": "https://example.com/image.jpg",
    "frame_rate": 24,
    "duration": 5.0
  }'
```

**Response:**
```json
{
  "code": 200,
  "message": "Image to video conversion completed successfully",
  "video_url": "http://localhost:3000/output/img2vid-123.mp4",
  "execution": {
    "startTime": "2024-01-01T00:00:00.000Z",
    "endTime": "2024-01-01T00:00:10.000Z",
    "durationMs": 10000,
    "durationSeconds": 10.0
  },
  "stats": {
    "inputImageSize": 1048576,
    "outputVideoSize": 2097152,
    "frameRate": 24,
    "videoDuration": 5.0,
    "zoomFactor": "1.0 → 1.324",
    "imageResolution": "1920x1080"
  }
}
```

---

### 🔧 Endpoints de Sistema

#### Health Check - Video Service

**GET** `/video/health`

Verifica o status do serviço de vídeo, disponibilidade do FFmpeg e capacidades de GPU.

**cURL Example:**
```bash
curl http://localhost:3000/video/health
```

**Response (com GPU):**
```json
{
  "service": "Video Processing Service - AutoDark API",
  "status": "healthy",
  "ffmpeg": {
    "ffmpegAvailable": true,
    "version": "4.4.2",
    "gpu": {
      "nvencAvailable": true,
      "cudaAvailable": true,
      "gpuModel": "NVIDIA GeForce RTX 3060",
      "recommendedEncoder": "h264_nvenc"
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

**Response (sem GPU - fallback CPU):**
```json
{
  "service": "Video Processing Service - AutoDark API",
  "status": "healthy",
  "ffmpeg": {
    "ffmpegAvailable": true,
    "version": "4.4.2",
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

#### Health Check - Geral

**GET** `/health`

Status geral da API.

**cURL Example:**
```bash
curl http://localhost:3000/health
```

#### Manual Cleanup

**POST** `/video/cleanup`

Trigger manual de limpeza de arquivos antigos.

**Headers:**
```
X-API-Key: YOUR_API_KEY
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/video/cleanup \
  -H "X-API-Key: YOUR_API_KEY"
```

#### Download de Arquivos

**GET** `/output/:filename`

Download de arquivos processados.

**cURL Example:**
```bash
curl -O http://localhost:3000/output/captioned-video-123.mp4
```

## 🎮 Aceleração GPU (NVIDIA CUDA/NVENC)

### Como funciona

A API detecta automaticamente se há uma GPU NVIDIA disponível e escolhe o melhor método de processamento:

- **Com GPU NVIDIA**: Usa `h264_nvenc` ou `hevc_nvenc` com aceleração CUDA
  - 5-10x mais rápido que CPU
  - Menor consumo de CPU
  - Qualidade equivalente ou superior
  - Processamento de filtros na GPU (scale_cuda)

- **Sem GPU**: Fallback automático para `libx264` (CPU)
  - Funciona em qualquer servidor
  - Sem necessidade de configuração adicional

### Encoders suportados

| Encoder | Requer | Performance | Qualidade |
|---------|--------|-------------|-----------|
| `h264_nvenc` | GPU NVIDIA | ⚡⚡⚡⚡⚡ | ⭐⭐⭐⭐ |
| `hevc_nvenc` | GPU NVIDIA | ⚡⚡⚡⚡ | ⭐⭐⭐⭐⭐ |
| `libx264` | CPU | ⚡⚡ | ⭐⭐⭐⭐ |

### Otimizações implementadas

#### Caption (legendas)
```bash
# GPU Pipeline
-hwaccel cuda -hwaccel_output_format cuda → Decode na GPU
-vf subtitles,hwdownload,format=nv12,hwupload_cuda → Filtros com GPU
-c:v h264_nvenc -preset p4 -tune hq → Encode na GPU

# Configurações de qualidade
-rc:v vbr -cq:v 23 → Variable bitrate, qualidade constante
-maxrate 10M -bufsize 20M → Controle de bitrate
```

#### Img2Vid (zoom)
```bash
# GPU Pipeline
-hwaccel cuda
-vf hwupload_cuda,scale_cuda=6720:3840 → Upscale na GPU
→ hwdownload,zoompan,hwupload_cuda → Zoom + re-upload
-c:v h264_nvenc -preset p4 -tune hq → Encode na GPU
```

### Verificar suporte GPU

```bash
# Verificar se FFmpeg tem NVENC
ffmpeg -encoders | grep nvenc

# Verificar GPU NVIDIA
nvidia-smi

# Health check da API
curl http://localhost:3000/video/health
```

## ⚙️ Configuração

### Variáveis de Ambiente

| Variável | Descrição | Padrão | Obrigatório |
|----------|-----------|--------|-------------|
| `X_API_KEY` | Chave de autenticação da API | - | ✅ |
| `PORT` | Porta do servidor | 3000 | ❌ |
| `NODE_ENV` | Ambiente de execução | development | ❌ |
| `TEMP_DIR` | Diretório de arquivos temporários | ./temp | ❌ |
| `OUTPUT_DIR` | Diretório de arquivos processados | ./output | ❌ |
| `LOGS_DIR` | Diretório de logs | ./logs | ❌ |
| `RATE_LIMIT_WINDOW_MS` | Janela de rate limit (ms) | 900000 | ❌ |
| `RATE_LIMIT_MAX_REQUESTS` | Máximo de requests | 10 | ❌ |
| `CORS_ALLOW_ORIGINS` | Origens permitidas CORS | * | ❌ |
| `LOG_LEVEL` | Nível de log | info | ❌ |
| `AUTO_CLEANUP_TEMP_FILES` | Ativar cleanup automático | true | ❌ |
| `TEMP_FILE_MAX_AGE_HOURS` | Idade máxima dos outputs (horas) | 24 | ❌ |
| `CLOUDFLARE_TUNNEL_TOKEN` | Token do túnel Cloudflare autenticado | - | ❌ |

## 🌐 Cloudflare Tunnel

### Como funciona

A API suporta dois tipos de túneis Cloudflare para expor a aplicação publicamente:

#### 1. TryCloudflare (Gratuito, Temporário)
- **Modo padrão**: Não requer configuração
- **URL aleatória**: Gerada automaticamente a cada execução
- **Duração**: Temporária, válida apenas enquanto a aplicação estiver rodando
- **Uso**: Ideal para desenvolvimento e testes rápidos

#### 2. Túnel Autenticado (Persistente)
- **URL fixa**: Domínio personalizado ou subdomínio cloudflare
- **Duração**: Persistente, mesmo após reinicialização
- **Configuração**: Requer token de autenticação
- **Uso**: Ideal para produção ou ambientes permanentes

### Configurando Túnel Autenticado

#### Passo 1: Criar Túnel no Cloudflare
1. Acesse [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/)
2. Vá em **Access** → **Tunnels**
3. Clique em **Create a tunnel**
4. Escolha **Cloudflared** e dê um nome ao túnel
5. Copie o token gerado

#### Passo 2: Adicionar Token ao Projeto
Adicione o token ao arquivo `.env`:
```bash
CLOUDFLARE_TUNNEL_TOKEN=eyJhIjoiOWYxYjI1OWM5YTc5NWFkMjhiNjY2ZGM0YzAwY2RjN2IiLCJ0IjoiOWUyOTdmODItYWZmNS00NmUwLThiMDUtNjYzN2E3MzU0MzliIiwicyI6Ik16TTNNbVExTUdJdFl6ZzRNaTAwWWpCaExXRXlNekF0TldNME5ESXlaVE5qTTJSaCJ9
```

#### Passo 3: Iniciar Aplicação
```bash
npm run dev
# ou
npm start
```

A aplicação detectará automaticamente o token e iniciará o túnel autenticado.

### Instalação do Túnel como Serviço Windows (Opcional)

Se preferir gerenciar o túnel separadamente:

```bash
# Baixar cloudflared.exe
# https://github.com/cloudflare/cloudflared/releases

# Instalar como serviço
cloudflared.exe service install eyJhIjoiOWYxYjI1OWM5YTc5NWFkMjhiNjY2ZGM0YzAwY2RjN2IiLCJ0IjoiOWUyOTdmODItYWZmNS00NmUwLThiMDUtNjYzN2E3MzU0MzliIiwicyI6Ik16TTNNbVExTUdJdFl6ZzRNaTAwWWpCaExXRXlNekF0TldNME5ESXlaVE5qTTJSaCJ9
```

**Nota**: Ao usar o serviço separadamente, deixe `CLOUDFLARE_TUNNEL_TOKEN` vazio no `.env`.

### Verificar Status do Túnel

```bash
curl http://localhost:3000/tunnel/status
```

**Response:**
```json
{
  "isActive": true,
  "url": "https://your-tunnel.trycloudflare.com"
}
```

## 🏗️ Arquitetura

```
api-autodark/
├── src/
│   ├── config/
│   │   └── env.ts              # Configuração e validação de ambiente
│   ├── middleware/
│   │   └── auth.ts             # Autenticação via API key
│   ├── routes/
│   │   └── video.ts            # Rotas de processamento de vídeo
│   ├── services/
│   │   ├── ffmpegService.ts    # Serviço de processamento FFmpeg
│   │   └── cleanupService.ts   # Serviço de limpeza automática
│   ├── types/
│   │   └── index.ts            # Definições TypeScript
│   ├── utils/
│   │   └── logger.ts           # Logger Winston configurado
│   ├── app.ts                  # Configuração Express
│   └── index.ts                # Entry point
├── temp/                       # Arquivos temporários (deletados imediatamente)
├── output/                     # Arquivos processados (mantidos por 24h)
├── logs/                       # Logs da aplicação
├── package.json
├── tsconfig.json
└── .env.example
```

## 🔄 Política de Cleanup

### Arquivos Temporários
- **Localização**: `./temp`
- **Política**: Deletados **imediatamente** após processamento
- **Conteúdo**: Vídeos/imagens baixados, arquivos SRT intermediários

### Arquivos Processados (Output)
- **Localização**: `./output`
- **Política**: Mantidos por **24 horas**
- **Conteúdo**: Vídeos processados finais
- **Cleanup**: Automático (a cada 1 hora) ou manual via endpoint

## 🎯 Casos de Uso

### 1. Adicionar Legendas a Vídeo

```bash
curl -X POST http://localhost:3000/video/caption \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "url_video": "https://storage.example.com/video.mp4",
    "url_srt": "https://storage.example.com/subtitles.srt"
  }'
```

### 2. Converter Imagem em Vídeo com Zoom

```bash
curl -X POST http://localhost:3000/video/img2vid \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "url_image": "https://storage.example.com/photo.jpg",
    "frame_rate": 30,
    "duration": 10.0
  }'
```

## 📊 Monitoramento & Logs

### Winston Logger
- **Logs Estruturados**: JSON format para fácil parsing
- **Níveis**: error, warn, info, debug
- **Rotação**: Automática com limite de tamanho
- **Destinos**: Console + arquivos (combined.log, error.log)

### Métricas de Processamento
- Tempo de processamento
- Tamanho de arquivos
- Taxa de compressão
- Progresso em tempo real
- FFmpeg stats detalhados

## 🔒 Segurança

- **API Key Authentication**: Autenticação obrigatória
- **Helmet**: Headers de segurança
- **CORS**: Configurável por ambiente
- **Rate Limiting**: Proteção contra abuso
- **Input Validation**: Joi schema validation
- **Error Sanitization**: Mensagens seguras em produção

## 🚦 Error Handling

A API retorna códigos HTTP apropriados:

| Código | Descrição |
|--------|-----------|
| 200 | Sucesso |
| 400 | Parâmetros inválidos |
| 401 | Não autorizado (API key inválida) |
| 422 | Erro de processamento (arquivo inválido, download falhou) |
| 500 | Erro interno do servidor |
| 503 | Serviço indisponível (FFmpeg não disponível) |
| 504 | Timeout de processamento |

## 🧪 Testes

```bash
npm test
```

## 📝 Licença

MIT

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📞 Suporte

Para problemas e dúvidas:
- Verifique os logs em `/logs`
- Use os endpoints de health para diagnóstico
- Monitore o status dos jobs via logs estruturados
