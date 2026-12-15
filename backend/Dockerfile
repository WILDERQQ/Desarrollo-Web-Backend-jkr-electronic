# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias (npm install es más seguro que npm ci)
RUN npm install

# Copiar todo el código del backend
COPY . .

# Compilar el proyecto NestJS
RUN npm run build

# Exponer el puerto del backend
EXPOSE 3001

# Iniciar el servidor
CMD ["node", "dist/main"]