# V8 - Passo 1: comparação com um cardápio real

> Modelo preenchido após navegar no cardápio da Pizzaria Tropykaly (`https://app.cardapioweb.com/tropykaly`) como cliente.

## 1. O que o cliente vê e faz

| Item | No site real (anote o que viu) | No meu sistema | 
| ----- | ----- | ----- | 
| Categorias (pizzas, bebidas...) | Tem menu "Lista de categorias" e barra de busca. Exibe Pizzas Salgadas e Doces, Esfirras, Sanduíches, Hambúrgueres, Sucos, Vitaminas, Refrigerantes, Águas e Batata Frita. | Só pizzas, sem categorias | 
| Como escolhe sabor e tamanho | Primeiro escolhe o tamanho (P, M, G ou GG), que aparece listado como produto com valor "a partir de", e depois escolhe o sabor. Algumas têm preço fixo por tamanho. | Lista de sabores; tamanho P, M ou G | 
| Meia pizza (2 sabores) | Só na GG (permite de 1 a 3 sabores) e cobra o valor do sabor mais caro. Nos tamanhos M e G permite apenas 1 sabor. | Não tem | 
| Adicionais (borda etc.) | Não verifiquei (não abri o fluxo completo de montagem até o final), mas o texto "a partir de" sugere opções que alteram o preço. | Não tem | 
| O que o carrinho mostra | Chamado de "Sacola". Quando vazia, exibe campo para inserir cupom de desconto. (Não verifiquei os detalhes com itens dentro). | Itens, quantidade, subtotal, taxa e total | 
| Entrega ou retirada | Tem o botão "Calcular taxa e tempo de entrega", mostrando que o valor varia conforme o endereço. (Não cheguei a testar a opção de retirada). | Escolhe o tipo; endereço só na entrega | 
| Forma de pagamento | Não verifiquei (só aparece na etapa final de fechamento do pedido). | Pix, dinheiro (com troco) ou cartão na entrega ou na retirada, informativo (V8) | 
| Loja fechada | Mostra o aviso "Fechado • Abrimos às 17h00" e o botão principal fica bloqueado como "Estabelecimento fechado". | Aviso e botão desligado fora do horário (V8) | 
| Como o pedido chega à pizzaria | Não verifiquei o fluxo interno; o menu tem "Entrar/Cadastrar" para o cliente criar conta, mas não verifiquei se o pedido vai pela plataforma ou pelo WhatsApp. | Grava no banco, aparece no painel da cozinha e o cliente envia pelo WhatsApp | 
| Acompanhar o pedido | Existe a aba "Pedidos", provavelmente para acompanhamento (não abri por não ter finalizado compra). | Não tem | 
| Fotos dos produtos | A maioria tem foto (pizzas, bebidas, batata e alguns lanches), mas esfirras aparecem sem imagem. Lanches trazem descrição dos ingredientes. Itens esgotados continuam visíveis, porém apagados com uma faixa laranja "Esgotado". | Não tem (mas itens esgotados também continuam visíveis com o aviso "Esgotado") | 

## 2. O que a pizzaria configura por trás

| Configuração | No site real | No meu sistema | 
| ----- | ----- | ----- | 
| Produtos e preços | Cadastro por categorias, foto, descrição e preço. Nas pizzas, define os tamanhos, limite de sabores por tamanho e a regra de cobrança pelo sabor mais caro. | Admin: sabores e preço por tamanho (V6) | 
| Esgotado | Marca produto por produto como esgotado; ele continua aparecendo no cardápio, mas bloqueado. | Admin: disponível/esgotado (V6); o sabor esgotado continua visível com o aviso 'Esgotado', igual ao site; o desativado some | 
| Taxa de entrega | Calculada de acordo com o endereço/local de entrega do cliente. | Admin: taxa única (V6) | 
| Taxa por bairro | Aparentemente usa cálculo por região/endereço (não verifiquei se é por bairro ou raio de distância). | Não tem | 
| Horário | Configura o horário de funcionamento (exibindo na tela a hora que vai abrir: 17h00). | Admin: abertura e fechamento (V8) | 
| Impressão do pedido | Não verifiquei (área restrita do painel do estabelecimento). | Cozinha: via sem dados pessoais (V8) | 

## 3. O que falta no meu sistema (e por quê)

Apesar de o meu sistema já seguir boas práticas do cardápio real — como manter os sabores esgotados visíveis e sinalizados em vez de simplesmente escondê-los, além de bloquear pedidos fora do horário de funcionamento —, o que mais faz falta hoje é a **divisão de sabores (meia pizza)** e o **suporte a outras categorias de produtos** (como bebidas, esfirras e lanches). Além disso, senti falta de uma **taxa de entrega variável por região/bairro**, fotos nos produtos, cupons de desconto e uma área de conta para o cliente acompanhar o status do pedido sem depender só do WhatsApp.

Como próxima evolução (V9), eu escolheria implementar **meia pizza (2 sabores)** e **outras categorias (especialmente bebidas)**. Isso agrega muito valor real para quem pede pizza e exige decisões interessantes de arquitetura e regra de negócio — como definir se o sistema vai cobrar a média dos sabores ou o valor do sabor mais caro (igual ao site real faz na pizza GG).

Não implementei essas funcionalidades antes porque o foco das versões anteriores foi consolidar o fluxo principal ponta a ponta: estruturar o banco de dados, proteger as rotas e consultas, garantir o cálculo seguro dos valores no servidor e entregar o painel administrativo e da cozinha funcionando com controle de horário e estoque (disponível/esgotado). Adicionar múltiplos sabores ou categorias agora aumentaria bastante a complexidade da modelagem do banco e da interface antes de validar o básico.

## 4. Diferenças discutidas com um colega

Não houve, fiz a comparação sozinho.