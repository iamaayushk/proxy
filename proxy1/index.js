const express = require('express');
const cors = require('cors');
const axios = require('axios');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

/**
 * Robust Proxy Bridge Configuration
 * Define your target services and their corresponding API keys from .env
 */
const PROXY_CONFIG = {
    'google-maps': {
        baseUrl: 'https://maps.googleapis.com/maps/api',
        keyParam: 'key',
        envKey: 'GOOGLE_MAPS_API_KEY'
    },
    'openai': {
        baseUrl: 'https://api.openai.com/v1',
        authHeader: true, // Use Bearer token in headers
        envKey: 'OPENAI_API_KEY'
    }
    // Add more services here
};

/**
 * Generic Proxy Route
 * Usage: /api/proxy/:service/:endpoint?params...
 * Example: /api/proxy/google-maps/place/textsearch/json?query=restaurants
 */
app.all('/api/proxy/:service{/*endpoint}', async (req, res) => {
    const { service, endpoint } = req.params;
    // endpoint will be an array if multiple segments match, or undefined if none
    const actualEndpoint = Array.isArray(endpoint) ? endpoint.join('/') : (endpoint || '');
    const config = PROXY_CONFIG[service];

    if (!config) {
        return res.status(404).json({ error: 'Service not found in proxy configuration' });
    }

    const apiKey = process.env[config.envKey];
    if (!apiKey) {
        return res.status(500).json({ error: `API Key for ${service} is not configured on the server` });
    }

    try {
        const targetUrl = `${config.baseUrl}/${actualEndpoint}`;
        const queryParams = { ...req.query };

        // Handle API Key insertion based on config
        if (config.keyParam) {
            queryParams[config.keyParam] = apiKey;
        }

        const headers = { ...req.headers };
        // Remove host header to avoid issues with target
        delete headers.host;

        if (config.authHeader) {
            headers['Authorization'] = `Bearer ${apiKey}`;
        }

        const response = await axios({
            method: req.method,
            url: targetUrl,
            params: queryParams,
            data: req.body,
            headers: headers,
            // Forward status code and data
            validateStatus: () => true 
        });

        res.status(response.status).json(response.data);

    } catch (error) {
        console.error(`Proxy Error [${service}]:`, error.message);
        res.status(500).json({ 
            error: 'Failed to proxy request', 
            details: error.message 
        });
    }
});

// Health check route
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        message: 'Proxy server is running',
        configuredServices: Object.keys(PROXY_CONFIG)
    });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Proxy Server running at http://localhost:${PORT}`);
    console.log(`🔒 Configured services: ${Object.keys(PROXY_CONFIG).join(', ')}`);
});
