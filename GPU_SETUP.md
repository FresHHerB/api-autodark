# Guia de Configuração GPU (NVIDIA CUDA/NVENC)

## Visão Geral

Este guia explica como configurar aceleração por GPU NVIDIA para processamento de vídeo até 10x mais rápido.

## Requisitos

### Hardware
- GPU NVIDIA com suporte NVENC:
  - **GTX série 900+** (GTX 950, 960, 970, 980, 1050, 1060, 1070, 1080, etc.)
  - **RTX série 20xx, 30xx, 40xx** (RTX 2060, 3060, 4060, etc.)
  - **Tesla** (T4, V100, A100, etc.)
  - **Quadro** (P2000, RTX 4000, etc.)

### Software
- **Drivers NVIDIA**: Versão 450.80+ (recomendado: mais recente)
- **FFmpeg com NVENC**: Compilado com `--enable-nvenc --enable-cuda`
- **CUDA Toolkit** (opcional mas recomendado): 11.0+

## Instalação

### Windows

#### 1. Instalar Drivers NVIDIA
```powershell
# Download do site oficial
https://www.nvidia.com/Download/index.aspx

# Ou via GeForce Experience
# Escolha "Custom Install" e marque "Clean Installation"
```

#### 2. Verificar instalação
```powershell
nvidia-smi
```

#### 3. Instalar FFmpeg com NVENC

**Opção A: Build pré-compilado (mais fácil)**
```powershell
# Download do build com GPU support
https://github.com/BtbN/FFmpeg-Builds/releases

# Procure por: ffmpeg-n5.1-latest-win64-gpl-shared-5.1.zip
# Extraia e adicione ao PATH
```

**Opção B: Via Chocolatey**
```powershell
choco install ffmpeg-full
```

#### 4. Verificar suporte NVENC
```powershell
ffmpeg -encoders | findstr nvenc
```

Saída esperada:
```
V..... h264_nvenc           NVIDIA NVENC H.264 encoder
V..... hevc_nvenc           NVIDIA NVENC hevc encoder
V..... av1_nvenc            NVIDIA NVENC AV1 encoder (12th Generation or above)
```

### Linux (Ubuntu/Debian)

#### 1. Instalar Drivers NVIDIA
```bash
# Adicionar repositório
sudo add-apt-repository ppa:graphics-drivers/ppa
sudo apt update

# Instalar driver (substitua 535 pela versão mais recente)
sudo apt install nvidia-driver-535

# Reboot
sudo reboot

# Verificar
nvidia-smi
```

#### 2. Instalar CUDA Toolkit (opcional)
```bash
wget https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2204/x86_64/cuda-keyring_1.0-1_all.deb
sudo dpkg -i cuda-keyring_1.0-1_all.deb
sudo apt update
sudo apt install cuda-toolkit-12-0
```

#### 3. Instalar FFmpeg com NVENC

**Opção A: Via repositório (pode não ter NVENC)**
```bash
sudo apt install ffmpeg
```

**Opção B: Compilar do source (recomendado)**
```bash
# Instalar dependências
sudo apt install build-essential yasm cmake libnuma-dev libass-dev libfreetype6-dev \
  libvorbis-dev libvpx-dev libx264-dev libx265-dev pkg-config

# Download NVIDIA Video Codec SDK
wget https://developer.nvidia.com/video-codec-sdk

# Compilar FFmpeg
git clone https://git.ffmpeg.org/ffmpeg.git ffmpeg
cd ffmpeg
./configure --enable-nonfree --enable-cuda-nvcc --enable-libnpp \
            --extra-cflags=-I/usr/local/cuda/include \
            --extra-ldflags=-L/usr/local/cuda/lib64 \
            --enable-nvenc --enable-gpl --enable-libx264 --enable-libx265
make -j$(nproc)
sudo make install
```

#### 4. Verificar suporte NVENC
```bash
ffmpeg -encoders | grep nvenc
```

### Docker

```dockerfile
FROM nvidia/cuda:12.0.0-devel-ubuntu22.04

# Instalar FFmpeg com NVENC
RUN apt-get update && apt-get install -y \
    ffmpeg \
    nvidia-cuda-toolkit

# Copiar aplicação
COPY . /app
WORKDIR /app

# Runtime com GPU
CMD ["npm", "start"]
```

