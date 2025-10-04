import { POST } from '../summarize/route';
import { NextRequest } from 'next/server';

// Mock NextResponse and NextRequest
jest.mock('next/server', () => ({
  ...jest.requireActual('next/server'),
  NextResponse: {
    json: (data: any, options?: any) => ({
      json: () => Promise.resolve(data),
      status: options?.status || 200,
      ok: (options?.status || 200) < 400,
    })
  },
  NextRequest: class MockNextRequest {
    constructor(public url: string, public init?: any) {}
    async json() {
      return JSON.parse(this.init?.body || '{}');
    }
  }
}));

// Mock OpenAI
const mockOpenAI = {
  chat: {
    completions: {
      create: jest.fn(),
    },
  },
};

jest.mock('openai', () => {
  return {
    OpenAI: jest.fn().mockImplementation(() => mockOpenAI),
  };
});

describe('/api/summarize', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.OPENAI_API_KEY = 'test-key';
  });

  afterEach(() => {
    delete process.env.OPENAI_API_KEY;
  });

  it('should successfully generate a summary with valid input', async () => {
    const mockCompletion = {
      choices: [
        {
          message: {
            content: 'Test summary for PHQ-9 assessment with moderate depression symptoms.',
          },
        },
      ],
    };

    mockOpenAI.chat.completions.create.mockResolvedValue(mockCompletion);

    const requestBody = {
      phq9Responses: [1, 2, 0, 1, 2, 1, 0, 1, 0],
      totalScore: 8,
      severityCategory: 'mild',
    };

    const request = new NextRequest('http://localhost:3000/api/summarize', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.summary).toBe('Test summary for PHQ-9 assessment with moderate depression symptoms.');
    expect(data.wordCount).toBe(9);
    expect(data.totalScore).toBe(8);
    expect(data.severityCategory).toBe('mild');
    expect(data.hasSelfHarmRisk).toBe(false);
    expect(data.item9Score).toBe(0);
  });

  it('should detect self-harm risk when item 9 score > 0', async () => {
    const mockCompletion = {
      choices: [
        {
          message: {
            content: 'Test summary with self-harm risk detected.',
          },
        },
      ],
    };

    mockOpenAI.chat.completions.create.mockResolvedValue(mockCompletion);

    const requestBody = {
      phq9Responses: [2, 3, 2, 3, 2, 3, 2, 3, 2], // item 9 (index 8) = 2
      totalScore: 22,
      severityCategory: 'severe',
    };

    const request = new NextRequest('http://localhost:3000/api/summarize', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.hasSelfHarmRisk).toBe(true);
    expect(data.item9Score).toBe(2);
  });

  it('should return 400 for invalid request data', async () => {
    const requestBody = {
      phq9Responses: [1, 2, 0], // Wrong length
      totalScore: 8,
      severityCategory: 'mild',
    };

    const request = new NextRequest('http://localhost:3000/api/summarize', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
    const errorData = await response.json();
    expect(errorData.error).toBe('Invalid request data');
  });

  it('should return 400 for invalid total score', async () => {
    const requestBody = {
      phq9Responses: [1, 2, 0, 1, 2, 1, 0, 1, 0],
      totalScore: 30, // Invalid score > 27
      severityCategory: 'mild',
    };

    const request = new NextRequest('http://localhost:3000/api/summarize', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  it('should return 400 for invalid response values', async () => {
    const requestBody = {
      phq9Responses: [1, 2, 0, 1, 2, 1, 0, 1, 5], // Invalid value > 3
      totalScore: 8,
      severityCategory: 'mild',
    };

    const request = new NextRequest('http://localhost:3000/api/summarize', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  it('should return 500 when OpenAI API key is not configured', async () => {
    delete process.env.OPENAI_API_KEY;

    const requestBody = {
      phq9Responses: [1, 2, 0, 1, 2, 1, 0, 1, 0],
      totalScore: 8,
      severityCategory: 'mild',
    };

    const request = new NextRequest('http://localhost:3000/api/summarize', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);

    expect(response.status).toBe(500);
    const errorData = await response.json();
    expect(errorData.error).toBe('OpenAI API key not configured');
  });

  it('should return 500 when OpenAI API fails', async () => {
    mockOpenAI.chat.completions.create.mockRejectedValue(new Error('OpenAI API error'));

    const requestBody = {
      phq9Responses: [1, 2, 0, 1, 2, 1, 0, 1, 0],
      totalScore: 8,
      severityCategory: 'mild',
    };

    const request = new NextRequest('http://localhost:3000/api/summarize', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);

    expect(response.status).toBe(500);
    const errorData = await response.json();
    expect(errorData.error).toBe('Internal server error');
  });

  it('should return 500 when OpenAI returns no completion', async () => {
    mockOpenAI.chat.completions.create.mockResolvedValue({
      choices: [],
    });

    const requestBody = {
      phq9Responses: [1, 2, 0, 1, 2, 1, 0, 1, 0],
      totalScore: 8,
      severityCategory: 'mild',
    };

    const request = new NextRequest('http://localhost:3000/api/summarize', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);

    expect(response.status).toBe(500);
    const errorData = await response.json();
    expect(errorData.error).toBe('Failed to generate summary');
  });

  it('should call OpenAI with correct parameters', async () => {
    const mockCompletion = {
      choices: [
        {
          message: {
            content: 'Test summary',
          },
        },
      ],
    };

    mockOpenAI.chat.completions.create.mockResolvedValue(mockCompletion);

    const requestBody = {
      phq9Responses: [1, 2, 0, 1, 2, 1, 0, 1, 0],
      totalScore: 8,
      severityCategory: 'mild',
    };

    const request = new NextRequest('http://localhost:3000/api/summarize', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    await POST(request);

    expect(mockOpenAI.chat.completions.create).toHaveBeenCalledWith({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: expect.stringContaining('AI intake assistant for adolescent clinics'),
        },
        {
          role: 'user',
          content: expect.stringContaining('PHQ-9 Responses: [1, 2, 0, 1, 2, 1, 0, 1, 0]'),
        },
      ],
      max_tokens: 200,
      temperature: 0.3,
    });
  });
});
