# Tokio Marine | Demo Leads Quentes

Front simplificado para teste do atendimento via Genesys Web Messenger.

## Como testar

1. Acesse a página publicada.
2. Escolha um cenário.
3. Leia a explicação do que pode acontecer na conversa.
4. Clique em **Abrir chat**.
5. Realize o teste conversando com o AVA.

## Cenário sem dados anteriores

O primeiro cenário simula um atendimento sem cotação identificada. Nesse caso, os campos principais são enviados vazios para evitar reaproveitamento de massa anterior.

## Observação técnica

A massa está inserida diretamente no `index.html`, dentro de `window.TOKIO_SCENARIOS`. Não é necessário fazer upload de CSV.
