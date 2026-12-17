# PixelEnd 🎨✨

*A creative marketplace and showcase platform for photographers, painters, and digital artists.*

**Live App:** [pixel-end.vercel.app](https://pixel-end.vercel.app/)

PixelEnd lets users explore curated art and photography galleries, view high-resolution artwork in an interactive showcase, like, comment, save to cart or wishlist, upload new creations, and complete buyer downloads.

---

## 🚀 Features

### 🎭 Artist & Creator Features
- **Authentication & Profile Dashboard**: JWT-based registration and login, customizable profile picture, and live counts for purchases, uploads, wishlist, and likes.
- **Upload Creations**: Upload art or photography (`multer` memory storage up to 2 MB, persisted in MongoDB `Creation` documents) with category and description.
- **Interactive Showcase**: Fullscreen zoomable viewer (`+`/`-` scroll zoom), artist metadata, wishlist toggling, and related-artwork discovery.

### 🛒 Explorer & Buyer Features
- **Curated Art & Photography Galleries**:
  - **Art Categories**: Skyscapes, Fantasy, Anime, AI Art, Fan Art, Cosplay, Adoptables, Comics, Sci-Fi, Superheroes, Traditional Art, 3D Art.
  - **Photography Categories**: Beauty, Architecture, Nature, Landscapes, Macro, Wildlife, Night Sky, Flowers, Mountains, Clouds.
- **Social Interactions**: Like/unlike artworks, add/remove cart items, and post/view comments.
- **Buyer Dashboard & Checkout**: Select output format (`JPEG`, `PNG`, `TIFF`) and quality (`Standard`, `High`, `Ultra`), complete simulated QR payment, download artwork, and record purchases.

### 💾 Backend & Deployment
- **Node.js + Express 5 REST API** with **MongoDB / Mongoose** persistence.
- **Unified Vercel Deployment**: Configured via root [`vercel.json`](./vercel.json) using **Vercel Services** to route `/api/*` to `my-app/Backend` and `/*` to `my-app/Frontend`.
- **Local Dev Proxy**: Vite proxies `/api/*` to `http://localhost:5000` automatically during local development.

---

## 🧩 Tech Stack

- **Frontend**: React 19, Vite 6, React Router 7, Axios, Framer Motion, Material UI Icons, Lucide React
- **Backend**: Node.js (ESM), Express 5, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `multer`
- **Database**: MongoDB (Local MongoDB for development; MongoDB Atlas on Vercel)
- **Hosting**: Vercel (Frontend + Backend Services)

---

## 📂 Project Structure

```text
PixelEnd/
├── vercel.json                       # Vercel Services routing (/api -> Backend, /* -> Frontend)
├── README.md
└── my-app/
    ├── Backend/
    │   ├── config/db.js              # Serverless-cached MongoDB connection
    │   ├── middleware/authMiddleware.js
    │   ├── models/                   # User, Creation, Like, Cart, Comment
    │   ├── routes/                   # auth, user, creations, like, cart, comment, download
    │   ├── .env.example
    │   ├── index.js                  # Express app export + local HTTP listener
    │   └── package.json
    └── Frontend/
        ├── public/assets/            # Gallery images & branding assets
        ├── src/
        │   ├── api/                  # API base URL helper & auth requests
        │   ├── Components/           # Navbar, Menubar, Image, ImageGrid, Showcase, Dashboard, BuyerDashboard, Pay, UploadImage, Footer
        │   ├── context/              # AuthContext
        │   ├── data/                 # imageData & photographyCategories
        │   ├── Pages/                # Category pages, Auth pages, Static pages
        │   ├── App.jsx
        │   └── main.jsx
        ├── vite.config.js            # Vite config with /api -> localhost:5000 proxy
        └── package.json
```

---

## ⚙️ Local Setup

### 1. Clone the Repository
```bash
git clone https://github.com/keshavdhiman-4/PixelEnd.git
cd PixelEnd
```

### 2. Configure & Run the Backend
Make sure MongoDB is running locally on `mongodb://localhost:27017` (or set a MongoDB Atlas URI).

```bash
cd my-app/Backend
cp .env.example .env   # adjust MONGO_URI / JWT_SECRET / PORT as needed
npm install
npm start              # runs on http://localhost:5000
```

Environment variables (`my-app/Backend/.env`):
- `MONGO_URI` (or `MONGODB_URI`) — MongoDB connection string
- `JWT_SECRET` — Secret key used to sign JWTs
- `PORT` — Server port (defaults to `5000`)

### 3. Run the Frontend
In a separate terminal:

```bash
cd my-app/Frontend
npm install
npm run dev            # runs on http://localhost:5173 with /api proxied to :5000
```

---

## 🌐 API Endpoints

| Area | Method & Path | Description |
|---|---|---|
| Health | `GET /api/health` | API & database connectivity status |
| Auth | `POST /api/auth/register` | Register a new user |
| Auth | `POST /api/auth/login` | Authenticate and receive JWT |
| User | `GET /api/user` | Get current user details (auth) |
| Profile | `GET` / `PUT /api/user/profile-picture` | Fetch or update profile picture (auth) |
| Dashboard | `GET /api/user/dashboard` | User stats, wishlist, likes, purchases, uploads (auth) |
| Wishlist | `POST /api/user/wishlist`, `GET /api/user/wishlist/:imageId` | Toggle or check wishlist item (auth) |
| Purchases | `POST /api/user/buy` | Record a creation purchase (auth) |
| Uploads | `POST /api/user/upload` | Upload artwork (`multipart/form-data`, auth) |
| Creations | `GET /api/creations`, `GET /api/creations/:id` | List or fetch uploaded creations |
| Likes | `POST /api/like`, `GET /api/like/:imageId` | Toggle or check like status (auth) |
| Cart | `POST /api/cart`, `GET /api/cart`, `GET` / `DELETE /api/cart/:imageId` | Manage cart items (auth) |
| Comments | `POST /api/comment` (auth), `GET /api/comment/:imageId` | Post or read artwork comments |
| Download | `GET /api/download/:id` | Download uploaded creation asset (auth) |

---

## ☁️ Deploying on Vercel

1. Connect the repository to Vercel with **Root Directory** cleared (repository root) and **Framework Preset** set to **Services** so [`vercel.json`](./vercel.json) is used.
2. Add Environment Variables in Vercel Project Settings:
   - `MONGODB_URI` (or `MONGO_URI`) — MongoDB Atlas connection string
   - `JWT_SECRET` — Strong random secret
3. Push to `main` to deploy both `frontend` (`my-app/Frontend`) and `backend` (`my-app/Backend`) together.

---

## 🤝 Contributions

Contributions are welcome! Feel free to open issues, submit pull requests, or suggest enhancements.

## 📜 License

This project is licensed under the MIT License.
