FROM node:lts-alpine AS base

WORKDIR /srv/app

COPY package*.json .
RUN npm ci


FROM base AS builder

COPY . .
RUN npm run build


FROM base AS prod

COPY --from=builder /srv/app/public ./public
COPY --from=builder /srv/app/.next/standalone ./
COPY --from=builder /srv/app/.next/static ./.next/static

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
EXPOSE 3000
ENTRYPOINT ["node"]
CMD ["server.js"]
