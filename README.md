# Tavu AI

**Speak Your Language. Understand the World.**

Tavu AI is an AI-powered real-time translation platform that breaks down language barriers and connects people across the globe. Whether you're communicating with international teams, connecting with family members, or building global relationships, Tavu AI makes seamless multilingual communication effortless.

## ✨ Features

- **🌍 100+ Languages Supported** - From Spanish to Japanese, Arabic to Hindi, communicate in any language you need
- **⚡ Real-time Translation** - Lightning-fast AI translation that feels instant with no delays
- **🧠 AI-Powered Accuracy** - Advanced artificial intelligence preserves meaning, context, and intent
- **👥 Team & Family Workspaces** - Create workspaces for your team or family members
- **💬 Live Chat Translation** - Real-time chat with instant translation
- **🔒 Secure & Private** - Your conversations are protected with enterprise-grade security
- **📱 Responsive Design** - Works seamlessly across desktop, tablet, and mobile devices

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, pnpm, or bun
- Firebase project (for authentication and real-time features)
- OpenAI API key (for translation services)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/tavu-ai.git
   cd tavu-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your environment variables:
   ```env
   # Firebase
   NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   
   # OpenAI
   OPENAI_API_KEY=your_openai_api_key
   
   # Database
   DATABASE_URL=your_database_url
   
   # Email (optional)
   EMAIL_FROM=your_email@domain.com
   EMAIL_SERVER_HOST=smtp.gmail.com
   EMAIL_SERVER_PORT=587
   EMAIL_SERVER_USER=your_email@gmail.com
   EMAIL_SERVER_PASSWORD=your_app_password
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   # or
   bun dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

## 🏗️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **UI Components**: Radix UI, shadcn/ui
- **Authentication**: Firebase Auth
- **Database**: Neon (PostgreSQL)
- **Real-time**: Firebase Firestore
- **AI Translation**: OpenAI GPT
- **Email**: React Email, Nodemailer
- **File Storage**: AWS S3
- **Deployment**: Vercel

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── (app)/             # Protected app routes
│   │   ├── dashboard/     # User dashboard
│   │   ├── chat/          # Chat conversations
│   │   ├── workspace/     # Workspace management
│   │   └── profile/       # User profile
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   └── guest-chat/        # Guest chat functionality
├── components/            # Reusable components
│   ├── ui/               # Base UI components
│   ├── layout/           # Layout components
│   ├── landing/          # Landing page components
│   └── dialogs/          # Modal dialogs
├── lib/                  # Utility libraries
│   ├── stores/           # State management (Zustand)
│   └── hooks/            # Custom React hooks
└── emails/               # Email templates
```

## 🎯 How It Works

1. **Create Your Free Account** - Sign up in seconds with no credit card required
2. **Invite Your Team or Family** - Add members to your workspace for collaborative translation
3. **Start a Conversation in Any Language** - Type in your native language and watch others understand you instantly

## 🌟 Key Features in Detail

### Real-time Translation
- Instant translation as you type
- Preserves context and meaning, not just words
- Supports 100+ languages and dialects

### Workspace Management
- Create workspaces for teams or families
- Invite members with role-based permissions
- Audit logs for workspace activities

### Guest Chat
- Share temporary chat rooms with anyone
- No account required for guests
- Perfect for one-time conversations

### User Management
- Secure authentication with Firebase
- Profile management with photo uploads
- Password change and account settings

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set up environment variables in Vercel dashboard
4. Deploy automatically on every push

### Manual Deployment

```bash
npm run build
npm start
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📧 Email: support@tavu.ai
- 💬 Discord: [Join our community](https://discord.gg/tavu-ai)
- 📖 Documentation: [docs.tavu.ai](https://docs.tavu.ai)
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/tavu-ai/issues)

## 🙏 Acknowledgments

- OpenAI for providing the translation AI
- Firebase for authentication and real-time features
- Vercel for hosting and deployment
- The open-source community for amazing tools and libraries

---

**Made with ❤️ by the Tavu AI team**
