# PokerTracker

PokerTracker is a mobile application integrated with Capacitor for multiplatform support.

## Prerequisites

Make sure you have the following installed in your development environment:

- Node.js
- Android Studio

## Installation

Follow these steps to restore the entire development environment after cloning the repository.

### 1. Install dependencies

Install all required packages:

```bash
npm install
```

### 2. Configure environment variables

Create your local environment configuration file:

```bash
cp .env.example .env
```

### 3. Build the project

Generate the production build:

```bash
npm run build
```

### 4. Sync Capacitor platforms

Sync the web assets with the native Android and iOS projects:

```bash
npx cap sync
```

## Usage

### Web

Start the local development server:

```bash
npm run dev
```

### Android

Open the Android project in Android Studio:

```bash
npx cap open android
```

> **Note:** Once Android Studio opens, select your device or emulator and click **Run**.