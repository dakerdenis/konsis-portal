FROM node:20-slim AS build

ARG VITE_BASE_PATH=/
ARG VITE_API_PREFIX=
ENV VITE_BASE_PATH=${VITE_BASE_PATH}
ENV VITE_API_PREFIX=${VITE_API_PREFIX}

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
ARG BASE_PATH=
ENV BASE_PATH=${BASE_PATH}

COPY --from=build /app/dist /usr/share/nginx/html/app
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
EXPOSE 8000