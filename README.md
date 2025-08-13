# Backend API Documentation & Testing

This project is a Node.js backend server that provides RESTful APIs for authentication, claims, posts, reports, and users. It uses Swagger UI for interactive API documentation and testing.

## Prerequisites
- Node.js (v14 or higher recommended)
- npm

## Installation
1. Clone the repository or download the source code.
2. Install dependencies:
   ```sh
   npm install
   ```

## Running the Server
Start the server with:
```sh
node server.js
```

The server will start on the port specified in your configuration (default: 3000).

## Accessing Swagger UI
Swagger UI is available for interactive API documentation and testing.

1. Start the server as described above.
2. Open your browser and navigate to:
   
   [http://localhost:7000/api-docs](http://localhost:7000/api-docs)

   (Replace `3000` with your actual port if different.)

3. You will see the Swagger UI interface. Here you can:
   - Browse all available API endpoints
   - View request/response schemas
   - Authorize endpoints (if required)
   - Execute requests directly from the browser to test the API

## Example: Testing an Endpoint
1. In Swagger UI, expand an endpoint (e.g., `POST /api/auth/login`).
2. Click **Try it out**.
3. Fill in the required parameters or request body.
4. Click **Execute**.
5. View the response directly in the UI.

## Notes
- Some endpoints may require authentication. Use the **Authorize** button in Swagger UI to provide a JWT token if needed.
- Uploaded files (if any) are stored in the `uploads/` directory.
- Logs are available in the `logs/` directory.

## Project Structure
- `controllers/` - Route handlers
- `models/` - Mongoose models
- `routes/` - API route definitions
- `services/` - Business logic
- `middlewares/` - Express middlewares
- `config/` - Configuration files
- `utils/` - Utility functions


