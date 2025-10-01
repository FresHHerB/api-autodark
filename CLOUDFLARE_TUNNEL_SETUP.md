# Guia de Configuração do Cloudflare Tunnel

Este guia explica como configurar o túnel autenticado do Cloudflare para expor sua API publicamente.

## 🔑 Opções de Túnel

### 1. TryCloudflare (Padrão - Gratuito)
- ✅ Não requer configuração
- ✅ Totalmente gratuito
- ❌ URL aleatória (muda a cada reinicialização)
- ❌ Temporário

**Como usar**: Não faça nada! É o modo padrão.

### 2. Túnel Autenticado (Recomendado para produção)
- ✅ URL fixa e personalizada
- ✅ Persistente (não muda após reinicialização)
- ✅ Mais confiável e seguro
- ⚠️ Requer conta Cloudflare (gratuita)

---

## 📋 Passo a Passo: Túnel Autenticado

### 1️⃣ Criar Túnel no Cloudflare Zero Trust

1. Acesse: https://one.dash.cloudflare.com/
2. Se não tiver conta, crie uma (gratuito)
3. No menu lateral, vá em **Access** → **Tunnels**
4. Clique em **Create a tunnel**
5. Escolha **Cloudflared** como tipo
6. Dê um nome ao túnel (ex: "api-autodark")
7. **Copie o token** que será exibido (parece com `eyJhIjoiOWYxYjI1OWM5...`)

### 2️⃣ Configurar Rota Pública

Ainda no painel do Cloudflare, após criar o túnel:

1. Na seção **Public Hostname**:
   - **Subdomain**: escolha um nome (ex: "api-autodark")
   - **Domain**: selecione seu domínio ou use o gratuito `.trycloudflare.com`
   - **Type**: HTTP
   - **URL**: `localhost:3000` (ou a porta que você configurou)

2. Clique em **Save tunnel**

Sua URL pública será algo como: `https://api-autodark.trycloudflare.com`

### 3️⃣ Adicionar Token ao Projeto

Abra o arquivo `.env` na raiz do projeto e adicione:

```bash
CLOUDFLARE_TUNNEL_TOKEN=eyJhIjoiOWYxYjI1OWM5YTc5NWFkMjhiNjY2ZGM0YzAwY2RjN2IiLCJ0IjoiOWUyOTdmODItYWZmNS00NmUwLThiMDUtNjYzN2E3MzU0MzliIiwicyI6Ik16TTNNbVExTUdJdFl6ZzRNaTAwWWpCaExXRXlNekF0TldNME5ESXlaVE5qTTJSaCJ9
```

**⚠️ Importante**: Substitua pelo SEU token!

### 4️⃣ Iniciar Aplicação

```bash
# Modo desenvolvimento (com hot-reload)
npm run dev

# Modo produção
npm run build
npm start
```

### 5️⃣ Verificar Status

```bash
# Verificar se o túnel está ativo
curl http://localhost:3000/tunnel/status
```

**Resposta esperada**:
```json
{
  "service": "Cloudflare Tunnel",
  "isActive": true,
  "url": "https://api-autodark.trycloudflare.com",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 🔧 Uso Avançado: Instalar como Serviço Windows

Se preferir gerenciar o túnel separadamente (sem integração na aplicação):

### Download do Cloudflared

1. Baixe: https://github.com/cloudflare/cloudflared/releases
2. Escolha `cloudflared-windows-amd64.exe`
3. Renomeie para `cloudflared.exe`

### Instalar como Serviço

```powershell
# Abra PowerShell como Administrador
cd C:\caminho\para\cloudflared

# Instale o serviço com seu token
cloudflared.exe service install eyJhIjoiOWYxYjI1OWM5YTc5NWFkMjhiNjY2ZGM0YzAwY2RjN2IiLCJ0IjoiOWUyOTdmODItYWZmNS00NmUwLThiMDUtNjYzN2E3MzU0MzliIiwicyI6Ik16TTNNbVExTUdJdFl6ZzRNaTAwWWpCaExXRXlNekF0TldNME5ESXlaVE5qTTJSaCJ9
```

### Gerenciar Serviço

```powershell
# Iniciar serviço
net start cloudflared

