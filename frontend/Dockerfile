
# syntax=docker/dockerfile:1
# Multi-stage build for the ClientFlow React frontend.
# Not yet built/tested in this environment (no Docker daemon available) - verify with:
#   docker compose build frontend

FROM node:20-alpine AS build
WORKDIR /build
ARG VITE_API_BASE_URL=http://localhost:8080
ARG VITE_API_VERSION_PATH=/api/v1
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_API_VERSION_PATH=${VITE_API_VERSION_PATH}
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /build/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
