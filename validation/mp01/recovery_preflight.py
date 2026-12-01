"""Offline ECS backup integrity and migration inventory; no restore or network."""
import argparse
import hashlib
import json
import re
import zipfile
from pathlib import Path

SOURCE_SHA = 'c85521a84947b59ebe2659fb58592ba3409b70d0412333ef05f776381bf0bd7d'
BACKUP_SHA = '555ab729d7c26b12a7999266eb1c0937120a7387ae17dabeae334490bc78966d'
MIGRATION = re.compile(r'supabase/migrations/(\d{14})_[0-9a-f-]+\.sql')


def digest(data):
    return hashlib.sha256(data).hexdigest()


def verify(source, backup, backup_zip):
    raw = backup.read_bytes()
    if digest(raw) != BACKUP_SHA or raw[:8] != b'PGDMP\x01\x10\x00':
        raise ValueError('Unexpected backup digest or archive version')
    if digest(source.read_bytes()) != SOURCE_SHA:
        raise ValueError('Unexpected source digest')
    with zipfile.ZipFile(backup_zip) as z:
        if z.namelist() != ['ai-workplace_261126.backup'] or z.testzip() is not None:
            raise ValueError('Unexpected backup ZIP contents or CRC')
        if z.read(z.namelist()[0]) != raw:
            raise ValueError('Backup ZIP differs from raw backup')
    with zipfile.ZipFile(source) as z:
        names = z.namelist()
        if len(names) != len(set(names)) or z.testzip() is not None:
            raise ValueError('Duplicate source entries or CRC failure')
        migrations = []
        for name in sorted(names):
            if name.startswith('supabase/migrations/') and name.endswith('.sql'):
                match = MIGRATION.fullmatch(name)
                if not match:
                    raise ValueError('Unexpected migration filename')
                data = z.read(name)
                migrations.append({'path': name, 'version': match[1], 'bytes': len(data), 'sha256': digest(data)})
    if len(migrations) != 82 or len({m['version'] for m in migrations}) != 82:
        raise ValueError('Unexpected migration count or duplicate version')
    return {'status': 'INTEGRITY_ONLY', 'source_sha256': SOURCE_SHA, 'backup_sha256': BACKUP_SHA,
            'archive_version': '1.16.0', 'migration_count': len(migrations), 'migrations': migrations,
            'restore_verified': False, 'migration_history_reconciled': False}


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('source', type=Path)
    p.add_argument('backup', type=Path)
    p.add_argument('backup_zip', type=Path)
    args = p.parse_args()
    print(json.dumps(verify(args.source, args.backup, args.backup_zip), indent=2))
