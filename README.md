# Training Simulation Platform

A full-stack training simulation platform where learners practice conversations with AI personas in a simulated call/chat environment.

## How to Run Locally

### Prerequisites
- Node.js 18 or higher
- npm or yarn package manager
- Supabase account (free tier available)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Set Up Supabase Database

1. Create a Supabase account at [supabase.com](https://supabase.com)
2. Create a new project
3. Navigate to **SQL Editor** in your Supabase dashboard
4. Run the SQL script from `lib/database/schema.sql` to create all tables
5. Run the SQL script from `lib/database/seed.sql` to populate personas and scenarios

### Step 3: Configure Environment Variables

Create a `.env.local` file in the project root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

You can find these values in your Supabase project settings under **API**.

### Step 4: Enable Realtime (Optional)

If you want real-time message updates:
1. Go to Supabase Dashboard → **Database** → **Replication**
2. Enable **Realtime** for the `messages` table

### Step 5: Run the Development Server

```bash
npm run dev
```

### Step 6: Open the Application

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

The application should now be running locally and ready to use.

---

## Short Architecture & Flow Overview

### System Architecture

```
┌─────────────────────────────────┐
│      Next.js 15 Application      │
│  ┌─────────────┐  ┌───────────┐  │
│  │  Frontend   │  │  API      │  │
│  │  (React)    │  │  Routes   │  │
│  └─────────────┘  └───────────┘  │
└──────────────┬───────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│      Supabase (PostgreSQL)      │
│  ┌───────────────────────────┐  │
│  │  Tables:                 │  │
│  │  - personas              │  │
│  │  - scenarios             │  │
│  │  - sessions              │  │
│  │  - messages              │  │
│  │  - assessments           │  │
│  │  - feedback              │  │
│  │  - metrics               │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```

### Application Flow

1. **Session Creation**
   - User clicks "Start Simulation"
   - API randomly selects one persona and one scenario from the database
   - New session record created with status "active"
   - Scenario details and persona information displayed to user

2. **Message Exchange**
   - User types and sends a message
   - Message saved to database via API
   - SimulationEngine processes the message using persona's OCEAN traits
   - Persona response generated based on conversation phase and personality
   - Both user and persona messages saved to database
   - Messages displayed in chat interface (updates via Realtime if enabled)

3. **Live Feedback (Extension)**
   - FeedbackGenerator analyzes conversation state in real-time
   - Context-aware hints generated based on:
     - Current conversation phase (greeting, verification, investigation, resolution)
     - Persona characteristics
     - Scenario type
     - User message patterns
   - Feedback displayed in sidebar as conversations progress

4. **Session Completion**
   - User clicks "Complete" button
   - Session status updated to "completed"
   - AssessmentEngine analyzes all messages
   - Scores calculated across 6 dimensions
   - Achievements determined based on performance
   - Results displayed in assessment panel

5. **Observability (Extension)**
   - Metrics dashboard polls `/api/metrics` every 5 seconds
   - Real-time statistics displayed including active sessions, message counts, errors, and response times

### Key Components

- **SimulationEngine** (`lib/simulation/engine.ts`): Rules-based AI that generates persona responses using OCEAN personality traits
- **FeedbackGenerator** (`lib/simulation/feedback-generator.ts`): Provides context-aware real-time feedback
- **AssessmentEngine** (`lib/assessment/assessor.ts`): Evaluates performance across 6 dimensions and calculates achievements
- **API Routes** (`app/api/`): Next.js API routes handling sessions, messages, assessments, metrics, and feedback
- **React Components** (`components/`): UI components for chat interface, feedback display, assessment panel, and observability dashboard

---

## Personas & Scenarios Included

### Personas (8 Total)

Each persona has unique OCEAN personality traits (scored 0-100) that influence their communication style:

1. **Sarah Chen** - Customer Support Specialist
   - Tone: Professional and empathetic
   - OCEAN Traits: Openness 75, Conscientiousness 85, Extraversion 60, Agreeableness 90, Neuroticism 30

2. **Michael Rodriguez** - Technical Support Agent
   - Tone: Direct and solution-focused
   - OCEAN Traits: Openness 65, Conscientiousness 90, Extraversion 70, Agreeableness 75, Neuroticism 25

3. **Emily Johnson** - Billing Representative
   - Tone: Friendly and reassuring
   - OCEAN Traits: Openness 70, Conscientiousness 80, Extraversion 75, Agreeableness 85, Neuroticism 35

4. **David Kim** - Account Manager
   - Tone: Consultative and patient
   - OCEAN Traits: Openness 80, Conscientiousness 75, Extraversion 65, Agreeableness 80, Neuroticism 40

5. **Jessica Martinez** - Service Coordinator
   - Tone: Energetic and helpful
   - OCEAN Traits: Openness 85, Conscientiousness 70, Extraversion 90, Agreeableness 88, Neuroticism 20

6. **Robert Thompson** - Compliance Officer
   - Tone: Formal and precise
   - OCEAN Traits: Openness 60, Conscientiousness 95, Extraversion 50, Agreeableness 70, Neuroticism 45

7. **Amanda White** - Retention Specialist
   - Tone: Persuasive and understanding
   - OCEAN Traits: Openness 75, Conscientiousness 80, Extraversion 80, Agreeableness 85, Neuroticism 30

8. **James Wilson** - Escalation Manager
   - Tone: Calm and authoritative
   - OCEAN Traits: Openness 70, Conscientiousness 90, Extraversion 55, Agreeableness 75, Neuroticism 35

### Scenarios (10 Total)

Each scenario includes a 6-digit Call ID, service type, subject, and detailed notes:

1. **Call ID: 428391** - Billing - Refund Request
   - Customer requesting refund for duplicate charge ($99.99)

2. **Call ID: 562847** - Technical Support - Account Access Issue
   - User unable to log in, account locked after multiple failed attempts

3. **Call ID: 739264** - Billing - Payment Method Update
   - Customer wants to change payment method from credit card to bank transfer

4. **Call ID: 185639** - Account Management - Feature Inquiry
   - Customer asking about premium features, currently on free tier

5. **Call ID: 647281** - Technical Support - Password Reset
   - User forgot password, security questions answered correctly

6. **Call ID: 392516** - Billing - Invoice Dispute
   - Customer disputing invoice, claims service was not provided

7. **Call ID: 824975** - Service Coordination - Schedule Change Request
   - Customer needs to reschedule appointment

8. **Call ID: 516827** - Compliance - Data Privacy Inquiry
   - Customer requesting GDPR compliance information

9. **Call ID: 293741** - Billing - Subscription Cancellation
   - Customer wants to cancel subscription

10. **Call ID: 681354** - Technical Support - Feature Not Working
    - User reports feature malfunction with error details

---

## Extensions Implemented

All three extensions have been implemented:

### 1. Live Feedback System ✅

**Why I implemented this:**
Live feedback is the most valuable extension for training purposes. It provides real-time guidance to learners, helping them improve their conversation skills immediately rather than waiting until the end. This creates a more effective learning experience similar to having a trainer providing immediate feedback during practice.

**Features:**
- Context-aware hints and tips during conversations
- Real-time suggestions for greeting, verification, empathy, probing, and resolution
- Toggleable feedback display (can be hidden/shown)
- Color-coded feedback types:
  - 💡 Hints (yellow) - General suggestions
  - 💡 Tips (blue) - Best practice recommendations
  - ⚠️ Reminders (orange) - Important things to remember
  - 📋 Compliance (purple) - Compliance and documentation reminders
- Phase-aware feedback that adapts to conversation stage
- Persona-specific suggestions based on OCEAN traits

**Implementation Details:**
- `FeedbackGenerator` class analyzes conversation state in real-time
- Feedback triggered based on message count, conversation phase, and user message patterns
- Stored in database for persistence and displayed in sidebar component

### 2. Simulation Assessment ✅

**Why I implemented this:**
Assessment is essential for tracking progress and providing measurable feedback. Without assessment, learners have no way to know if they're improving or what areas need work. The gamification elements make it engaging and motivate continued practice, turning training into a more interactive experience.

**Features:**
- Comprehensive 6-dimensional scoring system:
  - **Greeting** (0-10): Proper greeting and rapport building
  - **Verification** (0-10): Customer identity verification
  - **Clarity** (0-10): Clear and concise communication
  - **Empathy** (0-10): Showing understanding and empathy
  - **Probing** (0-10): Asking effective questions to gather information
  - **Resolution** (0-10): Successfully reaching a solution
- Time-to-resolve tracking (measures efficiency)
- Detailed feedback report with specific improvement areas
- Gamification with achievements/badges:
  - 🌟 Perfect Greeting - Score 10/10 on greeting
  - 🔒 Security Master - Score 10/10 on verification
  - ⭐ Excellent Performance - Total score 55+/60
  - ⚡ Speed Demon - Resolve in under 3 minutes
  - ❤️ Empathy Champion - Score 10/10 on empathy
  - 🎯 Efficient Communicator - High score with minimal messages

**Implementation Details:**
- `AssessmentEngine` class analyzes all messages after session completion
- Rule-based scoring system evaluates each dimension
- Achievements calculated based on performance thresholds
- Results displayed in visual assessment panel with progress bars

### 3. Observability Dashboard ✅

**Why I implemented this:**
Observability is crucial for production systems and demonstrates professional development practices. It provides insights into system performance, helps identify issues, and would be essential for a real-world application. This shows understanding of production-grade application requirements.

**Features:**
- Real-time metrics display:
  - **Active Sessions**: Current active sessions count
  - **Peak Sessions**: Maximum concurrent sessions
  - **Total Messages**: Cumulative message count
  - **Error Count**: Tracked errors in the system
  - **Reconnect Count**: Connection issues
  - **Response Times**: Average, P50 (median), P95 (95th percentile)
- System health indicator (Healthy/Degraded/Unhealthy)
- Auto-refreshing every 5 seconds
- Timestamped updates
- Manual refresh button

**Implementation Details:**
- Metrics stored in database
- API endpoint aggregates and calculates statistics
- Dashboard component polls API every 5 seconds
- Visual indicators for system health status

**Why All Three Extensions:**
- **Live Feedback**: Most valuable for immediate learning and skill improvement
- **Assessment**: Essential for progress tracking, motivation, and identifying improvement areas
- **Observability**: Demonstrates production-ready practices and helps with debugging and monitoring

Together, these extensions create a comprehensive training platform with real-time guidance, performance measurement, and system monitoring.

---

## Known Limitations

1. **No User Authentication**: Sessions are not tied to specific users. Anyone can access any session. This could be added using Supabase Auth.

2. **No Session History**: Past sessions are not displayed or accessible. Users cannot review previous training sessions or track progress over time.

3. **Simplified Response Generation**: Rules-based responses may feel repetitive after extended use. The persona responses follow patterns rather than natural conversation flow.

4. **Limited Scenario Variety**: Only 10 scenarios are included. While easily expandable, more variety would provide better training coverage.

5. **No Real-time Updates for Feedback**: Live feedback updates via polling rather than true real-time. Could be enhanced with Supabase Realtime subscriptions.

6. **No Persistence of Simulation State**: Engine state (conversation phase, message count) resets on page refresh. State is not saved to database between refreshes.

7. **Basic Error Handling**: Error handling is present but could be more sophisticated with retry logic, better error messages, and error recovery.

8. **Limited Accessibility**: While responsive, accessibility features like screen reader support and keyboard navigation could be enhanced.

---

## What I'd Do With More Time

### 1. Enhanced Simulation Engine
- More nuanced persona responses based on full conversation history
- Multiple conversation branches and paths
- Dynamic scenario progression that adapts based on user responses
- More natural conversation flow with context-aware responses

### 2. User Authentication & Profiles
- Supabase Auth integration for user accounts
- User profiles with progress tracking and statistics
- Session history page showing all past simulations
- Personal analytics and improvement trends

### 3. Advanced Gamification
- Streaks and progress tiers (Bronze, Silver, Gold levels)
- Leaderboards comparing performance with other users
- Skill badges and achievements system expansion
- Progress visualization charts and graphs
- Daily challenges and goals

### 4. Real-time Features Enhancement
- Supabase Realtime for all data (messages, feedback, sessions)
- Collaborative features for team training
- Live session monitoring for trainers
- Real-time notifications system

### 5. Enhanced Observability
- Per-session filtering and detailed analytics
- Comprehensive event logs with timestamps
- Export metrics to CSV/JSON for analysis
- Historical trend analysis and charts
- Performance metrics per persona/scenario type

### 6. Accessibility Improvements
- Full keyboard navigation support
- Comprehensive screen reader support (ARIA labels)
- High contrast mode option
- Font size adjustments
- Reduced motion support

### 7. Testing Suite
- Unit tests for simulation engine, feedback generator, and assessment logic
- Integration tests for API routes
- E2E tests with Playwright or Cypress
- Performance testing and optimization

### 8. Additional Features
- Session replay functionality
- Export conversations as PDF or text
- Custom persona creation
- Scenario builder for trainers
- Multi-language support
- Advanced analytics dashboard
- CI/CD pipeline with automated testing
- Monitoring and error tracking (Sentry integration)
