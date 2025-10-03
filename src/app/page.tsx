'use client';

import { useState } from 'react';
import jsPDF from 'jspdf';

interface PHQ9Response {
  summary: string;
  wordCount: number;
  totalScore: number;
  severityCategory: string;
  hasSelfHarmRisk: boolean;
  item9Score: number;
}

const PHQ9_QUESTIONS = [
  'Little interest or pleasure in doing things',
  'Feeling down, depressed, or hopeless',
  'Trouble falling or staying asleep, or sleeping too much',
  'Feeling tired or having little energy',
  'Poor appetite or overeating',
  'Feeling bad about yourself - or that you are a failure or have let yourself or your family down',
  'Trouble concentrating on things, such as reading the newspaper or watching television',
  'Moving or speaking so slowly that other people could have noticed. Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual',
  'Thoughts that you would be better off dead, or of hurting yourself'
];

const SEVERITY_MAP = {
  0: 'minimal',
  1: 'minimal',
  2: 'minimal',
  3: 'minimal',
  4: 'mild',
  5: 'mild',
  6: 'mild',
  7: 'mild',
  8: 'mild',
  9: 'moderate',
  10: 'moderate',
  11: 'moderate',
  12: 'moderate',
  13: 'moderate',
  14: 'moderately_severe',
  15: 'moderately_severe',
  16: 'moderately_severe',
  17: 'moderately_severe',
  18: 'moderately_severe',
  19: 'severe',
  20: 'severe',
  21: 'severe',
  22: 'severe',
  23: 'severe',
  24: 'severe',
  25: 'severe',
  26: 'severe',
  27: 'severe',
};

