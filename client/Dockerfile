FROM node:22.18.0-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx ng build --configuration production

FROM nginx:stable-alpine

RUN rm -rf /usr/share/nginx/html/*
COPY --from=build /app/dist/revision-japonais/browser/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY securite.inc /etc/nginx/securite.inc

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
