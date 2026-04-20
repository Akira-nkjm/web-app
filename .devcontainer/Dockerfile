FROM node:20-bookworm-slim

# Install Python + system deps
RUN apt-get update && apt-get install -y \
    python3 python3-pip curl git zsh \
    && rm -rf /var/lib/apt/lists/*

# Install starship
RUN curl -fsSL https://starship.rs/install.sh | sh -s -- -y

# Install uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /usr/local/bin/

# Install pnpm
RUN npm install -g pnpm

WORKDIR /workspace
