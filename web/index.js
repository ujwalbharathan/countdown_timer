// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";
import cors from "cors";
import dotenv from "dotenv";

import shopify from "./shopify.js";
import productCreator from "./product-creator.js";
import PrivacyWebhookHandlers from "./privacy.js";
// @ts-ignore
import mongoose from "mongoose";
// @ts-ignore
import Timer from "./models/Timer.js";

dotenv.config({ path: join(process.cwd(), "../.env") });

const PORT = parseInt(
  process.env.BACKEND_PORT || process.env.PORT || "3000",
  10
);

const STATIC_PATH =
  process.env.NODE_ENV === "production"
    ? `${process.cwd()}/frontend/dist`
    : `${process.cwd()}/frontend/`;

const app = express();

app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(),
  shopify.redirectToShopifyOrAppRoot()
);
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
);

const corsOptions = {
  origin: "*", 
  methods: "GET,OPTIONS",
};

// Storefront Widget Public API 
app.get("/api/widget/timer", cors(corsOptions), async (req, res) => {
  try {
    const { shop, productId } = req.query;
    if (!shop) {
      return res.status(400).json({ error: "Shop parameter is required" });
    }

    const timers = await Timer.find({ shop });
    
    const activeTimer = timers.find(/** @param {any} t */ (t) => {
      if (t.targeting.targetType === "all") return true;
      if (t.targeting.targetType === "product" && t.targeting.targetIds.includes(`gid://shopify/Product/${productId}`)) {
        return true;
      }
      return false;
    });

    if (!activeTimer) {
      return res.status(404).json({ message: "No active timer found." });
    }

    Timer.updateOne({ _id: activeTimer._id }, { $inc: { impressions: 1 } }).exec();

    res.status(200).json(activeTimer);
  } catch (error) {
    console.error("Widget API Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.use("/api/*", shopify.validateAuthenticatedSession());

app.use(express.json());

app.get("/api/products/count", async (_req, res) => {
  const client = new shopify.api.clients.Graphql({
    session: res.locals.shopify.session,
  });

  const countData = await client.request(`
    query shopifyProductCount {
      productsCount {
        count
      }
    }
  `);

  res.status(200).send({ count: countData.data.productsCount.count });
});

app.post("/api/products", async (_req, res) => {
  let status = 200;
  let error = null;

  try {
    await productCreator(res.locals.shopify.session);
  } catch (e) {
    // @ts-ignore
    console.log(`Failed to process products/create: ${e.message}`);
    status = 500;
    // @ts-ignore
    error = e.message;
  }
  res.status(status).send({ success: status === 200, error });
});

// Admin API
app.get("/api/timers", async (req, res) => {
  try {
    const session = res.locals.shopify.session;
    const { search, sort } = req.query;
    
    /** @type {any} */
    let query = { shop: session.shop };
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }
    
    /** @type {any} */
    let sortOptions = { _id: 1 };
    if (sort === "newest") {
      sortOptions = { _id: -1 };
    }

    const timers = await Timer.find(query).sort(sortOptions);
    res.status(200).send(timers);
  } catch (error) {
    res.status(500).send({ error: "Failed to fetch timers." });
  }
});

app.post("/api/timers", async (req, res) => {
  try {
    const session = res.locals.shopify.session;
    const newTimer = new Timer({
      ...req.body,
      shop: session.shop,
    });
    const savedTimer = await newTimer.save();
    res.status(201).send(savedTimer);
  } catch (error) {
    res.status(500).send({ error: "Failed to create timer." });
  }
});

app.put("/api/timers/:id", async (req, res) => {
  try {
    const session = res.locals.shopify.session;
    const updatedTimer = await Timer.findOneAndUpdate(
      { _id: req.params.id, shop: session.shop },
      { ...req.body },
      { new: true }
    );
    if (!updatedTimer) {
      return res.status(404).send({ error: "Timer not found" });
    }
    res.status(200).send(updatedTimer);
  } catch (error) {
    res.status(500).send({ error: "Failed to update timer." });
  }
});

app.delete("/api/timers/:id", async (req, res) => {
  try {
    const session = res.locals.shopify.session;
    const deletedTimer = await Timer.findOneAndDelete({ _id: req.params.id, shop: session.shop });
    if (!deletedTimer) {
      return res.status(404).send({ error: "Timer not found" });
    }
    res.status(200).send({ message: "Timer deleted" });
  } catch (error) {
    res.status(500).send({ error: "Failed to delete timer." });
  }
});

app.use(shopify.cspHeaders());
app.use(serveStatic(STATIC_PATH, { index: false }));

app.use("/*", shopify.ensureInstalledOnShop(), async (_req, res, _next) => {
  return res
    .status(200)
    .set("Content-Type", "text/html")
    .send(
      readFileSync(join(STATIC_PATH, "index.html"))
        .toString()
        .replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY || "")
    );
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/shopify-timers").then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}).catch((/** @type {any} */ err) => {
  console.error("MongoDB connection error:", err);
});

