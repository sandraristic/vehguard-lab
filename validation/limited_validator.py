"""Optional Linux address-space limit for the local HTTP validator.

The standalone scientific validator remains unchanged.
"""
import os
import runpy
import sys
from pathlib import Path


def main():
    if not sys.platform.startswith('linux'):
        raise RuntimeError('VALIDATION_MEMORY_MIB is supported on Linux only.')
    import resource

    limit = int(os.environ['VALIDATION_MEMORY_MIB']) * 1024 * 1024
    if limit <= 0:
        raise ValueError('VALIDATION_MEMORY_MIB must be a positive integer.')
    _, hard = resource.getrlimit(resource.RLIMIT_AS)
    if hard != resource.RLIM_INFINITY:
        limit = min(limit, hard)
    resource.setrlimit(resource.RLIMIT_AS, (limit, limit))
    script = Path(__file__).with_name('validate_signals.py')
    sys.argv[0] = str(script)
    runpy.run_path(str(script), run_name='__main__')


if __name__ == '__main__':
    main()
