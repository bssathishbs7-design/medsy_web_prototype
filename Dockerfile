FROM node:18-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --prefer-offline --no-audit --omit=dev

COPY next.config.js ./
COPY public ./public
COPY app ./app
COPY .env .env
COPY lib ./lib     
COPY certs ./certs

ENV NEXT_DISABLE_ESLINT=1
ENV NODE_ENV=production

RUN npm run build

FROM node:18-alpine AS production

WORKDIR /app

COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/certs ./certs


ENV PORT=6104

ENV NODE_ENV=production
ENV HOSTNAME="0.0.0.0"

EXPOSE 6104

CMD ["node", "server.js"]