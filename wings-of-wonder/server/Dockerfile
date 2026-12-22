# Alternative to Render: any host that runs a container (a small VPS, Fly.io, Railway ...).
# Build from the wings-of-wonder folder:  docker build -f server/Dockerfile -t wow .
# Run:  docker run -d -p 80:8080 -v wow-data:/data -e ADMIN_KEY=<typed on the host> wow
FROM node:22-slim
WORKDIR /app
COPY server ./server
COPY src ./src
ENV PORT=8080
EXPOSE 8080
CMD ["node", "--no-warnings", "server/server.mjs", "--data", "/data"]
