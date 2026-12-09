# KYOFRAME NEXUS V1.3

## Modo manual gratuito
Abra nexus.html pelo GitHub Pages. Descreva uma missão e crie um fluxo. Copie a tarefa de cada agente para o serviço escolhido, cole a resposta no cartão e passe à próxima etapa. Não há integração direta com serviços externos.

## Modo automático local
Instale Node.js 22 ou superior e Ollama no notebook. Baixe modelos locais compatíveis com sua RAM. Por exemplo, escolha modelos pequenos da biblioteca oficial em https://ollama.com/library (verifique requisitos). Inicie Ollama. Baixe o repositório completo e, no terminal dentro da pasta, execute `node nexus-server.mjs`. Abra `http://127.0.0.1:8787/`. Clique em Verificar servidor local, selecione um modelo instalado para cada agente e execute a missão. Use somente modelos locais para evitar cobranças externas. A API de chat do Ollama é usada com stream=false. O servidor aceita apenas conexões de loopback e não precisa de chaves de API. Não exponha o servidor na internet.

## Limites
O GitHub Pages não executa o servidor Node. O modo automático requer notebook ligado, Ollama instalado e capacidade de processamento. O sistema não executa código proposto pelos modelos nem publica commits automaticamente. Não gera imagens ou vídeos por conta própria. Revise as saídas antes de aplicar. O fluxo de integração foi implementado, mas ainda requer testes de ponta a ponta em ambiente com Ollama.
