# Testing Guide

This document provides an overview of the testing setup and strategy for the AI Summarizer application.

## Test Framework

The application uses **Jest** as the testing framework with **React Testing Library** for component testing and **jsdom** as the test environment.

### Dependencies

- `jest` - Testing framework
- `@testing-library/react` - React component testing utilities
- `@testing-library/jest-dom` - Custom Jest matchers for DOM testing
- `@testing-library/user-event` - User interaction simulation
- `jest-environment-jsdom` - Browser-like environment for tests

## Test Structure

### 1. Unit Tests

#### PDF Export Tests (`src/utils/__tests__/pdfExport.test.ts`)

Tests for the PDF export utility functions:

- ✅ `exportPHQ9ToPDF` function
- ✅ `exportFormToPDF` function
- ✅ PDF content generation
- ✅ Self-harm risk warnings
- ✅ File naming and saving

#### Supabase Client Tests (`src/lib/__tests__/supabaseClient.test.ts`)

Tests for the Supabase client configuration:

- ✅ Client creation and configuration
- ✅ Environment variable validation
- ✅ Client caching behavior

### 2. Integration Tests

#### API Route Tests (`src/app/api/__tests__/summarize.test.ts`)

Tests for the `/api/summarize` endpoint:

- ✅ Successful summary generation
- ✅ Input validation
- ✅ Error handling
- ✅ Self-harm risk detection
- ✅ OpenAI API integration

### 3. Component Tests

#### Main Page Tests (`src/app/__tests__/page.test.tsx`)

Tests for the main PHQ-9 form component:

- ✅ Form rendering
- ✅ User interactions
- ✅ Score calculations
- ✅ Severity category updates
- ✅ Self-harm risk warnings
- ✅ API integration
- ✅ PDF export functionality

### 4. End-to-End Tests

#### Integration Tests (`src/__tests__/integration.test.tsx`)

Complete workflow tests:

- ✅ Full PHQ-9 assessment flow
- ✅ Moderate depression scenario
- ✅ Severe depression with self-harm risk
- ✅ Error handling
- ✅ PDF export workflow

### 5. Basic Functionality Tests

#### Smoke Tests (`src/__tests__/basic.test.ts`)

Core functionality verification:

- ✅ PDF export functions work without errors
- ✅ Severity mapping logic
- ✅ Self-harm risk handling

## Running Tests

### All Tests

```bash
npm test
```

### Watch Mode

```bash
npm run test:watch
```

### Coverage Report

```bash
npm run test:coverage
```

### Specific Test Files

```bash
# Run only PDF export tests
npm test -- --testPathPattern="pdfExport.test"

# Run only basic tests
npm test -- --testPathPattern="basic.test"

# Run multiple test patterns
npm test -- --testPathPattern="basic.test|pdfExport.test"
```

## Test Configuration

### Jest Configuration (`jest.config.js`)

- Uses Next.js Jest configuration
- JSDOM environment for React testing
- Module name mapping for `@/` imports
- Coverage collection setup

### Test Setup (`jest.setup.js`)

- Testing Library DOM matchers
- jsPDF mocking
- Next.js navigation mocking
- Environment variable setup
- Global Request/Response mocking

## Mocking Strategy

### External Dependencies

- **jsPDF**: Mocked to prevent actual PDF generation during tests
- **OpenAI API**: Mocked to simulate API responses
- **Supabase**: Mocked to avoid database connections
- **Next.js Router**: Mocked for navigation testing

### Environment Variables

- Test environment variables are set in `jest.setup.js`
- No real API keys or database connections are used

## Test Coverage

Current test coverage includes:

- ✅ PDF export utilities (100%)
- ✅ API route handlers
- ✅ Supabase client configuration
- ✅ Core business logic
- ✅ Form validation
- ✅ Error handling

## Best Practices

### Test Organization

- Tests are co-located with the code they test
- Each test file focuses on a single module or component
- Clear test descriptions and grouping

### Test Data

- Mock data is realistic and representative
- Test data is isolated and doesn't affect other tests
- Edge cases are covered (empty responses, errors, etc.)

### Assertions

- Tests verify both positive and negative scenarios
- Error conditions are properly tested
- User interactions are simulated realistically

## Future Improvements

### Areas for Enhancement

1. **Visual Regression Testing**: Add screenshot testing for UI components
2. **Performance Testing**: Add tests for large form submissions
3. **Accessibility Testing**: Add tests for WCAG compliance
4. **E2E Testing**: Add Playwright or Cypress for full browser testing
5. **API Integration Tests**: Add tests with real Supabase (test environment)

### Additional Test Types

1. **Load Testing**: Test application under high load
2. **Security Testing**: Test input validation and XSS prevention
3. **Cross-browser Testing**: Ensure compatibility across browsers
4. **Mobile Testing**: Test responsive design and mobile interactions

## Troubleshooting

### Common Issues

1. **Module Resolution**: Ensure Jest config has correct module name mapping
2. **Environment Variables**: Check that test env vars are set correctly
3. **Mocking**: Verify mocks are properly configured and reset between tests
4. **Async Testing**: Use proper async/await patterns and waitFor utilities

### Debug Mode

```bash
# Run tests with verbose output
npm test -- --verbose

# Run tests with debug information
npm test -- --detectOpenHandles --forceExit
```

## Contributing

When adding new features:

1. Write tests first (TDD approach)
2. Ensure all tests pass
3. Maintain or improve test coverage
4. Update this documentation if needed

When fixing bugs:

1. Write a failing test that reproduces the bug
2. Fix the code to make the test pass
3. Ensure no other tests are broken
