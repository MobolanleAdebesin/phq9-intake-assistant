import { exportPHQ9ToPDF, exportFormToPDF } from '../pdfExport';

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

describe('PDF Export Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockPHQ9Result = {
    summary: 'Test summary for PHQ-9 assessment',
    wordCount: 8,
    totalScore: 15,
    severityCategory: 'moderate',
    hasSelfHarmRisk: false,
    item9Score: 0,
  };

  const mockQuestions = [
    {
      id: 1,
      form_name: 'PHQ-9 Teen',
      question_number: 1,
      question_text: 'Feeling down, depressed, irritable, or hopeless?',
      response_options: {
        "0": "Not at all",
        "1": "Several days",
        "2": "More than half the days",
        "3": "Nearly every day"
      }
    },
    {
      id: 2,
      form_name: 'PHQ-9 Teen',
      question_number: 2,
      question_text: 'Little interest or pleasure in doing things?',
      response_options: {
        "0": "Not at all",
        "1": "Several days",
        "2": "More than half the days",
        "3": "Nearly every day"
      }
    }
  ];

  const mockResponses = [
    {
      questionId: 1,
      questionNumber: 1,
      value: 2
    },
    {
      questionId: 2,
      questionNumber: 2,
      value: 1
    }
  ];

  describe('exportPHQ9ToPDF', () => {
    it('should create a PDF with correct title and content', () => {
      exportPHQ9ToPDF(mockPHQ9Result, mockQuestions, mockResponses);

      expect(mockDoc.setFontSize).toHaveBeenCalledWith(18);
      expect(mockDoc.setFont).toHaveBeenCalledWith('helvetica', 'bold');
      expect(mockDoc.text).toHaveBeenCalledWith('PHQ-9 Intake Summary', 20, 30);
    });

    it('should include generated date', () => {
      const mockDate = new Date('2024-01-01');
      jest.spyOn(global, 'Date').mockImplementation(() => mockDate as any);
      jest.spyOn(mockDate, 'toLocaleDateString').mockReturnValue('1/1/2024');

      exportPHQ9ToPDF(mockPHQ9Result, mockQuestions, mockResponses);

      expect(mockDoc.text).toHaveBeenCalledWith('Generated: 1/1/2024', 20, 45);
    });

    it('should include assessment results section', () => {
      exportPHQ9ToPDF(mockPHQ9Result, mockQuestions, mockResponses);

      expect(mockDoc.setFontSize).toHaveBeenCalledWith(14);
      expect(mockDoc.text).toHaveBeenCalledWith('Assessment Results', 20, 65);
    });

    it('should include individual question responses', () => {
      exportPHQ9ToPDF(mockPHQ9Result, mockQuestions, mockResponses);

      expect(mockDoc.text).toHaveBeenCalledWith('PHQ-9 Individual Responses:', 20, 80);
      
      // Check that question text and scores are included
      expect(mockDoc.splitTextToSize).toHaveBeenCalledWith(
        '1. Feeling down, depressed, irritable, or hopeless? (Score: 2)',
        555
      );
      expect(mockDoc.splitTextToSize).toHaveBeenCalledWith(
        '2. Little interest or pleasure in doing things? (Score: 1)',
        555
      );
    });

    it('should include summary section', () => {
      exportPHQ9ToPDF(mockPHQ9Result, mockQuestions, mockResponses);

      expect(mockDoc.setFont).toHaveBeenCalledWith('helvetica', 'bold');
      expect(mockDoc.text).toHaveBeenCalledWith('Summary', 20, expect.any(Number));
      expect(mockDoc.splitTextToSize).toHaveBeenCalledWith(
        'Test summary for PHQ-9 assessment',
        555
      );
    });

    it('should include key metrics', () => {
      exportPHQ9ToPDF(mockPHQ9Result, mockQuestions, mockResponses);

      expect(mockDoc.text).toHaveBeenCalledWith('Key Metrics:', 20, expect.any(Number));
      expect(mockDoc.text).toHaveBeenCalledWith('• Total PHQ-9 Score: 15/27', 20, expect.any(Number));
      expect(mockDoc.text).toHaveBeenCalledWith('• Severity Category: MODERATE', 20, expect.any(Number));
      expect(mockDoc.text).toHaveBeenCalledWith('• Self-Harm Risk: Low Risk', 20, expect.any(Number));
      expect(mockDoc.text).toHaveBeenCalledWith('• Summary Word Count: 8 words', 20, expect.any(Number));
    });

    it('should include risk warning for self-harm risk', () => {
      const resultWithRisk = {
        ...mockPHQ9Result,
        hasSelfHarmRisk: true,
        item9Score: 2
      };

      exportPHQ9ToPDF(resultWithRisk, mockQuestions, mockResponses);

      expect(mockDoc.setTextColor).toHaveBeenCalledWith(255, 0, 0);
      expect(mockDoc.text).toHaveBeenCalledWith(
        '⚠️ HIGH RISK: Self-harm/suicidality detected',
        20,
        expect.any(Number)
      );
      expect(mockDoc.setTextColor).toHaveBeenCalledWith(0, 0, 0); // Reset color
    });

    it('should save PDF with correct filename', () => {
      const mockDate = new Date('2024-01-01');
      jest.spyOn(global, 'Date').mockImplementation(() => mockDate as any);
      jest.spyOn(mockDate, 'toISOString').mockReturnValue('2024-01-01T00:00:00.000Z');

      exportPHQ9ToPDF(mockPHQ9Result, mockQuestions, mockResponses);

      expect(mockDoc.save).toHaveBeenCalledWith('PHQ9-Summary-2024-01-01.pdf');
    });

    it('should include footer with disclaimer', () => {
      exportPHQ9ToPDF(mockPHQ9Result, mockQuestions, mockResponses);

      expect(mockDoc.setFontSize).toHaveBeenCalledWith(8);
      expect(mockDoc.text).toHaveBeenCalledWith(
        'Generated by PHQ-9 Intake Assistant',
        20,
        822
      );
      expect(mockDoc.text).toHaveBeenCalledWith(
        'This is not a diagnostic tool and should be reviewed by qualified healthcare providers.',
        20,
        832
      );
    });
  });

  describe('exportFormToPDF', () => {
    const mockFormResult = {
      summary: 'Test summary for GAD-7 assessment',
      totalScore: 12,
      severityCategory: 'moderate',
      wordCount: 8
    };

    it('should create a PDF with custom form name', () => {
      exportFormToPDF('GAD-7', mockFormResult, mockQuestions, mockResponses, 21);

      expect(mockDoc.text).toHaveBeenCalledWith('GAD-7 Assessment Summary', 20, 30);
    });

    it('should include form-specific content', () => {
      exportFormToPDF('GAD-7', mockFormResult, mockQuestions, mockResponses, 21);

      expect(mockDoc.text).toHaveBeenCalledWith('GAD-7 Individual Responses:', 20, 80);
      expect(mockDoc.text).toHaveBeenCalledWith('• Total GAD-7 Score: 12/21', 20, expect.any(Number));
    });

    it('should handle forms without summary', () => {
      const resultWithoutSummary = {
        totalScore: 12,
        severityCategory: 'moderate'
      };

      exportFormToPDF('GAD-7', resultWithoutSummary, mockQuestions, mockResponses, 21);

      // Should not call summary-related methods
      expect(mockDoc.text).not.toHaveBeenCalledWith('Summary', 20, expect.any(Number));
    });

    it('should save PDF with formatted filename', () => {
      const mockDate = new Date('2024-01-01');
      jest.spyOn(global, 'Date').mockImplementation(() => mockDate as any);
      jest.spyOn(mockDate, 'toISOString').mockReturnValue('2024-01-01T00:00:00.000Z');

      exportFormToPDF('GAD-7', mockFormResult, mockQuestions, mockResponses, 21);

      expect(mockDoc.save).toHaveBeenCalledWith('GAD-7-Summary-2024-01-01.pdf');
    });

    it('should include risk warning when applicable', () => {
      const resultWithRisk = {
        ...mockFormResult,
        hasSelfHarmRisk: true
      };

      exportFormToPDF('GAD-7', resultWithRisk, mockQuestions, mockResponses, 21);

      expect(mockDoc.setTextColor).toHaveBeenCalledWith(255, 0, 0);
      expect(mockDoc.text).toHaveBeenCalledWith(
        '⚠️ HIGH RISK: Self-harm/suicidality detected',
        20,
        expect.any(Number)
      );
    });
  });
});
