### STAGE 1: Build Angular App ###
FROM node:12-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm install -g @angular/cli@9.1.15 \
 && npm install @angular-devkit/build-angular \
 && ng build


### STAGE 2: Serve App with Nginx ###
FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=builder /app/dist/apps/backoffice/ /usr/share/nginx/html/

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY env.sh /env.sh
RUN chmod +x /env.sh

EXPOSE 80

CMD ["/env.sh"]
