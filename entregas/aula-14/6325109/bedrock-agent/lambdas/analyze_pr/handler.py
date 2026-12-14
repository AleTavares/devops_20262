"""Análise automatizada de Pull Requests."""
import json
import re


def lambda_handler(event, context):
    """Analisa diff de PR buscando problemas."""
    parameters = extract_parameters(event)
    diff = parameters.get('diff', '')
    pr_title = parameters.get('prTitle', '')

    findings = []

    # Segurança: credentials hardcoded
    security_patterns = [
        (r'password\s*=\s*["\'].+["\']', 'Possível senha hardcoded'),
        (r'(api_key|secret|token)\s*=\s*["\'].+["\']', 'Possível secret hardcoded'),
        (r'0\.0\.0\.0/0', 'CIDR aberto — acesso irrestrito'),
    ]
    for pattern, message in security_patterns:
        if re.search(pattern, diff, re.IGNORECASE):
            findings.append({
                'type': 'security',
                'severity': 'error',
                'message': message,
                'suggestion': 'Use variáveis de ambiente ou AWS Secrets Manager'
            })

    # Docker: boas práticas
    if 'Dockerfile' in diff or 'FROM ' in diff:
        if 'USER' not in diff:
            findings.append({
                'type': 'security',
                'severity': 'warning',
                'message': 'Dockerfile sem USER — rodará como root',
                'suggestion': 'Adicionar USER non-root'
            })
        if 'HEALTHCHECK' not in diff:
            findings.append({
                'type': 'improvement',
                'severity': 'warning',
                'message': 'Dockerfile sem HEALTHCHECK',
                'suggestion': 'Adicionar HEALTHCHECK instruction'
            })

    # Conventional commits no título
    valid_prefixes = 'feat|fix|docs|style|refactor|test|chore|ci'
    if pr_title and not re.match(rf'^({valid_prefixes})(\(.+\))?: .+', pr_title):
        findings.append({
            'type': 'style',
            'severity': 'info',
            'message': f'Título não segue conventional commits: "{pr_title}"',
            'suggestion': 'Formato: tipo(escopo): descrição'
        })

    # Resultado
    risk_level = 'high' if any(f['severity'] == 'error' for f in findings) else 'low'
    recommendation = 'request_changes' if risk_level == 'high' else 'approve'

    result = {
        'summary': f'{len(findings)} finding(s). Risco: {risk_level}',
        'riskLevel': risk_level,
        'findings': findings,
        'recommendation': recommendation
    }
    return format_response(event, result)


def extract_parameters(event):
    props = event.get('requestBody', {}).get('content', {}).get(
        'application/json', {}).get('properties', [])
    return {p['name']: p['value'] for p in props}


def format_response(event, result):
    return {
        'messageVersion': '1.0',
        'response': {
            'actionGroup': event.get('actionGroup', ''),
            'apiPath': event.get('apiPath', ''),
            'httpMethod': 'POST',
            'httpStatusCode': 200,
            'responseBody': {
                'application/json': {
                    'body': json.dumps(result, ensure_ascii=False)
                }
            }
        }
    }
