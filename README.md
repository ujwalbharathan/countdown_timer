# Countdown Timer Manager App

A Shopify App built with Node.js, Express, React, Polaris, MongoDB, and Theme App Extensions to help merchants create and manage beautiful, highly customizable countdown timers for their storefronts. Supports both fixed-date sales and evergreen (session-based) promotions.

## Setup Instructions

### Requirements
- Node.js (v16+)
- npm or yarn
- MongoDB (running locally or via Atlas)
- Shopify Partner Account & Development Store

### Installation

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <repo-url>
   cd countdown_timer
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```
   *(This will leverage workspaces to install both root and frontend dependencies).*

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add your Shopify API keys and MongoDB connection string:
   ```env
   SHOPIFY_API_KEY=your_api_key
   MONGODB_URI=mongodb://localhost:27017/shopify-timers
   ```

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   This command starts the Shopify CLI, your backend Node server, and the Vite React frontend.

5. **Deploy the Extension**:
   ```bash
   npm run deploy
   ```
   This will deploy the App Theme Extension to Shopify so merchants can add the timer block natively to their themes.

---

## Architecture Decisions

- **Frontend (React + Polaris)**: Built using Shopify's official Polaris design system for a native admin experience. We handle state dynamically using functional components and hooks.
- **Backend (Node.js + Express)**: A lightweight, performant API backend routing requests securely using Shopify's session validation toolset.
- **Database (MongoDB/Mongoose)**: Chosen for its flexible document schema. Timer configurations vary significantly between "Fixed" and "Evergreen" types, and target IDs are varied arrays, making a NoSQL format ideal. Mongoose handles strictly typing our `Timer` model.
- **Storefront Integration (Theme App Extensions)**: Instead of injecting legacy script tags, we use a modern Theme App Extension (`extensions/timer-extension`). This ensures blazing-fast rendering, zero theme-code pollution, and native integration with the merchant's Shopify Theme Editor. Custom CSS handles sizing and spacing without overly aggressive resets.

---

## API Endpoints Documentation

### Public Storefront API

Endpoints accessed by the Storefront App Extension. CORS enabled.

#### `GET /api/widget/timer`
Fetches the active timer configuration to display on the storefront for a specific product.
- **Query Params**: 
  - `shop` (string, required): The permanent Shopify domain (e.g., `store.myshopify.com`).
  - `productId` (string, required): The GraphQL ID of the product being viewed (extracted from Liquid).
- **Response**: `200 OK` with the `Timer` JS object. Automatically increments the `impressions` analytics counter for the timer. Returns `404` if no matching timer is found.

### Admin App API

Endpoints protected by Shopify session authentication, accessed strictly by the React admin dashboard.

#### `GET /api/timers`
Retrieves a list of timers configured by the merchant.
- **Query Params**:
  - `search` (string, optional): A keyword to filter timers by name natively at the DB-level (case-insensitive regex).
  - `sort` (string, optional): Sorting order. Accepts `newest` or `oldest`. Defaults to oldest.
- **Response**: `200 OK` with an array of `Timer` objects.

#### `POST /api/timers`
Creates a newly configured timer.
- **Body**: Timer configuration object (name, type, config, targeting, etc). 
- **Response**: `201 Created` with the successfully saved `Timer` object.

#### `PUT /api/timers/:id`
Updates an existing timer configuration.
- **Params**: `id` - The MongoDB ObjectId of the timer.
- **Body**: Full or partial updated fields to be applied to the Timer object.
- **Response**: `200 OK` with the newly updated `Timer` object. Returns `404` if not found.

#### `DELETE /api/timers/:id`
Deletes a specific timer.
- **Params**: `id` - The MongoDB ObjectId of the timer.
- **Response**: `200 OK` on successful deletion. Returns `404` if not found.