export default function Home() {
  const [responses, setResponses] = useState<number[]>(new Array(9).fill(0));
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PHQ9Response | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalScore = responses.reduce((sum, score) => sum + score, 0);
  const severityCategory = SEVERITY_MAP[totalScore as keyof typeof SEVERITY_MAP];

  const handleResponseChange = (index: number, value: number) => {
    const newResponses = [...responses];
    newResponses[index] = value;
    setResponses(newResponses);
  };

  const handleSubmit = async () => {
    if (totalScore === 0) {
      setError('Please complete at least one PHQ-9 question');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phq9Responses: responses,
          totalScore,
          severityCategory,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate summary');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const exportToPDF = () => {
    if (!result) return;
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    
    // Title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('PHQ-9 Intake Summary', margin, 30);
    
    // Date
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, 45);
    
    // Patient Information Section
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Assessment Results', margin, 65);
    
    // PHQ-9 Scores
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    let yPos = 80;
    
    // Individual question responses
    doc.text('PHQ-9 Individual Responses:', margin, yPos);
    yPos += 10;
    
    PHQ9_QUESTIONS.forEach((question, index) => {
      const score = responses[index];
      const scoreText = score > 0 ? ` (Score: ${score})` : ' (Score: 0)';
      const wrappedQuestion = doc.splitTextToSize(`${index + 1}. ${question}${scoreText}`, contentWidth);
      doc.text(wrappedQuestion, margin, yPos);
      yPos += wrappedQuestion.length * 5 + 2;
    });
    
    // Summary section
    yPos += 10;
    doc.setFont('helvetica', 'bold');
    doc.text('Summary', margin, yPos);
    yPos += 10;
    
    doc.setFont('helvetica', 'normal');
    const summaryLines = doc.splitTextToSize(result.summary, contentWidth);
    doc.text(summaryLines, margin, yPos);
    yPos += summaryLines.length * 5 + 10;
    
    // Key metrics
    doc.setFont('helvetica', 'bold');
    doc.text('Key Metrics:', margin, yPos);
    yPos += 10;
    
    doc.setFont('helvetica', 'normal');
    doc.text(`• Total PHQ-9 Score: ${result.totalScore}/27`, margin, yPos);
    yPos += 8;
    doc.text(`• Severity Category: ${result.severityCategory.replace('_', ' ').toUpperCase()}`, margin, yPos);
    yPos += 8;
    doc.text(`• Self-Harm Risk: ${result.hasSelfHarmRisk ? 'HIGH RISK (Item 9 score > 0)' : 'Low Risk'}`, margin, yPos);
    yPos += 8;
    doc.text(`• Summary Word Count: ${result.wordCount} words`, margin, yPos);
    
    // Risk warning if applicable
    if (result.hasSelfHarmRisk) {
      yPos += 15;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 0, 0); // Red color
      doc.text('⚠️ HIGH RISK: Self-harm/suicidality detected', margin, yPos);
      doc.setTextColor(0, 0, 0); // Reset to black
      doc.setFont('helvetica', 'normal');
      doc.text('Immediate clinical attention recommended.', margin, yPos + 8);
      yPos += 20; // Add extra space after risk warning
    }
    
    // Check if we need a new page for footer
    const pageHeight = doc.internal.pageSize.getHeight();
    const footerSpace = 35; // Space needed for footer
    
    if (yPos + footerSpace > pageHeight - 20) {
      doc.addPage();
      yPos = 20;
    }
    
    // Footer
    doc.setFontSize(8);
    doc.text('Generated by PHQ-9 Intake Assistant', margin, pageHeight - 20);
    doc.text('This is not a diagnostic tool and should be reviewed by qualified healthcare providers.', margin, pageHeight - 10);
    
    // Save the PDF
    const fileName = `PHQ9-Summary-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            PHQ-9 Intake Assistant
          </h1>
          <p className="text-gray-600">
            AI-powered summary generation for adolescent clinic providers
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">PHQ-9 Depression Scale</h2>
          <p className="text-sm text-gray-600 mb-6">
            Over the last 2 weeks, how often have you been bothered by any of the following problems?
            (0 = Not at all, 1 = Several days, 2 = More than half the days, 3 = Nearly every day)
          </p>

          <div className="space-y-4">
            {PHQ9_QUESTIONS.map((question, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="text-sm font-medium text-gray-700 w-8 flex-shrink-0">
                    {index + 1}.
                  </span>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800 mb-3">{question}</p>
                    <div className="flex gap-2">
                      {[0, 1, 2, 3].map((value) => (
                        <label key={value} className="flex items-center gap-1">
                          <input
                            type="radio"
                            name={`question-${index}`}
                            value={value}
                            checked={responses[index] === value}
                            onChange={() => handleResponseChange(index, value)}
                            className="text-blue-600"
                          />
                          <span className="text-xs text-gray-600">{value}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-700">Total Score:</span>
              <span className="text-xl font-bold text-blue-600">{totalScore}/27</span>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="font-medium text-gray-700">Severity:</span>
              <span className="text-lg font-semibold capitalize text-blue-600">
                {severityCategory.replace('_', ' ')}
              </span>
            </div>
            {responses[8] > 0 && (
              <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded">
                <span className="text-red-800 font-medium text-sm">
                  ⚠️ Self-harm/suicidality risk detected (Item 9 score: {responses[8]})
                </span>
              </div>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || totalScore === 0}
            className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Generating Summary...' : 'Generate AI Summary'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">AI Summary</h2>
              <button
                onClick={exportToPDF}
                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
              >
                Export PDF
              </button>
            </div>
            
            <div className="prose max-w-none">
              <p className="text-gray-800 leading-relaxed">{result.summary}</p>
            </div>

            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="bg-gray-50 p-3 rounded">
                <div className="font-medium text-gray-600">Word Count</div>
                <div className="text-lg font-semibold">{result.wordCount}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="font-medium text-gray-600">Total Score</div>
                <div className="text-lg font-semibold">{result.totalScore}/27</div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="font-medium text-gray-600">Severity</div>
                <div className="text-lg font-semibold capitalize">{result.severityCategory.replace('_', ' ')}</div>
              </div>
              <div className={`p-3 rounded ${result.hasSelfHarmRisk ? 'bg-red-50' : 'bg-green-50'}`}>
                <div className="font-medium text-gray-600">Risk Status</div>
                <div className={`text-lg font-semibold ${result.hasSelfHarmRisk ? 'text-red-600' : 'text-green-600'}`}>
                  {result.hasSelfHarmRisk ? 'High Risk' : 'Low Risk'}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}