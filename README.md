# PHQ-9 Intake Assistant

An AI-powered PHQ-9 depression scale assessment tool for adolescent clinic providers. This application uses GPT-4o-mini to generate structured clinical summaries from PHQ-9 responses, helping healthcare providers quickly identify key symptoms and risk factors. This is an MVP and NOT a diagnostic tool. 

## Features

- **Interactive PHQ-9 Form**: Complete depression scale assessment with real-time scoring
- **AI-Powered Summaries**: GPT-4o-mini generates structured clinical summaries for providers
- **Risk Detection**: Automatic flagging of self-harm/suicidality risk (Item 9 > 0)
- **PDF Export**: Professional clinical reports with all assessment data
- **Severity Classification**: Automatic categorization (minimal, mild, moderate, moderately severe, severe)
- **Modern UI**: Responsive design built with Next.js and Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS 4
- **Backend**: Next.js API Routes
- **AI**: OpenAI GPT-4o-mini for summarization
- **Database**: Supabase (configured for future use)
- **PDF Export**: jsPDF for clinical report generation
- **Validation**: Zod for request validation
- **Hosting**: Vercel-ready deployment

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenAI API key
- Supabase account (optional, for future features)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd ai-summarizer
```

2. Install dependencies:
```bash
npm install
```

3. Install additional required packages:
```bash
npm i @supabase/supabase-js openai jspdf zod
```

4. Create environment variables:
```bash
cp .env.example .env.local
```

5. Configure your `.env.local` file:
```bash
# OpenAI (required for AI summarization)
OPENAI_API_KEY="sk-your-openai-api-key"

# Supabase (optional, for future auth/storage features)
NEXT_PUBLIC_SUPABASE_URL="https://YOUR-PROJECT-REF.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR-ANON-KEY"
```

### Running the Application

1. Start the development server:
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

3. Complete a PHQ-9 assessment and generate AI summaries

## Usage

1. **Complete PHQ-9 Assessment**: Answer all 9 depression scale questions (0-3 scale)
2. **Review Results**: See real-time total score and severity classification
3. **Generate Summary**: Click "Generate AI Summary" to create clinical summary
4. **Export PDF**: Download professional clinical report for medical records

## API Endpoints

### POST /api/summarize

Generates AI-powered PHQ-9 summaries for healthcare providers.

**Request Body:**
```json
{
  "phq9Responses": [0, 1, 2, 1, 0, 2, 1, 0, 0],
  "totalScore": 7,
  "severityCategory": "mild"
}
```

**Response:**
```json
{
  "summary": "Structured clinical summary...",
  "wordCount": 142,
  "totalScore": 7,
  "severityCategory": "mild",
  "hasSelfHarmRisk": false,
  "item9Score": 0
}
```

## PHQ-9 Scoring

- **0-4**: Minimal depression
- **5-9**: Mild depression  
- **10-14**: Moderate depression
- **15-19**: Moderately severe depression
- **20-27**: Severe depression

**Important**: Item 9 (self-harm/suicidality) scores > 0 indicate high risk requiring immediate clinical attention.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push to main branch

### Environment Variables for Production

Ensure these are set in your deployment platform:
- `OPENAI_API_KEY`: Your OpenAI API key
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL (optional)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anonymous key (optional)

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── summarize/
│   │       └── route.ts          # AI summary API endpoint
│   ├── layout.tsx                # App layout and metadata
│   ├── page.tsx                  # Main PHQ-9 assessment UI
│   └── globals.css               # Global styles with Tailwind
├── lib/
│   └── supabaseClient.ts         # Supabase client configuration
```

## Clinical Disclaimer

This application is designed to assist healthcare providers in PHQ-9 assessment and documentation. It is not a diagnostic tool and should always be reviewed by qualified healthcare professionals. The AI-generated summaries are intended to support clinical decision-making, not replace professional judgment.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions:
- Create an issue on GitHub
- Check the documentation
- Contact the development team

---

**Built with ❤️ for healthcare providers**