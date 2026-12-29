# The test runner. This version must match @playwright/test in package.json,
# because the image contains the browsers for that exact version.
FROM mcr.microsoft.com/playwright:v1.63.0-noble

WORKDIR /app
RUN chown pwuser:pwuser /app
# Browsers should not run as root, so use the normal user this image provides.
USER pwuser

# Install packages first. Docker reuses this step until the package files change.
COPY --chown=pwuser:pwuser package.json package-lock.json ./
RUN npm ci

COPY --chown=pwuser:pwuser . .

ENV CI=true
CMD ["npx", "playwright", "test"]
