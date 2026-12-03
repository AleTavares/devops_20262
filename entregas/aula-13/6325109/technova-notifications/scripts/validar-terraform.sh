#!/bin/bash
# terraform fmt/init/validate (sem backend, sem credenciais) e validação de sintaxe dos workflows
BASE="$(cd "$(dirname "$0")/.." && pwd)"
cd "$BASE/terraform/notifications" || exit 1
{
  echo "# terraform version"; terraform version | head -1
  echo; echo "# terraform fmt -check"; terraform fmt -check -recursive; echo "exit=$?"
  echo; echo "# terraform init -backend=false"; terraform init -backend=false -input=false 2>&1 | tail -8
  echo; echo "# terraform validate"; terraform validate 2>&1; echo "exit=$?"
  echo; echo "# YAML dos workflows"
  python3 - <<'EOF'
import glob, sys
try:
    import yaml
except ImportError:
    print("PyYAML ausente - pulando"); sys.exit(0)
for f in sorted(glob.glob("../../.github/workflows/*.yml")):
    yaml.safe_load(open(f, encoding="utf-8")); print("OK", f.split("/")[-1])
EOF
} 2>&1 | tee "$BASE/evidencias/terraform-validate.txt"
