#!/bin/sh
set -e
API_BASE_URL=${NX_API_BASE_URL:-http://localhost:3000}
TEMPLATE_URL=${NX_TEMPLATE_URL:-http://localhost:3000}
API_EXPORT_URL=${NX_API_EXPORT_URL:-http://localhost:3000}
# Replace placeholder in built files
find /usr/share/nginx/html -type f -name '*.js' -exec sed -i "s|__API_BASE_URL__|$API_BASE_URL|g" {} +
find /usr/share/nginx/html -type f -name '*.js' -exec sed -i "s|__TEMPLATE_URL__|$TEMPLATE_URL|g" {} +
find /usr/share/nginx/html -type f -name '*.js' -exec sed -i "s|__API_EXPORT_URL__|$API_EXPORT_URL|g" {} +
exec nginx -g 'daemon off;'