**Run com GPU:**
```bash
docker run --gpus all -p 3000:3000 api-autodark
```

## Testes e Validação

### 1. Verificar detecção de GPU
```bash
curl http://localhost:3000/video/health
```

Saída esperada (com GPU):
```json
{
  "ffmpeg": {
    "ffmpegAvailable": true,
    "version": "5.1.2",
    "gpu": {
      "nvencAvailable": true,
      "cudaAvailable": true,
      "gpuModel": "NVIDIA GeForce RTX 3060",
      "recommendedEncoder": "h264_nvenc"
    }
  }
}
```

### 2. Testar processamento
```bash
# Caption test
curl -X POST http://localhost:3000/video/caption \
  -H "X-API-Key: your-key" \
  -H "Content-Type: application/json" \
  -d '{
    "url_video": "https://example.com/test.mp4",
    "url_srt": "https://example.com/test.srt"
  }'

# Verifique os logs para confirmar uso da GPU
# Saída esperada: "🚀 Using GPU-accelerated encoding"
```

### 3. Benchmark de performance

**CPU vs GPU - Caption (1080p, 60s):**
```
CPU (libx264, preset veryfast): ~120s
GPU (h264_nvenc, preset p4):    ~15s
Speedup: 8x
```

**CPU vs GPU - Img2Vid (1920x1080, 10s):**
```
CPU (libx264, preset medium):   ~45s
GPU (h264_nvenc, preset p4):    ~8s
Speedup: 5.6x
```

## Troubleshooting

### GPU não detectada

1. **Verificar drivers:**
```bash
nvidia-smi
```

2. **Verificar FFmpeg:**
```bash
ffmpeg -encoders | grep nvenc
```

3. **Verificar logs da API:**
```bash
tail -f logs/combined.log | grep GPU
```

### FFmpeg sem suporte NVENC

**Erro:** `Unknown encoder 'h264_nvenc'`

**Solução:** Recompilar FFmpeg com flags NVENC:
```bash
./configure --enable-nvenc --enable-cuda-nvcc --enable-libnpp
```

### Performance não melhorou

1. **Verificar se está usando GPU:**
```bash
# Durante processamento, monitore uso GPU
nvidia-smi -l 1
```

2. **Ajustar preset:**
```bash
# Mais rápido (menor qualidade)
-preset p1

# Balanceado (padrão)
-preset p4

# Melhor qualidade (mais lento)
-preset p7
```

### Erro "Cannot load libnvcuvid.so.1"

**Linux:**
```bash
# Adicionar ao PATH
export LD_LIBRARY_PATH=/usr/local/cuda/lib64:$LD_LIBRARY_PATH

# Permanente
echo 'export LD_LIBRARY_PATH=/usr/local/cuda/lib64:$LD_LIBRARY_PATH' >> ~/.bashrc
```

## Otimizações Avançadas

### Múltiplas GPUs

```typescript
// src/config/env.ts
GPU_DEVICE_ID: Joi.number().default(0)
```

```bash
# Usar GPU específica
ffmpeg -hwaccel cuda -hwaccel_device 0 ...
```

### Tuning de qualidade

```bash
# Maior qualidade (mais lento)
-cq:v 19 -maxrate 15M -bufsize 30M

# Balanceado (padrão)
-cq:v 23 -maxrate 10M -bufsize 20M

# Menor tamanho (menor qualidade)
-cq:v 28 -maxrate 5M -bufsize 10M
```

### Monitoramento

```bash
# Watch GPU usage
watch -n 1 nvidia-smi

# Detailed GPU metrics
nvidia-smi dmon -s pucvmet
```

## Suporte

### GPUs testadas

✅ RTX 3060, 3070, 3080, 3090
✅ RTX 4060, 4070, 4080, 4090
✅ Tesla T4, V100
✅ GTX 1060, 1070, 1080
⚠️ GTX 900 series (suporte limitado)
❌ GTX 700 series (sem NVENC)

### Referências

- [NVIDIA FFmpeg Transcoding Guide](https://developer.nvidia.com/blog/nvidia-ffmpeg-transcoding-guide/)
- [FFmpeg NVENC Documentation](https://trac.ffmpeg.org/wiki/HWAccelIntro)
- [NVIDIA Video Codec SDK](https://developer.nvidia.com/video-codec-sdk)
