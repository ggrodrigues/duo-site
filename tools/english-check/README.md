# Duo English Check

Ferramenta estática do Duo Tools para praticar três situações de inglês profissional e demonstrar uma página personalizada de captação para consultores de cursos.

## Funcionamento

- `index.html` e `styles.css`: interface responsiva, sem dependências.
- `core.mjs`: questões, pontuação e funções puras de configuração, resumo e links.
- `app.mjs`: fluxo do desafio e personalização.
- O módulo de configuração gera `#config=v1.<base64url>` a partir de nome, marca, WhatsApp e link HTTPS da foto. A codificação permite compartilhar dados públicos; não é criptografia ou verificação de vínculo com uma escola.
- As respostas do aluno e os objetivos ficam somente na memória da página. Recarregar inicia outro desafio. Não há servidor, cadastro ou transmissão automática.
- O WhatsApp é aberto somente por ação do visitante, com um texto que ele pode revisar antes de enviar. A demonstração sem consultor configurado oferece copiar o resumo; a consulta comercial à DUO pede personalização da ferramenta, e não aulas de inglês.
- O resultado informa acertos somente nas três situações. Não produz nível CEFR, diagnóstico, avaliação de pronúncia ou fluência.

## Publicação

Publicar esta pasta em `/tools/english-check/` junto da logo original em `/assets/site/logo-duo-solucoes.svg`. Servir por HTTP ou HTTPS, pois os scripts são módulos. Não exige build, chave de API ou biblioteca externa.

## Conferência

`node --check core.mjs` e `node --check app.mjs` conferem a sintaxe. A verificação de interface deve completar o desafio, rever questões, conferir resultados, personalizar o link, abrir esse link em uma nova página, copiar o resumo e testar o encaminhamento voluntário ao WhatsApp. Conferir também URL malformada, foto indisponível e telefone inválido.
