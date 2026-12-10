FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY frontend ./frontend
COPY backend ./backend
RUN npm run build

FROM node:22-alpine AS runtime

ENV NODE_ENV=production
ENV PORT=5000
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --chown=node:node backend ./backend
COPY --from=build --chown=node:node /app/frontend/dist ./frontend/dist

USER node

EXPOSE 5000

CMD ["node", "backend/index.js"]