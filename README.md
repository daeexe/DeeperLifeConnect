# Deeper Life Connect

Deeper Life Connect is a mobile-first React prototype for managing fictional Deeper Life Bible
Church membership records across the United Kingdom. It includes member self-service,
permission-scoped administration, church and region directories, reporting, and church transfer
workflows.

> **Prototype only:** The application uses fictional data and client-side access controls. It is
> not suitable for real membership information without server-side authentication, database
> permissions, encryption, validation, and audit logging.

## Requirements

- Node.js 22
- pnpm 10.34.3 or later

The required versions are also documented in `.mise.toml`.

## Install

```bash
pnpm install
```

## Run locally for development

```bash
pnpm dev
```

Vite listens on all network interfaces. By default, the project uses port `8443`:

```text
http://localhost:8443
```

To use another port:

```bash
PORT=3000 pnpm dev
```

Other devices on the same network can open the application using the server's local IP address:

```text
http://SERVER_IP:8443
```

Allow the selected port through the server firewall when necessary.

## Create a production build

```bash
pnpm build
```

The deployable static files are generated in `dist/`.

Test the production build locally:

```bash
pnpm preview
```

The preview server uses port `8443` unless `PORT` is provided:

```bash
PORT=4173 pnpm preview
```

## Host the built application on a local server

Any static web server can serve the generated `dist/` directory.

### Python

```bash
pnpm build
python3 -m http.server 4173 --directory dist --bind 0.0.0.0
```

Open:

```text
http://localhost:4173
```

### Nginx

Build the application and copy `dist/` to the server:

```bash
pnpm build
sudo mkdir -p /var/www/deeper-life-connect
sudo cp -R dist/. /var/www/deeper-life-connect/
```

Example Nginx server block:

```nginx
server {
    listen 80;
    server_name _;

    root /var/www/deeper-life-connect;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

After saving the configuration:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## Demo accounts

| Access level | Email | Password |
| --- | --- | --- |
| Member | `grace@deeperlife.uk` | `Member123!` |
| Local Administrator | `local.admin@deeperlife.uk` | `Local123!` |
| Regional Administrator | `regional.admin@deeperlife.uk` | `Regional123!` |
| National Administrator | `national.admin@deeperlife.uk` | `National123!` |

These accounts and the in-app role controls exist for demonstration only.

## Available commands

```bash
pnpm dev      # Start the development server
pnpm build    # Generate the production build
pnpm preview  # Serve the production build for local testing
pnpm format   # Format the project
```

## Prototype data

The prototype stores fictional changes in browser `localStorage`. Clearing site data resets locally
stored changes. Do not enter real personal or church membership information.
