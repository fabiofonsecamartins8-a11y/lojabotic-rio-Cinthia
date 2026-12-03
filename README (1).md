# Cinthia Beauty

Loja demonstrativa para revendedora independente. Não representa uma loja oficial de O Boticário ou de qualquer fabricante.

## Requisitos
- Node.js 20 ou superior
- npm

## Rodar no computador
1. Instale Node.js: https://nodejs.org/
2. Abra o terminal dentro desta pasta.
3. Execute `npm install` (este projeto não tem dependências externas, mas o comando pode ser usado normalmente).
4. Defina a variável `ADMIN_PASSWORD` antes de iniciar o servidor.
   - Windows PowerShell: `$env:ADMIN_PASSWORD="uma-senha-forte"`
   - macOS/Linux: `export ADMIN_PASSWORD="uma-senha-forte"`
5. Execute `npm start`.
6. Acesse http://localhost:3000

## Publicar
Suba os arquivos para um repositório GitHub e conecte-o a um serviço de hospedagem Node.js, como Render.
- Build command: `npm install`
- Start command: `npm start`
- Configure `ADMIN_PASSWORD` nas variáveis de ambiente da hospedagem.
- Use armazenamento persistente para a pasta `data`, ou migre os pedidos para um banco de dados antes de uso comercial.

## Atenção antes de vender
- O catálogo em `data/products.json` é apenas demonstrativo. Atualize nomes, preços, descrições e disponibilidade.
- O carrinho e o envio de pedidos funcionam neste MVP. O pedido fica salvo em `data/orders.json`.
- A consulta de pedido usa número do pedido e e-mail.
- As rotas administrativas `/api/admin/orders` permitem listar pedidos e atualizar status/rastreio enviando o cabeçalho `x-admin-password` com a senha configurada. Ainda não há uma interface administrativa pronta.
- Mercado Pago e cálculo de frete ainda NÃO estão integrados. Não anuncie pagamento online ou frete automático até concluir essas integrações e testar.
- Não coloque tokens, senhas, `.env` ou dados pessoais no GitHub.
- Antes de receber pagamentos reais, implemente autenticação administrativa robusta, proteção contra abuso, validação e confirmação de webhooks, política de privacidade/LGPD, termos e política de troca/devolução.
- Verifique os direitos de uso de fotos, logotipos e materiais das marcas. Use apenas imagens autorizadas.
- O armazenamento em arquivo JSON é apenas para protótipo. Para produção, use banco de dados e backup.

## Estrutura
- `public/`: tudo o que o navegador pode acessar
  - `index.html`: página da loja
  - `style.css`: identidade visual
  - `app.js`: catálogo, busca, carrinho, checkout de pedido e consulta
- `server.js`: API e servidor Node (só serve arquivos da pasta `public/`)
- `data/products.json`: catálogo demonstrativo
- `data/orders.json`: criado automaticamente ao receber pedidos (não vai para o GitHub)
- `.env.example`: modelo das variáveis de ambiente

## API
- `GET /api/products`: lista produtos
- `POST /api/orders`: cria pedido (o preço é sempre recalculado no servidor pelo catálogo)
- `GET /api/orders/:id?email=...`: consulta status/rastreio
- `GET /api/admin/orders` e `PATCH /api/admin/orders/:id`: exigem o cabeçalho `x-admin-password`
- `GET /healthz`: verificação de saúde para a hospedagem
