import '@testing-library/jest-dom'

// Mock jsPDF
jest.mock('jspdf', () => {
  return jest.fn().mockImplementation(() => ({
    setFontSize: jest.fn(),
    setFont: jest.fn(),
    text: jest.fn(),
    splitTextToSize: jest.fn().mockReturnValue(['test text']),
    setTextColor: jest.fn(),
    addPage: jest.fn(),
    save: jest.fn(),
    internal: {
      pageSize: {
        getWidth: () => 595,
        getHeight: () => 842,
      },
    },
  }))
})

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
}))

// Mock environment variables
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
process.env.OPENAI_API_KEY = 'test-openai-key'

// Mock cookies
global.ResponseCookies = global.ResponseCookies || class ResponseCookies {
  constructor() {
    this.cookies = new Map();
  }
  
  getSetCookie() {
    return Array.from(this.cookies.values());
  }
  
  set(name, value) {
    this.cookies.set(name, `${name}=${value}`);
  }
  
  delete(name) {
    this.cookies.delete(name);
  }
};

// Mock Next.js server components
global.Request = global.Request || function Request(input, init) {
  Object.defineProperty(this, 'url', {
    value: input,
    writable: false
  });
  this.method = init?.method || 'GET';
  this.headers = new Map(Object.entries(init?.headers || {}));
  
  this.json = async () => ({});
};

global.Response = global.Response || class Response {
  constructor(body, init) {
    this.status = init?.status || 200;
    this.ok = this.status >= 200 && this.status < 300;
    this._body = body;
  }
  
  async json() {
    return typeof this._body === 'string' ? JSON.parse(this._body) : this._body;
  }
  
  static json(data, init) {
    return new Response(JSON.stringify(data), init);
  }
};
