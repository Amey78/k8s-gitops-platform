FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3003

COPY package.json ./
COPY server.js ./

USER node

EXPOSE 3003

CMD ["npm", "start"]