# Parar serviço
net stop cloudflared

# Desinstalar serviço
cloudflared.exe service uninstall
```

**⚠️ Ao usar o serviço separadamente**:
- Deixe `CLOUDFLARE_TUNNEL_TOKEN` vazio no `.env`
- A aplicação NÃO iniciará o túnel automaticamente
- O serviço Windows gerenciará o túnel independentemente

---

## 🐛 Troubleshooting

### Túnel não inicia

**Problema**: Túnel não conecta ou não exibe URL pública

**Soluções**:
1. Verifique se `NODE_ENV=development` no `.env`
2. Verifique se o token está correto (sem espaços extras)
3. Verifique os logs: `tail -f logs/combined.log`

### URL 404

**Problema**: Túnel conecta mas retorna 404

**Soluções**:
1. Verifique se a aplicação está rodando em `localhost:3000`
2. Verifique se a porta no Cloudflare Dashboard está correta
3. Teste localmente primeiro: `curl http://localhost:3000/health`

### Túnel desconecta

**Problema**: Túnel fica desconectando

**Soluções**:
1. Verifique sua conexão de internet
2. Reinicie a aplicação
3. Recrie o túnel no Cloudflare Dashboard

### Token inválido

**Problema**: "Invalid tunnel token"

**Soluções**:
1. Verifique se copiou o token completo
2. Recrie o túnel no Cloudflare Dashboard
3. Gere um novo token

---

## 📊 Monitoramento

### Verificar Logs

```bash
# Ver logs em tempo real
tail -f logs/combined.log

# Ver apenas erros
tail -f logs/error.log
```

### Endpoints de Monitoramento

```bash
# Status do túnel
curl http://localhost:3000/tunnel/status

# Health check geral
curl http://localhost:3000/health

# Health check do serviço de vídeo
curl http://localhost:3000/video/health
```

---

## 🔐 Segurança

### Boas Práticas

1. **Nunca compartilhe seu token**: Trate como senha
2. **Use .gitignore**: Certifique-se que `.env` está no `.gitignore`
3. **Rotacione tokens**: Crie novos tokens periodicamente
4. **Use autenticação**: Sempre use `X-API-Key` nos endpoints

### Variáveis de Ambiente Sensíveis

```bash
# Não committar estes valores!
X_API_KEY=sua-api-key-secreta
CLOUDFLARE_TUNNEL_TOKEN=seu-token-cloudflare
```

---

## 💡 Dicas

### URL Personalizada

Para usar seu próprio domínio:

1. Adicione o domínio no Cloudflare
2. No túnel, use seu domínio em vez de `.trycloudflare.com`
3. Configure os DNS automaticamente no Cloudflare

### Múltiplos Ambientes

```bash
# .env.development
CLOUDFLARE_TUNNEL_TOKEN=token-dev

# .env.production
CLOUDFLARE_TUNNEL_TOKEN=token-prod
```

### Desabilitar Túnel

Para desabilitar o túnel completamente:

```bash
# No .env, defina:
NODE_ENV=production

# Ou remova/comente a linha:
# CLOUDFLARE_TUNNEL_TOKEN=
```

---

## 🆘 Suporte

- **Documentação Cloudflare**: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/
- **Issues do projeto**: Abra uma issue no GitHub
- **Logs da aplicação**: Verifique `logs/combined.log`

---

## ✅ Checklist Final

- [ ] Token do Cloudflare gerado
- [ ] Rota pública configurada no dashboard
- [ ] Token adicionado ao `.env`
- [ ] `.env` não commitado no Git
- [ ] Aplicação iniciada com sucesso
- [ ] Túnel ativo (verificado via `/tunnel/status`)
- [ ] Endpoints acessíveis via URL pública
- [ ] API Key funcionando corretamente

---

**Pronto! Sua API está exposta publicamente via Cloudflare Tunnel! 🎉**
