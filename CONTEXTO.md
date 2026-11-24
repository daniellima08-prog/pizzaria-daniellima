# Contexto do projeto
Projeto: sistema de pedidos da Pizzaria do Seu João.
Fluxo: registrar cliente e pedido (retirada ou entrega), escolher sabor e tamanho, avisar se o sabor acabou, calcular o total (+ taxa de entrega), avisar a cozinha e confirmar por WhatsApp.
Versão atual: V3 (em andamento — V2 concluída com cardápio, carrinho, formulário validado e envio pelo WhatsApp; agora migrando cardápio e cálculo do pedido para API no backend).
Stack atual: HTML/CSS/JS | Node.js + Express (dados em memória).
Regras: sabor indisponível não entra no pedido; total recalculado no servidor (ignorando valores enviados pelo cliente); preço congelado no item; valores em centavos; telefone só com dígitos e prefixo 55; entrega exige endereço e cobra taxa fixa.
Convenções: código em português, interface em pt-BR, JavaScript puro, commits no padrão feat/fix/docs/chore/test, desenvolvimento em branches com Pull Request.
Segurança e privacidade: coletar só o necessário; sem segredos no código; dados fictícios em desenvolvimento.