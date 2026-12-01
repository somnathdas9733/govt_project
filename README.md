# Digital Public Infrastructure Prioritization Platform

A citizen grievance platform for collecting public infrastructure problems, analyzing urgency, and helping government teams prioritize district-level action.

Citizens can submit grievances about roads, healthcare, water, education, electricity, internet, and transport. Submitted grievances are stored in Firebase and reflected in the live district dashboard and AI advisor.

##GrowthX : 4SY49A

## Features

- Citizen grievance submission with state and district selection.
- Real-time Firebase Firestore grievance storage and updates.
- District-wise grievance totals and category breakdowns.
- High-priority and solved/actioned grievance tracking.
- AI analysis of submitted grievance descriptions.
- AI advisor responses grounded in stored grievance data.
- Citizen email sign-in and account creation with Firebase Authentication.
- Searchable Indian state and district data.
- Responsive citizen and government dashboard views.

## Technology

- React and TypeScript
- Vite
- Express
- Firebase Authentication
- Firebase Firestore
- OpenRouter AI API
- Tailwind CSS

## Local Setup

### Prerequisites

- Node.js 20 or later
- A Firebase project with Authentication and Firestore enabled
- An OpenRouter API key for AI features

### Install

```bash
npm install
```

Create a local `.env` file using [.env.example](.env.example) as a template. Add the OpenRouter and Firebase configuration values there. Do not commit `.env` or share its secret values.

Start the development server:

```bash
npm run dev
```

The application runs on `http://localhost:3000` by default.

## Firebase Configuration

Enable these Firebase services:

1. Email/Password authentication.
2. Cloud Firestore.

Deploy the repository Firestore rules with:

```bash
firebase deploy --only firestore:rules --project YOUR_FIREBASE_PROJECT_ID
```

The rules allow grievance creation and realtime reads while preventing updates and deletes from the client.

## Available Commands

```bash
npm run dev      # Start the development server
npm run lint     # Run TypeScript validation
npm run build    # Create the production build
npm run preview  # Preview the Vite production build
```

## Deployment

For Vercel deployment:

1. Add the repository to Vercel.
2. Add the variables from `.env` in the Vercel project environment settings.
3. Deploy the project.

Keep `OPENROUTER_API_KEY` server-side. Firebase web configuration values use the `VITE_FIREBASE_` prefix and are intended for the browser; Firestore Security Rules protect the stored data.

