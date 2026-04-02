# API Proxy Server 🚀

A secure, production-ready backend proxy developed to centralize API key management and protect sensitive credentials from being exposed in frontend code.

## Why use this Proxy?
When you use API keys (like Google Maps, OpenAI, etc.) directly in the frontend, they are visible to anyone inspecting the network tab. This proxy routes those requests through the backend, where keys are securely stored in environment variables.

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```
   Add your secret API keys to the `.env` file. **Never commit your `.env` file!**

3. **Run the Server**:
   ```bash
   # Production
   npm start
   
   # Development (with auto-reload)
   npm run dev
   ```

## Using the Proxy

### Generic Route
The proxy uses a standardized route format:
`GET/POST http://localhost:5000/api/proxy/:service/:endpoint`

### Supported Services (Configured in index.js)
Currently configured services:
1. **Google Maps** (`service: google-maps`)
   - Example: `http://localhost:5000/api/proxy/google-maps/place/textsearch/json?query=museums`
2. **OpenAI** (`service: openai`)
   - Example: `POST http://localhost:5000/api/proxy/openai/chat/completions`

### How to Add New Services
To add a new service, update `PROXY_CONFIG` in `index.js`:
```js
'my-new-service': {
    baseUrl: 'https://api.example.com/v1',
    keyParam: 'apiKey', // if sent as query param
    authHeader: true,  // if sent as Bearer token
    envKey: 'MY_SERVICE_KEY'
}
```

## Security Best Practices
- **CORS**: Currently set to allow all origins. You should update `app.use(cors())` to point to ONLY your frontend domain in production.
- **Environment Variables**: Use `.env` for secrets.
- **Route Specificity**: The server only proxies services explicitly defined in `PROXY_CONFIG`.
