FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3002

COPY package.json ./
COPY server.js ./

USER node

EXPOSE 3002

CMD ["npm", "start"]
