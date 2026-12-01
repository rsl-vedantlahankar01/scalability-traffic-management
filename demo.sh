#!/usr/bin/env bash
set -e

echo 'Sending six quick requests from 127.0.0.1 to the proxy'
for request in 1 2 3 4 5 6; do
  printf 'Request %s: ' "$request"
  curl --silent --show-error --max-time 3 --noproxy '*' \
    --write-out ' (HTTP %{http_code})\n' http://127.0.0.1:3000/
done

echo 'Waiting one second for a token to refill'
sleep 1
printf 'Request 7: '
curl --silent --show-error --max-time 3 --noproxy '*' \
  --write-out ' (HTTP %{http_code})\n' http://127.0.0.1:3000/
