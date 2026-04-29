# Notes REST API

A microservices-based note-taking application demonstrating Docker containerization, service orchestration, and reverse proxy patterns with Node.js, Express, MongoDB, and Nginx.

> **⚠️ EDUCATIONAL PROJECT ONLY**  
> This project is created for learning and demonstration purposes. It is **NOT production-ready** and lacks essential features required for production environments such as authentication, authorization, comprehensive security measures, proper logging, monitoring, and error handling. Use this as a learning reference only.

## 🏗️ Architecture

This project consists of three main services communicating through an Nginx reverse proxy:

```
┌─────────┐
│ Client  │
└────┬────┘
     │
     ▼
┌──────────────────┐
│  Nginx Proxy     │  :8080
│  (Load Balancer) │
└─────┬────────────┘
      │
      ├─────────────────────┐
      │                     │
      ▼                     ▼
┌─────────────┐      ┌─────────────┐
│  Notebooks  │◄─────│   Notes     │
│  Service    │      │   Service   │
│  :3000      │      │   :3001     │
└──────┬──────┘      └──────┬──────┘
       │                    │
       ▼                    ▼
┌─────────────┐      ┌─────────────┐
│  MongoDB    │      │  MongoDB    │
│ (notebooks) │      │  (notes)    │
└─────────────┘      └─────────────┘
```

## ✨ Features

- 📓 **Notebooks Management**: Create, read, update, and delete notebooks
- 📝 **Notes Management**: Full CRUD operations for notes with optional notebook association
- 🔄 **Service Communication**: Notes service validates notebooks via REST API calls
- 🚪 **Reverse Proxy**: Nginx load balancing with health checks and retry logic
- 🐳 **Containerized**: Complete Docker Compose setup with hot-reload for development
- 🗄️ **Separate Databases**: Isolated MongoDB instances for each service
- ⚡ **Fast Failure Detection**: Nginx configured with timeouts and upstream retries
- 🔌 **Connection Pooling**: Keepalive connections for better performance

## 🛠️ Tech Stack

- **Language**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB 7.0
- **Reverse Proxy**: Nginx 1.27
- **Container**: Docker & Docker Compose
- **ODM**: Mongoose

## 📋 Prerequisites

- Docker and Docker Compose
- Node.js (for local development)

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd notes-rest-api
   ```

2. **Create environment files**

   Create `.env` in `notebooks-backend/`:
   ```env
   NOTEBOOK_USER=admin
   NOTEBOOK_PASSWORD=password123
   NOTEBOOK_DB=notebooks
   MONGO_INITDB_ROOT_USERNAME=admin
   MONGO_INITDB_ROOT_PASSWORD=password123
   MONGO_INITDB_DATABASE=notebooks
   ```

   Create `.env` in `notes-backend/`:
   ```env
   NOTE_USER=admin
   NOTE_PASSWORD=password123
   NOTE_DB=notes
   MONGO_INITDB_ROOT_USERNAME=admin
   MONGO_INITDB_ROOT_PASSWORD=password123
   MONGO_INITDB_DATABASE=notes
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Verify services are running**
   ```bash
   docker-compose ps
   ```

The API will be available at `http://localhost:8080`

## 📡 API Endpoints

### Notebooks Service

#### Create Notebook
```bash
POST /api/notebooks
Content-Type: application/json

{
  "name": "My Notebook",
  "description": "Optional description"
}
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "My Notebook",
  "description": "Optional description",
  "createdAt": "2026-04-29T10:30:00.000Z",
  "updatedAt": "2026-04-29T10:30:00.000Z"
}
```

#### Get All Notebooks
```bash
GET /api/notebooks
```

#### Get Notebook by ID
```bash
GET /api/notebooks/:id
```

#### Update Notebook
```bash
PUT /api/notebooks/:id
Content-Type: application/json

{
  "name": "Updated Notebook",
  "description": "Updated description"
}
```

#### Delete Notebook
```bash
DELETE /api/notebooks/:id
```

#### Health Check
```bash
GET /api/notebooks/health
```

### Notes Service

#### Create Note
```bash
POST /api/notes
Content-Type: application/json

{
  "title": "My Note",
  "content": "Note content here",
  "notebookId": "507f1f77bcf86cd799439011"  // Optional
}
```

**Response:**
```json
{
  "_id": "507f191e810c19729de860ea",
  "title": "My Note",
  "content": "Note content here",
  "notebookId": "507f1f77bcf86cd799439011",
  "createdAt": "2026-04-29T10:35:00.000Z",
  "updatedAt": "2026-04-29T10:35:00.000Z"
}
```

