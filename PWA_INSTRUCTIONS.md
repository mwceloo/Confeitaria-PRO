# PWA - Instrucoes de Instalacao, Teste e Deploy

## Visao Geral

O Confeitaria Pro agora e uma Progressive Web App (PWA) completa que pode ser instalada no Android em modo standalone (sem barra de URL).

## Passo 1: Gerar os Icones

### Opcao A: Usar o Gerador HTML Incluido

1. Abra o arquivo `generate-icons.html` no navegador
2. Os icones serao gerados automaticamente
3. Clique em "Download 192x192" e "Download 512x512"
4. Salve os arquivos baixados em `public/icons/` com os nomes exatos:
   - `icon-192x192.png`
   - `icon-512x512.png`

### Opcao B: Criar Icones Personalizados

Se preferir icones customizados profissionais:

1. Crie uma imagem PNG quadrada de 512x512 pixels
2. Use ferramentas online gratuitas:
   - https://www.pwabuilder.com/imageGenerator
   - https://realfavicongenerator.net/
3. Salve os icones 192x192 e 512x512 em `public/icons/`

**Importante:** Os icones devem ser quadrados e sem transparencia para melhor compatibilidade.

## Passo 2: Testar Localmente

### 2.1 Iniciar o Servidor de Desenvolvimento

```bash
npm install
npm run dev
```

O servidor iniciara em `http://localhost:3000`

### 2.2 Verificar Service Worker

1. Abra o Chrome DevTools (F12)
2. Va para a aba "Application"
3. No menu lateral, clique em "Service Workers"
4. Verifique se o service worker aparece como "activated and running"
5. Verifique o console - deve aparecer: "Service Worker registered successfully"

### 2.3 Verificar Manifest

1. Ainda em DevTools > Application
2. Clique em "Manifest" no menu lateral
3. Verifique:
   - Nome: "Confeitaria Pro - Calculadora de Custos"
   - Display: "standalone"
   - Theme color: "#10b981"
   - Icones: devem aparecer os dois icones (192x192 e 512x512)

### 2.4 Testar Cache (Opcional)

1. Com o app aberto, va em DevTools > Application > Cache Storage
2. Verifique se existe cache "confeitaria-pro-v1" e "confeitaria-pro-runtime"
3. Desligue o servidor (`Ctrl+C`)
4. Atualize a pagina - algumas partes devem funcionar offline

## Passo 3: Testar Instalacao no Android (via Tunnel)

Como PWAs exigem HTTPS, use um tunnel para testar localmente:

### 3.1 Usar Ngrok (Recomendado)

1. Instale o ngrok: https://ngrok.com/download
2. Com o servidor rodando (`npm run dev`), abra outro terminal:
```bash
ngrok http 3000
```
3. Copie a URL HTTPS fornecida (ex: `https://xxxx-xxx-xxx.ngrok-free.app`)
4. Abra essa URL no Chrome do Android
5. Aguarde alguns segundos
6. Clique no menu (3 pontos) > "Instalar app" ou "Adicionar a tela inicial"

### 3.2 Verificar Instalacao

