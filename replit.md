# Quiz Dash - Knowledge Runner Game

## Overview

Quiz Dash is a high-speed endless runner game inspired by Subway Surfers, where players must answer quiz questions while dodging obstacles. The game combines the excitement of fast-paced endless running with educational quiz mechanics, creating an engaging learning experience. Players run through dynamic environments, answer questions to gain speed boosts and rewards, and can customize their characters with various cosmetics. The game features a donation system for supporting development without paywalls, ensuring all content remains accessible to free players.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript**: Modern component-based UI with type safety
- **Three.js Integration**: 3D game world using @react-three/fiber and @react-three/drei for immersive graphics
- **Vite Build System**: Fast development and optimized production builds
- **Tailwind CSS + Radix UI**: Comprehensive UI styling with accessible component library
- **GLSL Shader Support**: Advanced graphics capabilities for visual effects

### State Management
- **Zustand Stores**: Lightweight state management for game logic, quiz system, save data, audio, and donations
- **Local Storage Persistence**: Client-side data persistence for profiles, progress, and settings without requiring authentication
- **Memory-based Backend Storage**: Simple in-memory data storage for development with extensible interface

### Game Architecture
- **Component-based Game Objects**: Modular system for Player, Obstacles, Collectibles, Environment, and Quiz components
- **Real-time Game Loop**: Frame-based updates using React Three Fiber's useFrame hook
- **Touch and Keyboard Controls**: Responsive input handling for both mobile and desktop platforms
- **Dynamic Difficulty Scaling**: Adaptive challenge progression based on player performance

### Quiz System
- **Modular Quiz Engine**: Flexible question system supporting multiple categories, difficulties, and custom packs
- **Local Quiz Builder**: In-app tool for creating and sharing custom quiz content
- **Import/Export Functionality**: JSON-based quiz pack sharing system

### Audio System
- **Context-based Audio Management**: Centralized audio control with mute/unmute functionality
- **Effect-based Sound Design**: Audio feedback for game events (hits, success, etc.)

### Monetization Strategy
- **Donation-based Model**: PayPal and GCash integration with no gameplay restrictions
- **Cosmetic Rewards**: Visual incentives for supporters without pay-to-win mechanics
- **Local Recognition System**: Client-side supporter badge system

## External Dependencies

### Core Framework Dependencies
- **React Three Fiber Ecosystem**: @react-three/fiber, @react-three/drei, @react-three/postprocessing for 3D rendering
- **Radix UI Components**: Comprehensive set of accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework for styling
- **TypeScript**: Type safety and enhanced development experience

### Database and ORM
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **PostgreSQL**: Primary database solution (configured for Neon serverless)
- **Database Migrations**: Structured schema management in ./migrations directory

### Development Tools
- **Vite**: Fast build tool with HMR and development server
- **ESBuild**: Production bundling for server-side code
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

### Payment Integration
- **PayPal**: International donation processing
- **GCash**: Philippines-based mobile payment support
- **QR Code Generation**: External API service for payment QR codes

### Utility Libraries
- **React Query**: Data fetching and caching (currently minimal backend usage)
- **Zustand**: Lightweight state management
- **Date-fns**: Date manipulation utilities
- **Nanoid**: Unique ID generation