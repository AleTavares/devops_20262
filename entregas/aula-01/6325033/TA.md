# TA — Trabalho Anterior | Aula 01: Git e Docker

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

Qual é a principal diferença entre um sistema de controle de versão **centralizado** e um **distribuído**?

- [ ] A) No centralizado, apenas o líder técnico pode fazer commits
- [x] B) No distribuído, cada desenvolvedor possui uma cópia completa do histórico do projeto
- [ ] C) No distribuído, não é possível trabalhar com branches
- [ ] D) No centralizado, o código é armazenado apenas localmente

**Resposta: B) No distribuído, cada desenvolvedor possui uma cópia completa do histórico do projeto**

**Justificativa:** No modelo distribuído cada clone carrega o histórico completo, então dá para trabalhar e consultar versões mesmo sem o servidor central.

## Questão 2

No fluxo básico do Git, qual é a ordem correta das operações para salvar alterações e enviá-las ao servidor?

- [ ] A) `git commit` → `git add` → `git push`
- [x] B) `git add` → `git commit` → `git push`
- [ ] C) `git push` → `git add` → `git commit`
- [ ] D) `git commit` → `git push` → `git add`

**Resposta: B) `git add` → `git commit` → `git push`**

**Justificativa:** Primeiro o `git add` coloca as alterações na staging area, depois o `git commit` grava no repositório local e só então o `git push` envia para o remoto.

## Questão 3

Qual é a principal diferença entre um Container e uma Máquina Virtual?

- [ ] A) Containers são mais seguros que Máquinas Virtuais em todos os cenários
- [ ] B) Máquinas Virtuais só funcionam em servidores, containers funcionam em laptops
- [x] C) Containers compartilham o kernel do host e isolam apenas o processo, enquanto VMs virtualizam um SO completo
- [ ] D) Containers não permitem instalar dependências, VMs permitem

**Resposta: C) Containers compartilham o kernel do host e isolam apenas o processo, enquanto VMs virtualizam um SO completo**

**Justificativa:** O container reaproveita o kernel do host e isola o processo, enquanto a VM sobe um sistema operacional inteiro sobre o hypervisor, por isso é mais pesada.

## Questão 4

Por que no Dockerfile copiamos o `package.json` ANTES de copiar o restante do código-fonte?

- [ ] A) Porque o `package.json` deve estar sempre no topo da imagem por convenção
- [x] B) Porque assim a camada de `npm install` é reaproveitada do cache quando apenas o código muda, acelerando o build
- [ ] C) Porque o Docker exige que arquivos JSON sejam copiados primeiro
- [ ] D) Porque o `package.json` precisa ser validado antes de qualquer outra operação

**Resposta: B) Porque assim a camada de `npm install` é reaproveitada do cache quando apenas o código muda, acelerando o build**

**Justificativa:** Copiando o `package.json` antes, a camada do `npm install` só é refeita quando as dependências mudam; mudar só o código reaproveita o cache e acelera o build.
