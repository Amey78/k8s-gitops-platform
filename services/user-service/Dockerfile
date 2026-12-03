FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

COPY package.json ./
COPY server.js ./

USER node

EXPOSE 3001

CMD ["npm", "start"]
