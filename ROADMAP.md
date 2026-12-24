# Roadmap — `initdevbr.com.br`

## Segurança e Infraestrutura
- [x] Proteção anti-spam (`_honey` + validação de tempo) nos formulários (`index.html` e `avaliar.html`)
- [x] Escape completo de HTML na confirmação de `avaliar.html`
- [x] Políticas `Content-Security-Policy` e `Referrer-Policy` via `<meta>` em todas as páginas
- [x] Adequação LGPD em `privacidade.html` para formulários públicos via FormSubmit
- [ ] **Cloudflare (plano Free) na frente do domínio `initdevbr.com.br`**
  - Criar conta na Cloudflare e apontar os nameservers no registrador de domínio
  - Ativar SSL/TLS `Full (strict)`
  - Configurar Transform Rules para headers HTTP reais (`HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `CSP` com `frame-ancestors 'none'`)
  - Ativar proteção básica de WAF / anti-bot
