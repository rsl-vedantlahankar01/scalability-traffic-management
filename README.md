# Scalability & Traffic Management

This local Node.js demo sends requests through one proxy to two backends. The proxy starts with Backend 1 and alternates for each request it forwards. Each client IP gets a separate bucket that starts with five tokens. A request uses one token, and the bucket refills at one token per second up to five. When there is less than one token, the proxy returns HTTP 429.

## Start the servers

You need Node.js, Bash, and curl. There are no packages to install. Run these commands from the project folder in three separate terminals. Keep each terminal running.

Terminal 1

```bash
node backend.js 1
```

Terminal 2

```bash
node backend.js 2
```

Terminal 3

```bash
node proxy.js
```

## Run the demo

With all three servers running, open a fourth terminal in the project folder and run:

```bash
bash demo.sh | tee demo-output.txt
```

This displays the results and saves them in `demo-output.txt`. With a freshly started proxy, expect Backend 1, 2, 1, 2, and 1, all with HTTP 200. The sixth request should show `Too Many Requests (HTTP 429)`. After a one-second wait, the seventh should show Backend 2 with HTTP 200. All seven requests come from `127.0.0.1` and use the same bucket.

To repeat the exact sequence, press Ctrl+C in the proxy terminal and run `node proxy.js` again. When finished, press Ctrl+C in each server terminal.
