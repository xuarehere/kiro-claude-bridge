FROM node:20-slim

WORKDIR /app
COPY . /app
RUN mkdir -p /app/config /app/.backups && chmod -R a+rwX /app

ENV NODE_ENV=production \
    KIRO_DEMO_MODE=1 \
    HOST=0.0.0.0 \
    PORT=7860 \
    WEB_PORT=7860

EXPOSE 7860

CMD ["sh", "-c", "node src/index.js --demo --host 0.0.0.0"]
