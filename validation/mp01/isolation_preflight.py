"""Fail-closed configuration preflight for local ECS QA (not a network sandbox)."""
import argparse
import os
from pathlib import Path

LOCAL_URL = 'http://127.0.0.1:54321'
URL_KEYS = ('SUPABASE_URL', 'VITE_SUPABASE_URL')
BLOCKED = ('SUPABASE_', 'VITE_SUPABASE_', 'LOVABLE_', 'STRIPE_', 'PAYPAL_',
           'GROQ_', 'OPENAI_', 'OPENROUTER_', 'ANTHROPIC_', 'GEMINI_',
           'GITHUB_', 'STUDIO_', 'BMK_TEST_', 'CRON_', 'WEBHOOK_')
ALLOWED = {'SUPABASE_URL', 'VITE_SUPABASE_URL'}


def check(root, env):
    errors = []
    if not (root / 'package.json').is_file():
        errors.append('repository root missing package.json')
    for key in URL_KEYS:
        if env.get(key) != LOCAL_URL:
            errors.append(f'{key}: must equal approved literal loopback URL')
    for key, value in env.items():
        if value and key.upper().startswith(BLOCKED) and key not in ALLOWED:
            errors.append(f'{key}: credential or integration variable forbidden in preflight')
    for path in root.rglob('.env*'):
        if any(part in {'.git', 'node_modules'} for part in path.relative_to(root).parts):
            continue
        if path.name != '.env.example' or path.is_symlink():
            errors.append('unapproved dotenv path present')
        elif path.is_file():
            for line in path.read_text(encoding='utf-8').splitlines():
                line = line.strip()
                if line and not line.startswith('#') and not line.endswith('='):
                    errors.append('dotenv example contains a nonempty or unsupported assignment')
        else:
            errors.append('dotenv example is not a regular file')
    return errors


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('root', type=Path)
    args = p.parse_args()
    errors = check(args.root, os.environ)
    if errors:
        for error in errors:
            print(error)
        raise SystemExit(1)
    print('CONFIG_PREFLIGHT_ONLY: no application, network, database or acceptance test executed')
