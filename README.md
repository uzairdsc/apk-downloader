# APK Downloader - Metadata Lookup App

A Node.js and WordPress-ready web application that fetches Google Play Store app metadata and provides a clean, user-friendly interface for discovering Android apps.

## Features

- **Metadata Lookup**: Query by package name (e.g. `com.whatsapp`) or Play Store URL
- **Responsive Frontends**: Supports a standalone Node frontend and a single-file WordPress/Kadence frontend
- **Comprehensive Information**: Displays app details including title, developer, ratings, and install/version data
- **Modern UI**: Responsive design with elegant styling and smooth user experience
- **Performance Optimized**: In-memory caching (10-minute TTL) for faster repeated queries
- **Security**: Helmet.js for security headers and CORS configuration
- **Rate Limiting**: 30 requests per minute per IP to prevent abuse
- **Enhanced Error Handling**: Detailed error messages and logging

## Tech Stack

- **Backend**: Node.js, Express.js
- **Dependencies**: 
  - `google-play-scraper` - Fetches Google Play Store metadata
  - `helmet` - Security middleware
  - `cors` - Cross-origin resource sharing
  - `express-rate-limit` - API rate limiting
- **Frontend**: Vanilla JavaScript, HTML5, CSS3

## Quick Start

### 1. Install Dependencies

```powershell
npm install
```

### 2. Start the Server

```powershell
npm start
```

For development with auto-reload:

```powershell
npm run dev
```

### 3. Open the Application

Navigate to [http://localhost:3000](http://localhost:3000) in your browser and try searching for an app package like `com.instagram.android` or paste a Play Store URL.

## Project Structure

```
APK Downloader-Code/
├── server.js           # Express server with API endpoints
├── package.json        # Dependencies and scripts
├── public/
│   ├── index.html      # Main HTML page
│   ├── style.css       # Application styles
│   ├── app.js          # Client-side JavaScript
│   ├── combine-node.html # Single-file HTML/CSS/JS frontend
│   └── node-deployment-hostinger.md # Hostinger deployment guide
└── README.md          # This file
```

## API Endpoints

### GET /api/lookup

Fetches app metadata from Google Play Store.

**Query Parameters:**
- `package` or `pkg`: App package name (e.g., `com.whatsapp`)
- `url`: Full Google Play Store URL

**Example:**
```
http://localhost:3000/api/lookup?package=com.whatsapp
http://localhost:3000/api/lookup?url=https://play.google.com/store/apps/details?id=com.whatsapp
```

**Response:**
```json
{
  "fromCache": false,
  "data": {
    "appId": "com.whatsapp",
    "title": "WhatsApp Messenger",
    "url": "...",
    "icon": "...",
    "developer": "WhatsApp LLC",
    "score": 4.1,
    "installs": "5,000,000,000+",
    ...
  }
}
```

## Configuration

- **Port**: Default `3000` (configurable via `PORT` environment variable)
- **Cache TTL**: 10 minutes
- **Rate Limit**: 30 requests per minute per IP
- **Request Timeout**: 10 seconds

## Frontend Options

### Standalone Node frontend

- Uses `public/index.html`, `public/style.css`, and `public/app.js`
- Calls the API from the same origin by default
- Best for the Node app hosted on `api.apksdownloader.com`

### WordPress/Kadence frontend

- Use `public/combine-node.html` as the single-file HTML reference
- Copy the combined HTML into a Kadence custom HTML block or template
- Point the frontend at `https://api.apksdownloader.com`

## Notes & Legal

- This tool only returns **metadata**; it does not download or serve APK files
- Respect the Google Play Store terms of service and developer rights when using metadata
- For production deployment, consider adding:
  - Persistent caching with Redis
  - Stronger rate-limiting strategies
  - Comprehensive logging and monitoring
  - Authentication and authorization
- HTTPS/SSL certificates

## Hostinger Deployment

See [public/node-deployment-hostinger.md](/D:/Websites%20and%20WooCommerce%20Store%20Projects/#%20Blogging%20Websites%20Projects/APK-Downloader/APK%20Downloader-Code/public/node-deployment-hostinger.md) for the step-by-step Hostinger setup and the exact files to upload.

## Development

The application uses:
- Express.js for the backend API
- Google Play Scraper for fetching metadata
- Static file serving for the frontend
- In-memory caching for performance

## License

MIT

