# Sarvajnya (ಸರ್ವಜ್ಞ) - Police AI Platform

Sarvajnya is an advanced, AI-powered intelligence and forensic analysis platform built for the Karnataka State Police (KSP). It accelerates criminal investigations by bridging the gap between raw data and actionable intelligence, empowering officers to make rapid, data-driven decisions.

## 🚀 Features

- **Conversational AI Copilot**: A bilingual (English & Kannada) chat interface that translates complex investigative queries into real-time insights, suspect profiles, and predictive alerts.
- **Forensic Network Visualizer**: Interactive, physics-based graph visualization to uncover hidden connections between suspects, gangs, financial transactions, and events.
- **Geospatial Hotspot Map**: Dynamic mapping of crime incidents using CartoDB layers, featuring localized intelligence and density mapping to predict and prevent future occurrences.
- **Predictive Crime Analytics**: Forecasting and trend analysis dashboard to identify emerging crime syndicates and modus operandi shifts before they escalate.
- **Automated Intelligence Dossiers**: One-click generation of comprehensive PDF suspect profiles and intelligence reports.
- **Seamless Theme Engine**: Full support for both Dark Mode (tactical operations) and Light Mode (office environments).

## 💻 Technology Stack

- **Frontend Framework**: React 18 with TypeScript and Vite
- **Styling**: Tailwind CSS & Lucide React Icons
- **Data Visualization**: Recharts (Analytics), Vis-network (Graph Theory), Leaflet/React-Leaflet (Geospatial)
- **PDF Generation**: jspdf & html2canvas
- **State Management**: React Hooks (Context-free for modularity)

## 🛠️ Setup and Execution Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone <YOUR_GITHUB_REPO_URL>
   cd Sarvagnya
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5175` (or the port specified in your terminal).

### Building for Production
To build the application for deployment:
```bash
npm run build
```
The optimized files will be available in the `dist` directory.

## 🎯 Problem Statement Addressed
Police officers often spend countless hours manually cross-referencing FIRs, telecom logs, and financial records across isolated databases. This data fragmentation delays investigations and allows organized crime syndicates to operate undetected.

## 🌍 Proposed Impact and Use Case
Sarvajnya eliminates data silos by providing an integrated, intuitive dashboard for investigators. By allowing an officer to simply type "Show me the network for Blade Manja" in Kannada or English, the platform instantly maps out associates, previous FIRs, and financial links, reducing hours of manual forensic work into seconds. This leads to faster suspect apprehension, better resource allocation (beat mapping), and proactive crime prevention.
