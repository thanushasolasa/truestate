# TruEstate - Retail Sales Management System

## Overview

TruEstate is a full-stack retail sales management system designed to handle large-scale transaction data with advanced search, filtering, sorting, and pagination capabilities. The system processes 830K+ transactions with real-time filtering and provides an intuitive interface for managing retail sales data efficiently.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Tailwind CSS, TanStack Query, Recharts |
| Backend | Node.js, Express.js, Mongoose |
| Database | MongoDB Atlas |

## Search Implementation Summary

Full-text search is implemented across **Customer Name**, **Phone Number**, and **Product Name** fields using case-insensitive regex matching. The search functionality is debounced (300ms) to optimize performance and works seamlessly alongside filters and sorting. The backend uses MongoDB's `$or` operator with regex patterns to perform efficient case-insensitive searches across multiple fields simultaneously.

## Filter Implementation Summary

Multi-select filters are implemented for **Customer Region**, **Gender**, **Product Category**, **Tags**, and **Payment Method** using MongoDB's `$in` operator. Range-based filters are provided for **Age Range** and **Date Range** using `$gte` and `$lte` operators. All filters work independently and can be combined to create complex queries. Filter state is maintained in URL parameters, ensuring persistence across page refreshes and enabling shareable filter configurations.

## Sorting Implementation Summary

Sorting is implemented for **Date** (default: newest first), **Quantity**, and **Customer Name** (A-Z / Z-A) with ascending/descending toggle functionality. The sorting mechanism preserves active search and filter states, allowing users to sort filtered results without losing their filter selections. Sort options are passed as URL parameters in the format `field_direction` (e.g., `date_desc`, `customer_asc`).

## Pagination Implementation Summary

Pagination is configured to display **10 items per page** with Next/Previous navigation controls. The pagination system retains active search, filter, and sort states when navigating between pages. Page numbers and total count are displayed, and pagination state is managed through URL parameters, enabling direct page access and shareable paginated views.

## Setup Instructions

```bash
# Clone repository
git clone https://github.com/parthDOOM/truestate.git
cd truestate

# Backend setup
cd backend
npm install
cp .env.example .env   # Add MONGODB_URI
npm run seed           # Seed database
npm run dev            # Starts on port 5000

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev            # Starts on port 5173
```

Open **http://localhost:5173**

## Environment Variables

Create `backend/.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/truestate
PORT=5000
```
