# Duo English Check

Desafio de inglês profissional com cinco situações, acessível pelo navegador. O consultor pode criar um link com seu nome, marca e WhatsApp. O aluno consegue experimentar a atividade sem cadastro.

## As cinco situações

| Situação | Tarefa | Devolutiva |
| --- | --- | --- |
| 1. Um pedido do cliente | Ouvir o pedido e identificar o documento e o prazo. | Um ponto por informação correta. |
| 2. Um horário para a reunião | Ler a mensagem e identificar o dia aceito e o horário que precisa ser combinado. | Um ponto por informação correta. |
| 3. Apresente sua função | Gravar em inglês uma apresentação sobre a função e uma atividade de trabalho. | O professor pode ouvir a gravação e conferir os dois critérios da atividade. |
| 4. Renegocie a entrega do relatório | Escrever ao cliente explicando o atraso e propondo novo prazo. | O professor pode ler a mensagem e avaliar a explicação e o prazo proposto. |
| 5. Responda ao cliente | Ouvir o pedido e gravar uma resposta oferecendo os resultados preliminares antes da reunião. | O professor pode avaliar se a resposta atende ao pedido e comunica o compromisso. |

A correção automática abrange quatro informações das questões de compreensão. A escrita e as duas gravações são opcionais e aguardam leitura ou escuta por um professor. O resultado descreve o desempenho nesta atividade. Não atribui nível CEFR.

## Privacidade e compartilhamento

- O link personalizado contém os dados públicos de identificação e contato do consultor. Esses dados são codificados no fragmento da URL. Qualquer pessoa com o link pode lê-los.
- As respostas ficam na memória da página. O aluno pode pular as atividades de produção ou permitir o uso do microfone para as tarefas de fala.
- O resultado preliminar e a cópia pessoal ficam disponíveis sem cadastro. Para pedir a avaliação completa, o participante informa nome e WhatsApp e autoriza o compartilhamento das respostas entregues. O cadastro e as evidências passam ao destinatário pelo canal que o aluno escolher; o site não mantém uma base central de contatos.
- No link personalizado a mensagem abre no WhatsApp do consultor. Na demonstração é possível informar o número ou escolher o contato. A mensagem inclui o pedido, o WhatsApp para retorno, o resultado e o texto escrito, quando entregue. As gravações ficam na ficha HTML que o aluno baixa e anexa como documento. Em dispositivos compatíveis é possível compartilhar o arquivo pelo seletor do sistema.
- Quem receber a ficha pode acessar seus dados e evidências. O professor revisa os critérios, salva o parecer e prepara a devolutiva no WhatsApp informado pelo aluno.
- Ao recarregar a página, o aluno inicia uma nova tentativa. Arquivos que ele tiver salvo e mensagens que tiver enviado seguem nos destinos escolhidos.

## Código e publicação

`assessment.mjs` reúne as atividades, critérios, pontuação e resumo. `core.mjs` cuida do perfil do consultor e dos links. `app.mjs` conduz a navegação e os controles de compartilhamento.

Esta revisão está preparada para publicação no catálogo, com a rota prevista `/tools/english-check/`. A publicação em produção depende da integração da revisão ao site. Para testar em desenvolvimento, sirva a raiz do site por HTTP em localhost. Para uso público, sirva por HTTPS, com os módulos, mídias e fontes da ferramenta e o logotipo em `/assets/site/logo-duo-solucoes.svg`.
