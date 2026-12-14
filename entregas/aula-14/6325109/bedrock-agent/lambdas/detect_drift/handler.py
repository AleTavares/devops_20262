"""Detecção de drift de infraestrutura."""
import json


def lambda_handler(event, context):
    """Detecta drift entre estado declarado e real."""
    parameters = extract_parameters(event)
    terraform_dir = parameters.get('terraformDir', '')
    environment = parameters.get('environment', 'staging')

    # Em produção: executar `terraform plan -detailed-exitcode` em terraform_dir.
    # Aqui: simulamos um padrão comum de drift (SG alterado manualmente).
    drifted_resources = [
        {
            'resourceType': 'aws_security_group',
            'resourceName': 'technova-notifications-sg',
            'attribute': 'ingress.cidr_blocks',
            'expected': '["10.0.0.0/16"]',
            'actual': '["0.0.0.0/0"]'
        }
    ]

    remediation = [
        'Executar: terraform apply -target=aws_security_group.notifications',
        'Verificar quem alterou o SG manualmente (CloudTrail)',
        'Adicionar SCP para impedir alterações manuais'
    ]

    result = {
        'hasDrift': True,
        'terraformDir': terraform_dir,
        'environment': environment,
        'driftedResources': drifted_resources,
        'remediationSteps': remediation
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
