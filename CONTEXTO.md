# Contexto do projeto
Projeto: sistema de pedidos da Pizzaria do Seu João.
Fluxo: registrar cliente e pedido (retirada ou entrega), escolher sabor e
tamanho, avisar se o sabor acabou, calcular o total (+ taxa de entrega),
avisar a cozinha e confirmar por WhatsApp.
Versão atual: V1 (o que já funciona: cardápio na tela a partir da lista de
sabores, sabor esgotado sinalizado, carrinho com adicionar e remover, total
em reais)
Stack atual: HTML, CSS e JavaScript puro no navegador, sem servidor
Regras: sabor indisponível não entra no pedido; total recalculado no
servidor; preço congelado no item; valores em centavos; telefone só com
dígitos e prefixo 55.
Convenções: código em português, interface em pt-BR, JavaScript puro,
commits no padrão feat/fix/docs.
Segurança e privacidade: coletar só o necessário; sem segredos no
código; consultas parametrizadas; dados fictícios em desenvolvimento.