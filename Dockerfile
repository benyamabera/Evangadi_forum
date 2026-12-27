FROM node:22-alpine
WORKDIR /app

COPY frontend/package*.json frontend/
RUN cd frontend && npm ci

COPY backend/package.json backend/
RUN cd backend && npm install --omit=dev

COPY . .
RUN cd frontend && npm run build

WORKDIR /app/backend
ENV NODE_ENV=production
CMD ["node", "index.js"]
