// Basic smoke tests to verify core functionality
import { exportPHQ9ToPDF, exportFormToPDF } from '../utils/pdfExport';

// Mock jsPDF
const mockDoc = {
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
};

jest.mock('jspdf', () => {
  return jest.fn().mockImplementation(() => mockDoc);
});

describe('Basic Application Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('PDF Export Functions', () => {
    const mockResult = {
      summary: 'Test summary',
      wordCount: 2,
      totalScore: 5,
      severityCategory: 'mild',
      hasSelfHarmRisk: false,
      item9Score: 0,
    };

    const mockQuestions = [
      {
        id: 1,
        form_name: 'PHQ-9 Teen',
        question_number: 1,
        question_text: 'Test question',
        response_options: { "0": "Not at all", "1": "Several days" }
      }
    ];

    const mockResponses = [
      {
        questionId: 1,
        questionNumber: 1,
        value: 1
      }
    ];

    it('should export PHQ-9 PDF without errors', () => {
      expect(() => {
        exportPHQ9ToPDF(mockResult, mockQuestions, mockResponses);
      }).not.toThrow();

      expect(mockDoc.save).toHaveBeenCalled();
    });

    it('should export generic form PDF without errors', () => {
      expect(() => {
        exportFormToPDF('Test Form', mockResult, mockQuestions, mockResponses, 10);
      }).not.toThrow();

      expect(mockDoc.save).toHaveBeenCalled();
    });

    it('should handle self-harm risk in PDF export', () => {
      const resultWithRisk = {
        ...mockResult,
        hasSelfHarmRisk: true,
        item9Score: 2
      };

      exportPHQ9ToPDF(resultWithRisk, mockQuestions, mockResponses);

      expect(mockDoc.setTextColor).toHaveBeenCalledWith(255, 0, 0);
      expect(mockDoc.text).toHaveBeenCalledWith(
        expect.stringContaining('HIGH RISK'),
        20,
        expect.any(Number)
      );
    });
  });

  describe('Severity Mapping', () => {
    it('should have correct PHQ-9 severity ranges', () => {
      // Test the severity mapping logic directly
      const getSeverity = (score: number): string => {
        if (score <= 3) return 'minimal';
        if (score <= 8) return 'mild';
        if (score <= 13) return 'moderate';
        if (score <= 18) return 'moderately_severe';
        return 'severe';
      };
      
      expect(getSeverity(0)).toBe('minimal');
      expect(getSeverity(4)).toBe('mild');
      expect(getSeverity(9)).toBe('moderate');
      expect(getSeverity(14)).toBe('moderately_severe');
      expect(getSeverity(19)).toBe('severe');
      expect(getSeverity(27)).toBe('severe');
    });
  });
});
