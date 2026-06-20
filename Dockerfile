FROM node:20

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY *.js ./

CMD ["node", "bot.js"]