Apos instalar:
- O icone do app deve aparecer na tela inicial do Android
- Ao abrir, o app deve abrir SEM a barra de URL do navegador
- A barra superior deve ter a cor verde (#10b981)

## Passo 4: Build de Producao

### 4.1 Gerar Build

```bash
npm run build
```

Os arquivos serao gerados na pasta `dist/`

### 4.2 Testar Build Localmente

```bash
npm run preview
```

Acesse `http://localhost:4173` e repita os testes da secao 2.

## Passo 5: Deploy em HTTPS

**IMPORTANTE:** PWAs so funcionam em HTTPS (exceto localhost).

### Opcoes de Hospedagem Gratuita com HTTPS Automatico:

#### A) Vercel (Recomendado)

1. Crie conta em https://vercel.com
2. Instale o Vercel CLI:
```bash
npm i -g vercel
```
3. Deploy:
```bash
vercel
```
4. Siga as instrucoes interativas
5. A URL HTTPS sera fornecida automaticamente

#### B) Netlify

1. Crie conta em https://www.netlify.com
2. Instale o Netlify CLI:
```bash
npm i -g netlify-cli
```
3. Deploy:
```bash
netlify deploy --prod
```

#### C) GitHub Pages

1. Crie repositorio no GitHub
2. Instale gh-pages:
```bash
npm install --save-dev gh-pages
```
3. Adicione ao package.json:
```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```
4. Execute:
```bash
npm run deploy
```

### 5.1 Verificar Headers HTTP (Importante)

Apos o deploy, verifique se o servidor esta enviando os headers corretos:

```
Content-Type: application/manifest+json  (para manifest.webmanifest)
Content-Type: application/javascript     (para sw.js)
```

Vercel, Netlify e GitHub Pages ja configuram isso automaticamente.

## Passo 6: Validacao Final

### 6.1 Chrome DevTools - Lighthouse

1. Abra o site em producao
2. DevTools > Lighthouse
3. Selecione "Progressive Web App"
4. Clique "Generate report"
5. Verifique se passa nos criterios PWA

### 6.2 PWA Checklist

- [ ] Service Worker registrado e ativo
- [ ] Manifest.webmanifest valido e linkado
- [ ] Icones 192x192 e 512x512 presentes
- [ ] HTTPS ativo (cadeado verde no navegador)
- [ ] Display mode: standalone
- [ ] Theme color aplicado
- [ ] Instalavel no Android (botao "Instalar app" aparece)
- [ ] Abre sem barra de URL apos instalacao
- [ ] Funciona offline (pelo menos parcialmente)

## Troubleshooting

### "Instalar app" nao aparece no Android

- Verifique se esta em HTTPS
- Verifique se os icones existem em `public/icons/`
- Aguarde 30 segundos apos carregar a pagina
- Limpe o cache do navegador
- Verifique o manifest no DevTools

### Service Worker nao registra

- Verifique o console para erros
- Certifique-se que `public/sw.js` existe
- Verifique se o arquivo foi copiado para `dist/sw.js` no build
- Limpe o cache: DevTools > Application > Clear storage

### App abre com barra de URL

- Verifique `display: "standalone"` no manifest
- Desinstale o app e reinstale
- Verifique se o manifest esta sendo carregado corretamente

### Icones nao aparecem

- Confirme que os arquivos estao em `public/icons/`
- Verifique os nomes exatos: `icon-192x192.png` e `icon-512x512.png`
- Confirme que sao arquivos PNG validos
- Verifique o manifest no DevTools > Application > Manifest

## Arquivos Criados/Modificados

### Novos Arquivos:
- `public/manifest.webmanifest` - Configuracao PWA
- `public/sw.js` - Service Worker
- `public/icons/icon-192x192.png` - Icone pequeno
- `public/icons/icon-512x512.png` - Icone grande
- `generate-icons.html` - Gerador de icones
- `PWA_INSTRUCTIONS.md` - Este arquivo

### Arquivos Modificados:
- `index.html` - Adicionado link do manifest, meta tags e registro do SW
- `vite.config.ts` - Configurado para copiar arquivos public/ no build

## Proximos Passos (Opcional)

Para melhorar ainda mais a PWA:

1. **Offline completo:** Expanda a lista `PRECACHE_URLS` no `sw.js` para incluir todos os assets criticos
2. **Update prompts:** Implemente notificacao quando houver nova versao do app
3. **Background sync:** Sincronize dados quando a conexao voltar
4. **Push notifications:** Implemente notificacoes push
5. **Splash screen:** Adicione splash screen customizada para iOS

## Suporte

Para duvidas sobre PWA:
- Documentacao oficial: https://web.dev/progressive-web-apps/
- MDN PWA Guide: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps
