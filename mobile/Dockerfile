FROM node:lts-alpine

WORKDIR /app

RUN apk add --no-cache bash

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8081
CMD ["npx", "expo", "start", "--tunnel"]