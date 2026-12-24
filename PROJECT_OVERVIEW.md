# Wordle MERN Stack Game

## Project Name and Description

**Wordle MERN Stack Game** is a full-stack word-guessing application inspired by Wordle. The React frontend provides a six-row, five-letter puzzle board with an on-screen keyboard, while the Express and MongoDB backend manages words, users, authentication, and solved-word tracking.

## Features and Functionality

- Six-attempt Wordle-style guessing experience
- Five-letter puzzle board with visual tile feedback:
  - Green for a correct letter in the correct position
  - Yellow for a correct letter in the wrong position
  - Gray for a letter not in the word
- On-screen keyboard with letter-state colors
- Physical keyboard support
- User signup and login APIs
- Guest play support
- Random word selection from MongoDB
- User-specific unsolved-word selection
- Solved-word tracking for registered users
- Game reset and replay functionality
- Responsive dark-themed interface

## Technologies Used

### Frontend

- React 19
- React DOM
- Vite
- JavaScript (ES modules)
- CSS
- Fetch API

### Backend

- Node.js
- Express 5
- Mongoose
- MongoDB
- CORS
- dotenv

### Development and Tooling

- npm
- Oxlint
- Node.js CommonJS modules
- JSON-based word data conversion

## Setup and Installation

### Prerequisites

- Node.js 20.19 or newer (or Node.js 22.12 or newer)
- npm
- A MongoDB database

### 1. Install the backend dependencies

From the project root:

```bash
npm install
```

The root dependencies provide Express, Mongoose, CORS, and dotenv for the backend.

### 2. Configure MongoDB

Create or update `backend/config.env` with a valid MongoDB connection string:

```env
MONGO_URI=your_mongodb_connection_string
```

Keep `config.env` private and do not commit database credentials.

### 3. Install the frontend dependencies

```bash
cd wordle/wordle-app
npm install
```

## Instructions to Run the Application

### Start the backend

From the project root:

```bash
cd backend
node server.js
```

The backend listens on `http://localhost:3000`.

### Start the frontend

In a second terminal:

```bash
cd wordle/wordle-app
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### API integration note

The current frontend is configured to call `http://localhost:5000/api`, while the included backend server listens on port `3000` and exposes its routes at the root path. Update the frontend API URL and backend route paths so they match before expecting the two applications to exchange game requests.

## Short Demonstration

1. Open the application in a browser.
2. Use the on-screen keyboard or your physical keyboard to enter a five-letter word.
3. Press **ENTER** to submit the guess.
4. Read the tile colors:
   - Green indicates the correct letter in the correct position.
   - Yellow indicates the correct letter in the wrong position.
   - Gray indicates that the letter is not in the word.
5. Continue for up to six guesses.
6. When the game ends, use **Play Again** to reset the board.

## AI Development Use

I used **Code0** throughout development as an AI assistant to continuously check the project for errors and improve the implementation. Code0 was especially helpful when I was unable to connect to MongoDB using Mongoose.

During that debugging process, Code0 helped me:

- Review the MongoDB connection configuration and Mongoose setup
- Check the `MONGO_URI` environment variable and connection flow
- Identify likely causes of connection failures, including configuration and environment issues
- Suggest clearer error handling and connection diagnostics
- Review the related backend code and recommend fixes

The suggestions were helpful because they provided a structured way to investigate the problem, verify configuration, and improve the reliability of the database connection rather than relying on trial and error.