#### Get All Notes
```bash
GET /api/notes
```

#### Get Note by ID
```bash
GET /api/notes/:id
```

#### Update Note
```bash
PUT /api/notes/:id
Content-Type: application/json

{
  "title": "Updated Note",
  "content": "Updated content"
}
```

#### Delete Note
```bash
DELETE /api/notes/:id
```

#### Health Check
```bash
GET /api/notes/health
```

## 📁 Project Structure

```
notes-rest-api/
├── compose.yaml              # Main compose file (reverse proxy)
├── compose.override.yaml     # Development overrides
├── notebooks-backend/
│   ├── compose.yaml         # Notebooks service compose
│   ├── Dockerfile
│   ├── package.json
│   ├── db-config/
│   │   └── mongo-init.js    # MongoDB initialization
│   └── src/
│       ├── server.js        # Entry point
│       ├── models/
│       │   └── notebook.js  # Notebook schema
│       └── routes/
│           └── notebook.js  # Notebook routes
├── notes-backend/
│   ├── compose.yaml         # Notes service compose
│   ├── Dockerfile
│   ├── package.json
│   ├── db-config/
│   │   └── mongo-init.js    # MongoDB initialization
│   └── src/
│       ├── server.js        # Entry point
│       ├── models/
│       │   └── note.js      # Note schema
│       └── routes/
│           └── note.js      # Note routes
└── reverse-proxy/
    └── nginx.conf           # Nginx configuration
```

## 🔧 Development

### Hot Reload

The project is configured with Docker watch mode for automatic reloading during development:

```bash
docker-compose watch
```

Any changes to the `src/` directories will automatically sync to the containers.

### Running Tests

```bash
# Install dependencies locally
cd notebooks-backend
npm install
npm test

cd ../notes-backend
npm install
npm test
```

## 🌐 Nginx Configuration Highlights

- **Load Balancing**: Least-connection algorithm for optimal distribution
- **Health Checks**: Automatic failure detection with `max_fails=2` and `fail_timeout=5s`
- **Retry Logic**: Up to 2 retry attempts with 5-second timeout
- **Connection Pooling**: Keepalive connections (32) to upstream services
- **Fast Failures**: 2-second connect timeout, 5-second read/write timeouts
- **Error Handling**: Custom JSON error responses for service unavailability

## 🔍 Service Communication

The Notes service communicates with the Notebooks service to validate notebook IDs before creating notes. This demonstrates:

- **Service Discovery**: Using Docker network DNS resolution
- **REST API Integration**: Using Axios for HTTP requests
- **Error Handling**: Graceful degradation when upstream service is unavailable
- **Validation**: Cross-service data integrity checks

## 🐳 Docker Compose Features

- **Multi-service orchestration** with compose include
- **Separate networks** for service isolation
- **Named volumes** for persistent data
- **Health checks** and dependency management
- **Environment variable** configuration
- **Development mode** with watch and sync

## 📊 Database Initialization

Each MongoDB instance is initialized with:
- Root user credentials
- Application-specific database
- Authentication enabled

## 🎯 Learning Objectives

This project demonstrates:
- ✅ Microservices architecture patterns
- ✅ Docker containerization and orchestration
- ✅ Reverse proxy and load balancing
- ✅ Service-to-service communication
- ✅ Database per service pattern
- ✅ RESTful API design
- ✅ Error handling and resilience patterns

## 🤝 Contributing

This is a learning/demo project created for educational purposes. Feedback and suggestions are welcome!

## 📝 License

This project is open source and available under the MIT License.

---

## ⚠️ Important Disclaimer

**THIS IS NOT PRODUCTION-READY CODE**

This project is designed purely for educational and demonstration purposes to showcase Docker, microservices architecture, and containerization concepts. It intentionally omits many critical features required for production environments, including but not limited to:

- ❌ Authentication and authorization
- ❌ Input validation and sanitization
- ❌ Comprehensive error handling
- ❌ Security best practices (rate limiting, CORS, helmet, etc.)
- ❌ Proper logging and monitoring
- ❌ Data encryption and secure credential management
- ❌ Performance optimization
- ❌ Comprehensive testing
- ❌ CI/CD pipelines
- ❌ API versioning and documentation

**Do not deploy this code to production environments.** Use it as a learning resource and reference for understanding containerization and microservices patterns.
