"""Teste local das Lambda functions (sem AWS)."""
import importlib.util
import json
import os
import sys

BASE = os.path.dirname(os.path.abspath(__file__))


def load_handler(name):
    """Carrega lambdas/<name>/handler.py com um nome de módulo único."""
    path = os.path.join(BASE, 'lambdas', name, 'handler.py')
    spec = importlib.util.spec_from_file_location(f'handler_{name}', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def make_event(action_group, api_path, params):
    return {
        'actionGroup': action_group,
        'apiPath': api_path,
        'httpMethod': 'POST',
        'requestBody': {
            'content': {
                'application/json': {
                    'properties': [{'name': k, 'value': v} for k, v in params.items()]
                }
            }
        }
    }


def call(module, event):
    result = module.lambda_handler(event, None)
    assert result['response']['httpStatusCode'] == 200
    return json.loads(result['response']['responseBody']['application/json']['body'])


failures = 0


def check(condition, label):
    global failures
    print(f"  {'OK ' if condition else 'FALHOU'} {label}")
    if not condition:
        failures += 1


# Teste 1: Analyze PR (diff problemático)
print('=== Teste: Analyze PR (diff com problemas) ===')
body = call(load_handler('analyze_pr'), make_event('pr-analyzer', '/analyze-pr', {
    'prNumber': '1',
    'repoName': 'test/repo',
    'diff': 'password = "admin123"\nFROM node:latest',
    'prTitle': 'update stuff'
}))
print(f"  Findings: {len(body['findings'])}")
print(f"  Risco: {body['riskLevel']}")
print(f"  Recomendação: {body['recommendation']}")
for f in body['findings']:
    print(f"    [{f['severity']}] {f['message']}")
check(body['riskLevel'] == 'high', 'risco alto por senha hardcoded')
check(body['recommendation'] == 'request_changes', 'recomenda request_changes')
check(any('senha' in f['message'] for f in body['findings']), 'detecta senha hardcoded')
check(any('USER' in f['message'] for f in body['findings']), 'detecta Dockerfile sem USER')
check(any('conventional' in f['message'] for f in body['findings']), 'detecta título fora do padrão')
print()

# Teste 2: Analyze PR (diff limpo)
print('=== Teste: Analyze PR (diff limpo) ===')
body = call(load_handler('analyze_pr'), make_event('pr-analyzer', '/analyze-pr', {
    'diff': '+console.log("ok")',
    'prTitle': 'feat(api): adicionar rota de saude'
}))
print(f"  Findings: {len(body['findings'])} | Risco: {body['riskLevel']} | {body['recommendation']}")
check(body['findings'] == [], 'sem findings')
check(body['recommendation'] == 'approve', 'recomenda approve')
print()

# Teste 3: Detect drift
print('=== Teste: Detect Drift ===')
body = call(load_handler('detect_drift'), make_event('drift-detector', '/detect-drift', {
    'terraformDir': 'terraform/notifications',
    'environment': 'staging'
}))
print(f"  hasDrift: {body['hasDrift']}")
for r in body['driftedResources']:
    print(f"    {r['resourceType']}.{r['resourceName']} {r['attribute']}: esperado {r['expected']} / atual {r['actual']}")
check(body['hasDrift'] is True, 'retorna drift simulado')
check(len(body['remediationSteps']) > 0, 'retorna passos de remediação')
print()

# Teste 4: Generate runbook
print('=== Teste: Generate Runbook ===')
body = call(load_handler('generate_runbook'), make_event('runbook-generator', '/generate-runbook', {
    'scenario': 'OOM Kill no technova-notifications',
    'severity': 'high',
    'affectedServices': 'technova-notifications, technova-api'
}))
print(f"  Título: {body['title']}")
print(f"  Passos: {len(body['steps'])}")
for s in body['steps']:
    print(f"    {s['order']}. {s['action']} -> {s['command']}")
check(len(body['steps']) == 4, 'runbook com 4 passos')
check('technova-notifications' in body['steps'][0]['command'], 'usa o primeiro serviço afetado')
print()

if failures:
    print(f'❌ {failures} verificação(ões) falharam')
    sys.exit(1)
print('✅ Testes locais OK!')
