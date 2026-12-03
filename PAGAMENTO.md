# O que falta para o pagamento funcionar

Hoje a loja **recebe pedidos**, mas **não cobra**. O pedido fica com status "Recebido" e a combinação de pagamento é feita fora do site.

## 1. Conta e credenciais (você faz)
- Criar conta no Mercado Pago (ou outro gateway) e ativar a conta de vendedor.
- Gerar as credenciais de **teste** e depois as de **produção** (Access Token).
- Guardar o token só nas variáveis de ambiente da hospedagem (`MP_ACCESS_TOKEN`). Nunca no GitHub.

## 2. Código (falta implementar)
- Criar a preferência/checkout do Mercado Pago no servidor ao enviar o pedido (valor sempre calculado no servidor, como já é feito).
- Redirecionar o cliente para o pagamento (Checkout Pro) e voltar para uma página de sucesso/erro.
- Rota de webhook (`POST /api/webhooks/mercadopago`) para receber a confirmação e mudar o status do pedido para "Pago". Validar a assinatura do webhook.
- Status de pedido: Aguardando pagamento → Pago → Enviado.

## 3. Frete (falta)
- Definir como cobrar: tabela fixa por região, Correios/Melhor Envio via API, ou retirada/entrega local.
- Somar o frete ao total no servidor.

## 4. Hospedagem
- Publicar em um serviço Node (ex.: Render) com HTTPS. Webhook exige URL pública.
- Disco persistente para `data/` ou, melhor, migrar pedidos para um banco de dados.
- Configurar `ADMIN_PASSWORD` e `MP_ACCESS_TOKEN`.

## 4b. Antes de vender de verdade
- Trocar o catálogo demonstrativo por produtos, preços e fotos reais (com direito de uso).
- Política de privacidade (LGPD), termos, trocas e devoluções.
- Painel administrativo (hoje só existe a API) e proteção contra abuso (limite de requisições).
- Testar o fluxo completo em modo teste antes de ativar o modo produção.
