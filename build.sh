#!/bin/sh
# Build dist/index.html (needs Node and Python 3).
exec python3 "$(dirname "$0")/tools/build.py"
