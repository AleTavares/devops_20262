# Trabalho em Aula — Aula 14: Chaos Engineering, Governance e Agente DevOps

**Aluno:** Nicolas de Jesus Silva  
**RA:** 6325171

## Implementação

Foi preparado no portfólio `unifaat-devops-portfolio`, em `aula-14/`:

- configuração Compose isolada e scripts para experimentos locais de falha,
  recuperação e pressão de recursos no serviço de notificações;
- relatório de Game Day e registro explícito de resultados ainda não medidos;
- templates de governança, incluindo CODEOWNERS e modelo de pull request;
- design e instruções do DevOps Guardian, schema OpenAPI e três funções Python
  para análise de PR, detecção de drift e geração de runbook;
- configuração Terraform e workflow de integração com Bedrock, desabilitado até
  que credenciais e recursos AWS sejam configurados.

## Validação realizada

As seis verificações locais das funções do agente passaram e o Pylance não
reportou diagnósticos nos arquivos Python.

## Limitações da validação

Os experimentos de chaos não foram executados; portanto, os RTOs permanecem
**não medidos** e nenhuma hipótese de recuperação é declarada como validada.
Docker não estava disponível para executar o Compose. Branch protection não foi
configurada, pois exige alteração das configurações do repositório.

As funções foram testadas localmente, mas não houve deploy ou invocação no AWS
Bedrock. O Terraform e os serviços AWS dependem de credenciais e recursos do
Learner Lab e não foram aplicados. Não foram incluídas capturas de tela ou
evidências de execuções inexistentes.
