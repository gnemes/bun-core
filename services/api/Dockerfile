FROM oven/bun:1

WORKDIR /app

COPY services/api/package.json services/api/bun.lock ./
RUN bun install --frozen-lockfile

COPY services/api/ .

EXPOSE 3001

CMD ["bun", "run", "start"]
