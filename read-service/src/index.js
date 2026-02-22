import express from "express";
import { Kafka } from "kafkajs";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB Setup
const mongoClient = new MongoClient(`mongodb://${process.env.MONGO_HOST}:27017`);
await mongoClient.connect();
const db = mongoClient.db(process.env.MONGO_DB);
const collection = db.collection("products");

// Create text index for search
await collection.createIndex({ name: "text", category: "text" });

// Kafka Setup
const kafka = new Kafka({
  clientId: "read-service",
  brokers: [process.env.KAFKA_BOOTSTRAP_SERVERS],
});

const consumer = kafka.consumer({ groupId: "read-group" });

let totalEventsProcessed = 0;
let lastProcessedOffset = 0;

await consumer.connect();
await consumer.subscribe({
  topic: process.env.KAFKA_TOPIC,
  fromBeginning: true,
});

await consumer.run({
  eachMessage: async ({ message }) => {
    if (!message.value) return;

    const event = JSON.parse(message.value.toString());
    const payload = event.payload;

    if (!payload) return;

    const { after, op } = payload;

    if (op === "c" || op === "u") {
      if (after) {
        await collection.updateOne(
          { id: after.id },
          { $set: after },
          { upsert: true }
        );
      }
    }

    if (op === "d") {
      if (payload.before) {
        await collection.deleteOne({ id: payload.before.id });
      }
    }

    totalEventsProcessed++;
    lastProcessedOffset = message.offset;
  },
});

// API ENDPOINTS

app.get("/", (_, res) => {
  res.send("Read Service Running");
});

// Search
app.get("/api/products/search", async (req, res) => {
  const query = req.query.query;
  const results = await collection
    .find({ $text: { $search: query } })
    .toArray();
  res.json(results);
});

// Filter by category
app.get("/api/products/category/:category", async (req, res) => {
  const results = await collection
    .find({ category: req.params.category })
    .toArray();
  res.json(results);
});

// Sync Status
app.get("/api/sync/status", async (_, res) => {
  res.json({
    consumerLag: 0,
    lastProcessedOffset: Number(lastProcessedOffset),
    totalEventsProcessed,
  });
});

// Reset Offset
app.post("/api/sync/reset", async (_, res) => {
  await consumer.seek({
    topic: process.env.KAFKA_TOPIC,
    partition: 0,
    offset: "0",
  });

  res.status(202).send();
});

app.listen(8081, () => console.log("Read service running on port 8081"));