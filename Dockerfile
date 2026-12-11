FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
ENV PORT=4000
ENV DB_FILE=/app/data/worksphere.db
RUN mkdir -p /app/data
EXPOSE 4000
CMD ["npm", "start"]
