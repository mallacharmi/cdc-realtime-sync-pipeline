# Real-Time CDC Data Synchronization Pipeline

## Debezium + Kafka + PostgreSQL + MongoDB

---

## Project Overview

This project implements a Change Data Capture (CDC) pipeline that
synchronizes product data in real time from a PostgreSQL write database
to a MongoDB read database using:

- PostgreSQL (Primary transactional DB)
- Debezium (CDC connector)
- Apache Kafka (Event streaming platform)
- MongoDB (Read model database)
- Node.js microservices (Write & Read services)
- Docker Compose (Infrastructure orchestration)

The system follows a CQRS-inspired architecture where:

- Write service handles transactional updates.
- Read service consumes events asynchronously for fast querying.

---

## System Architecture

PostgreSQL\
↓\
Debezium CDC Connector\
↓\
Apache Kafka Topic\
↓\
Read Service Consumer\
↓\
MongoDB (Read Model)

---

## Setup Instructions

### 1. Clone the Project

git clone `<your-repo-url>`{=html} cd cdc-pipeline

### 2. Start All Services

docker-compose up -d --build

### 3. Register Debezium Connector

chmod +x setup-debezium.sh ./setup-debezium.sh

Check connector status:

curl http://localhost:8083/connectors/products-connector/status

---

## Write Service APIs (Port 8080)

### Create Product

POST /api/products

Example:

curl -X POST http://localhost:8080/api/products\
-H "Content-Type: application/json"\
-d '{"name":"Laptop","price":50000,"category":"Electronics","stock":10}'

### Update Product

PUT /api/products/{id}

### Soft Delete Product

DELETE /api/products/{id}

---

## Read Service APIs (Port 8081)

### Search Products

GET /api/products/search?query=Keyboard

### Filter by Category

GET /api/products/category/{category}

### Sync Status Monitoring

GET /api/sync/status

### Reset Consumer Offset (Full Resync)

POST /api/sync/reset

---

## Idempotency Handling

## The Kafka consumer uses MongoDB updateOne() with the upsert option to ensure idempotent processing. This prevents duplicate records when Kafka delivers the same event more than once (at-least-once delivery guarantee).

## Testing Workflow

1.  Create product via Write Service.
2.  Verify Kafka topic receives event.
3.  Confirm MongoDB sync.
4.  Delete Mongo data manually.
5.  Trigger offset reset.
6.  Verify full data rebuild.

---

## Environment Variables

See `.env.example` file for configuration values.

---

## Production Considerations

- Use Kafka Schema Registry (Avro/Protobuf)
- Add Dead Letter Queue (DLQ)
- Enable MongoDB authentication
- Add monitoring (Prometheus/Grafana)
- Configure Kafka replication
- Use secure secrets management

---

## Technologies Used

- Node.js
- Express.js
- PostgreSQL
- MongoDB
- Apache Kafka
- Debezium
- Docker Compose

---

## Author

Malla Charmi\
Real-Time CDC Pipeline Implementation
