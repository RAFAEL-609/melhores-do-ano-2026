# Portal de votação – Melhores do Ano 2026 (passo a passo)

## 1. Planilha e script (5 min)
1. Crie uma Planilha Google nova: "Melhores do Ano 2026 – Votos".
2. Menu **Extensões > Apps Script**. Apague o que estiver lá e cole o conteúdo de `Code.gs`. Salve.
3. Clique em **Implantar > Nova implantação** > tipo **App da Web**.
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
4. Autorize com a sua conta e copie o endereço que termina em **/exec**.
5. Em **Configurações do projeto** (engrenagem) > **Propriedades do script** > **Adicionar propriedade do script**: Propriedade `SENHA`, Valor = a senha dos resultados. A senha nunca vai para o repositório, que é público.

## 2. Ligar o site à planilha
Abra `index.html` num editor de texto, procure `const SCRIPT_URL = "";` e cole o endereço entre as aspas.
(Sem o endereço, o site roda em "modo de demonstração" e não grava nada.)

## 3. Publicar
O site é o `index.html` **mais a pasta `assets/`** (besouro, troféu e asas). Os dois precisam ir juntos, lado a lado. Pode ser publicado em qualquer hospedagem:
- No domínio da Comunicação (melhoresdoano.agenciabesouro.com), subindo o index.html e a pasta assets na raiz; ou
- Netlify Drop (app.netlify.com/drop): arrastar a pasta do projeto inteira.

## Como funciona
- Votante escolhe a unidade (RJ, SP ou POA) e vota em todas as categorias dela (Parte 1). Uma tela de transição avisa que começa a Parte 2, com as 5 categorias nacionais. Não dá para pular: o envio só libera com todas respondidas.
- Cada aparelho vota uma vez: o site guarda um código no navegador e a planilha recusa um segundo envio com o mesmo código.
- Resultados: botão "Ver resultados (organização)" + senha (guardada nas Propriedades do script). A senha é conferida pela planilha, não fica no site nem no repositório.
- Os votos ficam na aba "Votos" (uma linha por categoria votada, sem nome de quem votou).

## Limite do "um voto por aparelho"
Quem apagar os dados do navegador ou usar outro navegador/aba anônima consegue votar de novo. Para a confraternização é suficiente; impedir 100% exigiria login.

## Teste antes de divulgar (10 min)
1. Abra o site no celular e faça um voto completo de teste.
2. Confira se apareceram as linhas na aba "Votos" da planilha.
3. Tente votar de novo no mesmo celular: deve aparecer "Você já votou!".
4. Entre em "Ver resultados" com a senha e confira a apuração.
5. Apague as linhas de teste da aba "Votos" (deixe só o cabeçalho) antes de divulgar o link.

## Ajustes
- Indicados e categorias ficam no começo do script do index.html (blocos UNIDADES e NACIONAL).
- Para trocar a senha, altere a propriedade SENHA em Configurações do projeto > Propriedades do script (vale na hora, sem nova implantação).
