# HiredX Platform - Explained Like You're 5! 🎓

## What is HiredX? 🤔

Imagine you're a student who wants to get a job after college. HiredX is like a super smart helper that:
- Helps you practice for job interviews with a robot teacher 🤖
- Checks your resume and tells you how to make it better 📄
- Connects you with companies that want to hire students 🏢
- Lets you talk to recruiters (people who hire for companies) 💬

## Who Uses HiredX? 👥

There are 3 main types of people who use HiredX:

1. **Students** 🎓 - People studying in college who want jobs
2. **TPOs** 👨‍🏫 - Teachers who help students find jobs (Training & Placement Officers)
3. **Recruiters** 💼 - People from companies who hire students

## What Technologies Does HiredX Use? 🛠️

Think of building HiredX like building a house. We need different tools for different parts:

### The Front Part (What You See) 🎨
- **React** - Like the walls and rooms of our house
- **TypeScript** - A special language that helps prevent mistakes
- **Tailwind CSS** - Like paint and decorations to make it look pretty
- **Vite** - A super fast tool that helps build our house quickly

### The Back Part (The Brain) 🧠
- **Node.js** - The engine that makes everything work
- **Express** - Like the plumbing that connects everything
- **Supabase** - A place to store all our information (like a filing cabinet)

### Special AI Tools 🤖
- **OpenAI** - The smart robot that asks interview questions
- **PDF.js** - A tool that can read resume files
- **Clerk** - A security guard that checks who can enter

## How is the Code Organized? 📁

Our code is organized like a big filing cabinet:

```
hiredX/
├── client/           # The pretty part users see
│   ├── pages/        # Different screens (like Home, Dashboard)
│   ├── components/   # Reusable pieces (like buttons, forms)
│   └── hooks/        # Special helpers for React
├── server/           # The brain that processes everything
│   ├── routes/       # Different paths the app can take
│   └── index.ts      # The main control center
├── database/         # Where we store all information
├── types/           # Definitions of what data looks like
└── shared/          # Code used by both client and server
```

## Main Features Explained 🌟

### 1. Resume Scanner 📄
**What it does:** Reads your resume and tells you how to improve it
**How it works:** 
- You upload a PDF file
- Our robot reads it using PDF.js
- AI analyzes the content and gives suggestions
- Like having a teacher check your homework!

### 2. Mock Interview 🎤
**What it does:** Practice job interviews with an AI
**How it works:**
- AI asks you interview questions
- You answer (typing or speaking)
- AI gives you feedback on your answers
- Tracks your eye contact using your camera
- Like practicing a play before the real performance!

### 3. Job Board 💼
**What it does:** Shows available jobs for students
**How it works:**
- Companies post job openings
- Students can search and apply
- System tracks application status
- Like a bulletin board but digital!

### 4. Messaging System 💬
**What it does:** Lets students and recruiters talk to each other
**How it works:**
- Real-time chat (messages appear instantly)
- Connection requests (like friend requests)
- Organized conversations
- Like WhatsApp but for job hunting!

### 5. Virtual Job Fair 🎪
**What it does:** Online event where students meet companies
**How it works:**
- Companies set up virtual booths
- Students can visit and chat
- Schedule interviews
- Like a real job fair but on your computer!

## Database - Where We Store Everything 🗄️

Think of our database like a huge library with different sections:

- **Users Table** - Basic info about everyone (name, email, etc.)
- **Students Table** - School info, grades, skills
- **Companies Table** - Company details, industry, size
- **Jobs Table** - Job postings with requirements
- **Applications Table** - Who applied for what job
- **Messages Table** - All the conversations
- **Interviews Table** - Scheduled interview times

## How Different Parts Talk to Each Other 🗣️

1. **Frontend (React)** - What you see and click
2. **API Routes** - Like messengers that carry requests
3. **Database** - Where information is stored
4. **External Services** - AI helpers and other tools

```
User clicks button → Frontend sends request → API processes → Database stores/retrieves → Response back to user
```

## Security - Keeping Everything Safe 🔒

- **Clerk Authentication** - Makes sure only the right people can log in
- **Role-based Access** - Students see student stuff, recruiters see recruiter stuff
- **Data Validation** - Checks that information is correct before saving
- **Secure Connections** - All data is encrypted (scrambled) when traveling

## Cool AI Features 🤖

### Smart Interview Questions
- AI generates questions based on your field of study
- Adapts difficulty based on your answers
- Provides personalized feedback

### Resume Analysis
- Scans for keywords employers look for
- Suggests improvements
- Scores your resume out of 100

### Eye Contact Monitoring
- Uses your camera to check if you're looking at the screen
- Helps improve interview presence
- Gives tips for better eye contact

## File Structure Breakdown 📂

### Important Files:
- `package.json` - List of all tools we use
- `App.tsx` - Main app component that holds everything
- `index.ts` - Server starting point
- `database-schema.sql` - Blueprint for our database

### Key Folders:
- `/pages` - Different screens (Dashboard, Interview, etc.)
- `/components` - Reusable UI pieces
- `/routes` - Server endpoints for different features
- `/types` - Definitions of data structures

## How to Run HiredX 🚀

1. **Install Dependencies** - Get all the tools we need
   ```bash
   npm install
   ```

2. **Start Development** - Run the app locally
   ```bash
   npm run dev
   ```

3. **Build for Production** - Make it ready for real users
   ```bash
   npm run build
   ```

## Testing 🧪

We have special test files that:
- Check if features work correctly
- Make sure nothing breaks when we add new code
- Test different user scenarios
- Located in `/testsprite_tests/` folder

## Future Plans 🔮

- **Mobile App** - Use HiredX on your phone
- **Video Interviews** - Face-to-face practice sessions
- **Advanced Analytics** - Better insights for everyone
- **Multi-language Support** - Use in different languages

## Summary 📝

HiredX is like a digital career counselor that:
- Uses modern web technologies (React, Node.js, AI)
- Connects students with job opportunities
- Provides AI-powered practice and feedback
- Stores everything securely in a database
- Works in real-time for instant communication

It's built with lots of small, reusable pieces that work together like LEGO blocks to create a complete platform for campus placements! 🎯

---

*Remember: Every big application is just lots of small, simple pieces working together! 🧩*