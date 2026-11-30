# The stock remnawave/subscription-page with this page as its frontend. Its backend reads
# /opt/app/frontend/index.html as an EJS template and serves /opt/app/frontend/assets.
ARG SUBPAGE_VERSION=8.0.1

FROM node:22-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM remnawave/subscription-page:${SUBPAGE_VERSION}
RUN rm -rf /opt/app/frontend
COPY --from=build /src/dist /opt/app/frontend
