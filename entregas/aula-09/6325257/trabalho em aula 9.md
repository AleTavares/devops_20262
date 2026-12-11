# **Trabalho em Aula — Aula 09: Tagging e AI Review**

**Aluno:** Luiza Carneiro Rolfsen  
**RA:** 6325257  
**Data:** 10/12/2026

## **Parte 1 — Estratégia de Tagging**

### **1\. Estratégia de tagging para a TechNova**

A TechNova deve adotar uma estratégia que combine tags imutáveis baseadas no commit com tags de versão semântica para releases oficiais.

Como a equipe realiza vários commits por dia, publica releases quinzenais e precisa permitir testes e rollback, cada imagem deve poder ser identificada de forma única. Assim, é possível saber exatamente qual código está sendo executado e retornar a uma versão anterior caso ocorra algum problema.

As tags de release devem seguir o padrão de versionamento semântico (`MAJOR.MINOR.PATCH`), por exemplo, `1.2.3`. Para imagens de desenvolvimento e testes, devem ser utilizadas tags que identifiquem o branch, o Pull Request ou o commit correspondente.

### **2\. Tags para cada tipo de evento**

| Evento | Tag sugerida | Justificativa |
| ----- | ----- | ----- |
| Push para `main` | `main-<sha-curto>` | Identifica de forma única a imagem gerada a partir de cada commit integrado à branch principal. Facilita rastreamento e rollback. |
| Push para `develop` | `develop-<sha-curto>` | Identifica as versões em desenvolvimento e permite que a equipe teste alterações antes de integrá-las à `main`. |
| Git tag `v1.2.3` | `1.2.3` ou `v1.2.3` | Representa uma release oficial, com versão clara e específica. Deve ser preservada para permitir reproduzir e recuperar a versão publicada. |
| Pull Request | `pr-<número>-<sha-curto>` | Identifica a imagem temporária de cada PR, permitindo que QA e revisores testem as alterações sem confundi-las com uma release oficial. |

O `<sha-curto>` representa uma parte curta e identificável do hash do commit. As tags de commit e de release devem ser tratadas como imutáveis, evitando reutilizar uma mesma tag para conteúdos diferentes.

Para o QA, também podem ser utilizadas versões de pré-lançamento, como `1.2.3-rc.1`, antes da publicação da release oficial.

### **3\. Tags que nunca devem ir para produção**

As tags que não devem ser utilizadas como referência de implantação em produção são:

* `latest`: é uma tag mutável e pode apontar para imagens diferentes ao longo do tempo. Isso dificulta saber exatamente qual versão está em execução.  
* `develop`: identifica código em desenvolvimento, que pode conter alterações ainda não validadas.  
* `pr-*`: identifica imagens temporárias de Pull Requests, que não representam releases aprovadas.  
* `main` ou `dev` sem identificação do commit: podem ser atualizadas e passar a apontar para outra imagem.

Em produção, devem ser utilizadas tags de releases específicas e imutáveis, preferencialmente acompanhadas do digest da imagem. Isso permite identificar exatamente o artefato implantado e realizar rollback com segurança.

## **Parte 2 — O que a IA deve revisar em um PR**

### **Lista de 10 itens para AI Review**

| \# | O que verificar | Severidade | Humano também revisa? |
| ----- | ----- | ----- | ----- |
| 1 | Secrets ou credenciais inseridos diretamente no código, como senhas, tokens e chaves de API. | CRITICAL | Sim |
| 2 | Vulnerabilidades de segurança, como SQL Injection, command injection e ausência de validação de entradas. | CRITICAL | Sim |
| 3 | Falhas de autenticação e autorização, como permitir que um usuário acesse recursos de outro sem permissão. | HIGH | Sim |
| 4 | Exposição de dados sensíveis em mensagens de erro, respostas da API ou logs. | HIGH | Sim |
| 5 | Consultas ineficientes ao banco de dados, como problemas de N+1 queries e operações desnecessárias. | MEDIUM | Sim |
| 6 | Possíveis erros de lógica, tratamento inadequado de exceções e ausência de validação de casos de erro. | HIGH | Sim |
| 7 | Ausência ou insuficiência de testes automatizados para as funcionalidades alteradas. | HIGH | Sim |
| 8 | Duplicação de código, funções muito extensas e complexidade desnecessária. | MEDIUM | Sim |
| 9 | Inconsistências de nomenclatura e organização em relação aos padrões do projeto. | LOW | Não obrigatoriamente |
| 10 | Alterações em contratos da API ou documentação desatualizada em relação ao comportamento implementado. | MEDIUM | Sim |

As severidades indicam a prioridade de análise. Um problema CRITICAL deve impedir a aprovação do PR até ser corrigido. Os demais também podem bloquear o merge conforme o risco e as regras definidas pelo time.

### **Discussão**

**1\. Quais itens a IA é melhor que humanos para verificar?**

A IA é especialmente útil para identificar padrões repetitivos e problemas que podem ser procurados sistematicamente no código, como:

* Secrets e credenciais expostos.  
* Padrões conhecidos de vulnerabilidades.  
* Problemas de nomenclatura e formatação.  
* Duplicação de código.  
* Ausência de testes para trechos alterados.  
* Possíveis consultas ineficientes.

Ela consegue analisar grandes quantidades de código rapidamente e aplicar checklists de maneira consistente. Mesmo assim, suas identificações precisam ser validadas.

**2\. Quais itens apenas humanos conseguem revisar bem?**

A revisão humana é essencial para avaliar aspectos que dependem de contexto e julgamento, como:

* Se a lógica de negócio atende às necessidades reais do sistema.  
* Se a arquitetura escolhida é adequada para o projeto.  
* Se a experiência de uso é simples e intuitiva.  
* Se uma alteração faz sentido para os objetivos do produto.  
* Se os riscos e impactos de uma mudança foram compreendidos corretamente.

A IA pode ajudar nessas avaliações, mas não substitui o conhecimento do negócio e as decisões da equipe.

**3\. Em qual cenário eu NÃO confiaria na IA?**

Não confiaria exclusivamente na IA para aprovar uma alteração crítica de segurança ou uma mudança complexa na lógica de negócio. Ela pode não compreender todo o contexto do sistema, deixar passar vulnerabilidades ou apontar problemas que não existem (falsos positivos).

Por isso, a IA deve funcionar como apoio à revisão, enquanto a decisão final deve considerar testes, análise humana e os critérios de qualidade do projeto.

## **Conclusão**

A estratégia de tagging permite identificar e rastrear cada imagem Docker, facilitando testes, releases e rollback. Já a revisão com IA ajuda a encontrar problemas nos Pull Requests com mais rapidez e consistência. Entretanto, é importante utilizar tags específicas e imutáveis em produção e manter a revisão humana para validar decisões técnicas e regras de negócio.

