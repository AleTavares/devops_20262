# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Leonardo Rafael Contini Costa
**RA:** 6325054
**Data de entrega:** 10 de dezembro

## Fork do Desafio

- URL do fork: https://github.com/leonardocontini/implement_Moodle
- Branch principal com a solução: main
- Commit final: https://github.com/Leonardocontini/implement_Moodle/commit/cda70c2cb4746740882e1264cfa756956533ff29

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.
> Coloque aqui os links diretos para cada uma.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: https://github.com/Leonardocontini/implement_Moodle/blob/main/prints/Screenshot%20do%20Moodle%20em%20localhost%3A8080.png

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/Leonardocontini/implement_Moodle/tree/main/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/Leonardocontini/implement_Moodle/tree/main/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/Leonardocontini/implement_Moodle/tree/main/terraform/modules/database
- [x] Screenshot `terraform validate`: https://github.com/Leonardocontini/implement_Moodle/blob/main/prints/terraform%20validate.png
- [x] Screenshot `terraform plan` sem erros: https://github.com/Leonardocontini/implement_Moodle/blob/main/prints/terraform%20plan.png

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/Leonardocontini/implement_Moodle/blob/main/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/Leonardocontini/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml
- [x] Screenshot ou link da execução no GitHub Actions: https://github.com/Leonardocontini/implement_Moodle/tree/main/prints/Screenshots%20da%20execu%C3%A7%C3%A3o%20no%20GitHub%20Actions

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: https://github.com/Leonardocontini/implement_Moodle/tree/main/.kiro/specs/compute-module-security-fixes
- [x] Screenshot do Kiro Workflow: https://github.com/Leonardocontini/implement_Moodle/blob/main/prints/Kiro%20Workflow.png
- [x] Descrição: O Kiro Workflow analisou o módulo compute do Terraform e identificou cinco defeitos críticos. Entre eles, senha do Moodle em texto claro no código e um heredoc mal configurado que impedia o Docker Compose de funcionar. O workflow sugeriu as correções e elas foram aplicadas nos arquivos user_data.sh e main.tf. Isso garantiu que nenhuma credencial ficasse exposta no repositório e que o Moodle subisse corretamente no boot da EC2. Sem essa análise, o deploy na AWS falharia silenciosamente.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando: https://github.com/Leonardocontini/implement_Moodle/blob/main/prints/pytest%20-v.png
- [x] Commits semânticos presentes: https://github.com/Leonardocontini/implement_Moodle/commits/main/

## Observações

Dificuldades encontradas: O principal desafio foi a configuração do user_data.sh, especialmente o heredoc do docker-compose.yml que exige controle preciso de quais variáveis são do Terraform e quais são do shell. A EC2 t3.micro com apenas 1 GB de RAM também exigiu a criação de swap para o Moodle não ser morto pelo sistema operacional.

Decisões de arquitetura: O RDS foi colocado em subnets privadas sem IP público e com acesso restrito ao Security Group da EC2, aplicando defesa em profundidade. O LabInstanceProfile foi usado diretamente sem criar recursos IAM, respeitando as restrições do Learn Lab. A porta 80 foi escolhida no lugar de 8080 pois é a que o Security Group libera publicamente na AWS.

Todo o uso de IA foi feito com o Kiro e está documentado na pasta Kiro IA Relatório do repositório.

## Ferramentas de IA utilizadas

kiro