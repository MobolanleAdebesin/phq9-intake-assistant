import {useEffect, useState} from "react"; 
import { exportPHQ9ToPDF } from '@/utils/pdfExport';
import {getPhq9Questions} from "@/app/api/form_request/route";

interface Question {
    number: number;
    text: string;
    options: Record<string, string>;
}
interface PHQ9Response {
    summary: string;
    wordCount: number;
    totalScore: number;
    severityCategory: string;
    hasSelfHarmRisk: boolean;
    item9Score: number;
  }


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
  
export default function Form(){
    const [questions, setQuestions] = useState<Question[]>([]);
    const [userResponses, setUserResponses] = useState<number[]>(new Array(9).fill(0));
    const [isLoading, setIsLoading] = useState(true);
    const [isSummarizing, setIsSummarizing] = useState(false);
    const [summary, setSummary] = useState<PHQ9Response | null>(null);
     const [error, setError] = useState<string | null>(null);
    const totalScore = userResponses.reduce((sum, score) => sum + score, 0);
    const severityCategory = SEVERITY_MAP[totalScore as keyof typeof SEVERITY_MAP];
    
    const handleResponseChange = (index: number, value: number) => {
        const newResponses = [...userResponses];
        newResponses[index] = value;
        setUserResponses(newResponses);
    };


    

    const handleSubmit = async () => {
        if (totalScore === 0) {
          setError('Please complete at least one PHQ-9 question');
          return;
        }
    
        setIsSummarizing(true);
        setError(null);
    
        try {
          const response = await fetch('/api/summarize', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              phq9Responses: userResponses,
              totalScore,
              severityCategory,
            }),
          });
    
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to generate summary');
          }
    
          const data = await response.json();
          setSummary(data);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
          setIsSummarizing(false);
        }
      };



  const exportToPDF = () => {
    if (!summary) return;
    
    // Transform current data to match the PDF utility interface
    const q = questions.map((question, index) => ({
      id: question.number,
      form_name: 'PHQ-9 Teen',
      question_number:question.number,
      question_text: question.text,
      response_options: question.options
    }));
    
    const formResponses = userResponses.map((value, index) => ({
      questionId: index + 1,
      questionNumber: index + 1,
      value: value
    }));
    
    exportPHQ9ToPDF(summary, q, formResponses);
  };

    useEffect(() => {
        async function fetchQuestions(){
            try{
                const q = await getPhq9Questions();
                setQuestions(q as Question[]);
                setIsLoading(false);
            } catch (error){
                console.error("Error fetching questions:", error);
                setIsLoading(false);
            }
        }
        fetchQuestions();
         
    }, []);
    if(isLoading){
        return <div>Loading...</div>;
    }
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
              {questions.map((question, index) => (
                <div key={question.number} className="border rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-sm font-medium text-gray-700 w-8 flex-shrink-0">
                      {question.number}.
                    </span>
                    <div className="flex-1">
                      <p className="text-sm text-gray-800 mb-3">{question.text}</p>
                      <div className="flex gap-2">
                        {Object.entries(question.options).map(([value, label]) => (
                          <label key={value} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name={`question-${question.number}`}
                              value={value}
                              checked={userResponses[index] === parseInt(value)}
                              onChange={() => handleResponseChange(index, parseInt(value))}
                              className="text-blue-600"
                            />
                            <span className="text-xs text-gray-600">{label}</span>
                          </label>
                        ))
                        }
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
              {userResponses[8] > 0 && (
                <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded">
                  <span className="text-red-800 font-medium text-sm">
                    ⚠️ Self-harm/suicidality risk detected (Item 9 score: {userResponses[8]})
                  </span>
                </div>
              )}
            </div>
  
            <button
              onClick={handleSubmit}
              disabled={isSummarizing || totalScore === 0}
              className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isSummarizing ? 'Generating Summary...' : 'Generate AI Summary'}
            </button>
          </div>
  
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">{error}</p>
            </div>
          )}
          {!summary && !isSummarizing && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <p className="text-gray-800">No summary generated yet</p>
            </div>
          )}
          {isSummarizing && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <p className="text-gray-800">Generating summary...</p>
            </div>
          )}
  
          {summary && (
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
                <p className="text-gray-800 leading-relaxed">{summary.summary}</p>
              </div>
  
              <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div className="bg-gray-50 p-3 rounded">
                  <div className="font-medium text-gray-600">Total Score</div>
                  <div className="text-lg font-semibold">{summary.totalScore}/27</div>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <div className="font-medium text-gray-600">Severity</div>
                  <div className="text-lg font-semibold capitalize">{summary.severityCategory.replace('_', ' ')}</div>
                </div>
                <div className={`p-3 rounded ${summary.hasSelfHarmRisk ? 'bg-red-50' : 'bg-green-50'}`}>
                  <div className="font-medium text-gray-600">Risk Status</div>
                  <div className={`text-lg font-semibold ${summary.hasSelfHarmRisk ? 'text-red-600' : 'text-green-600'}`}>
                    {summary.hasSelfHarmRisk ? 'High Risk' : 'Low Risk'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    )
}