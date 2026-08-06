# TomatoGuard AI

AI-powered tomato disease detection application.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. MongoDB Setup

Make sure MongoDB is installed and running on your system:

- **Local MongoDB**: Install from [mongodb.com](https://www.mongodb.com/try/download/community)
- **MongoDB Atlas**: Use cloud MongoDB for free at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/TomatoGuardAI?directConnection=true
PORT=3000
JWT_SECRET=your-secret-key-here-change-this-in-production
```

For MongoDB Atlas, use:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/TomatoGuardAI
```

### 4. Start the Servers

You need to run **TWO servers**:

**Option 1: Start both automatically (Windows)**
```bash
# Double-click or run:
start-all-services.bat
```

**Option 2: Start manually**

**Terminal 1 - Node.js API Server:**
```bash
npm start
```
Runs on `http://localhost:3000` (authentication & database)

**Terminal 2 - Python ML Service:**
```bash
python app.py
```
Runs on `http://localhost:5000` (image analysis)

**Note:** Both servers must be running for the application to work properly.

## Database Collections

### Users Collection
- `fullName` (String, required)
- `email` (String, required, unique)
- `password` (String, required, hashed)
- `createdAt` (Date)

### Scans Collection
- `userId` (ObjectId, reference to User)
- `imageUrl` (String, required)
- `isHealthy` (Boolean)
- `diseaseName` (String)
- `confidence` (Number, 0-100)
- `createdAt` (Date)

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create a new account
- `POST /api/auth/login` - Login to existing account

### Scans
- `POST /api/scans` - Create a new scan (requires authentication)
- `GET /api/scans` - Get user's scans (requires authentication)
- `GET /api/scans/:id` - Get a specific scan (requires authentication)

## ML Model Integration

The application uses a TensorFlow/Keras model (`tomato-disease-detection-model.h5`) for disease detection.

### Setup Python ML Service

1. **Install Python dependencies:**
```bash
pip install -r requirements.txt
```

2. **Start the ML service:**
```bash
# Windows
python app.py
# OR double-click start-ml-service.bat

# Linux/Mac
python3 app.py
```

The ML service will run on `http://localhost:5000`

**Important:** The ML service MUST be running before you can analyze images. If you see an error "Error analyzing image", make sure the Python service is started.

3. **Model Classes:**
The model detects the following diseases:
- Bacterial Spot
- Early Blight
- Late Blight
- Leaf Mold
- Septoria Leaf Spot
- Spider Mites
- Target Spot
- Tomato Yellow Leaf Curl Virus
- Tomato Mosaic Virus
- Healthy

### API Endpoints

- `GET /api/health` - Check if model is loaded
- `POST /api/predict` - Analyze image and return prediction
  - Body: `{ "image": "base64_encoded_image_data" }`
  - Returns: `{ "success": true, "result": { "disease_name": "...", "is_healthy": false, "confidence": 95.5 } }`

## Frontend

Open the HTML files in your browser or use a local server to view the application.

#### Model Files

Due to GitHub size limitations, model files are hosted on Google Drive.

- Baseline CNN Model: [Download Here](https://drive.google.com/file/d/12itnlKv9y0XUA0keDu4xERSif8KlVWSv/view?usp=sharing)
- Disease Detection Model: [Download Here](https://drive.google.com/file/d/1vWmLN6xxvX4yNmeOQKkxcnfbKQQVxQyO/view?usp=sharing)


