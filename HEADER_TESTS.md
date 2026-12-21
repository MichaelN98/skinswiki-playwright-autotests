# Header Tests Documentation

## Overview
This document describes the comprehensive header test suite for the SkinsWiki application. The tests cover all header functionality requirements including positioning, responsiveness, and user interactions.

## Test Coverage

### 1. Header Fixed Positioning (1.1, 1.7)
- ✅ Header is fixed at the top of the page on all screens
- ✅ All elements remain visible and usable on scroll
- ✅ Header maintains position during page interactions

### 2. Logo Functionality (1.2, 1.3)
- ✅ Logo is displayed in the top-left corner
- ✅ Clicking the logo redirects to the Homepage
- ✅ Logo is visible and clickable across all screen sizes

### 3. Search Field (1.4)
- ✅ Search field is present in the center of the header
- ✅ Search field is functional and accepts input
- ✅ Search field maintains proper positioning

### 4. Language Switcher (1.5)
- ✅ Language switcher is available in the header
- ✅ Language switcher is functional and interactive
- ✅ Multiple language options are available

### 5. Header Layout & Design (1.6)
- ✅ Header layout is aligned with design requirements
- ✅ Elements maintain proper spacing and alignment
- ✅ Header structure is consistent

### 6. Responsive Design (1.8)
- ✅ Header adapts to desktop screens (1920x1080)
- ✅ Header adapts to tablet screens (768x1024)
- ✅ Header adapts to mobile screens (375x667)
- ✅ All elements remain functional across screen sizes

## Running the Tests

### Prerequisites
- Node.js installed
- Dependencies installed: `npm install`

### Available Commands

```bash
# Run header tests on stage environment
npm run test:header

# Run header tests with UI (interactive mode)
npm run test:header-ui

# Run header tests in headed mode (visible browser)
npm run test:header-headed

# Run all tests
npm run test:stage

# Run tests on production
npm run test:prod
```

### Test Files
- `pages/header.page.js` - Page Object Model for header interactions
- `tests/header.test.js` - Comprehensive header test suite
- `configs/header.config.js` - Header-specific test configuration

## Test Structure

### Page Object Model
The `HeaderPage` class provides methods for:
- Header positioning and visibility checks
- Logo interactions
- Search field operations
- Language switcher functionality
- Responsive design testing
- Layout verification

### Test Organization
Tests are organized into logical groups:
1. **Header Fixed Positioning** - Tests for fixed positioning and scroll behavior
2. **Logo Functionality** - Tests for logo display and navigation
3. **Search Field** - Tests for search functionality and positioning
4. **Language Switcher** - Tests for language selection
5. **Header Layout and Design** - Tests for layout alignment
6. **Responsive Design** - Tests for different screen sizes
7. **Accessibility and Usability** - Tests for keyboard navigation and interactions

## Configuration

### Environment Support
- **Stage**: `https://skinswiki-frontend.stage.jamson-sc.dev/en`
- **Production**: `https://wiki.skin.club/en`

### Browser Support
- Chromium (primary)
- Firefox and WebKit (commented out, can be enabled)

### Viewport Testing
Tests run across multiple screen sizes:
- Desktop: 1920x1080
- Laptop: 1024x768
- Tablet: 768x1024
- Mobile: 375x667

## Troubleshooting

### Common Issues
1. **Selector Issues**: If tests fail due to selector changes, update the selectors in `HeaderPage` class
2. **Timing Issues**: Tests include proper waits and retries
3. **Environment Issues**: Ensure correct environment variables are set

### Debug Mode
```bash
# Run tests in debug mode
npm run test:debug

# Run specific test in debug mode
npx playwright test header.test.js --debug
```

## Maintenance

### Adding New Tests
1. Add new test methods to `HeaderPage` class
2. Create corresponding test cases in `header.test.js`
3. Update this documentation

### Updating Selectors
If the application UI changes, update selectors in the `HeaderPage` class:
- Logo selectors
- Search field selectors
- Language switcher selectors
- Header container selectors

## Best Practices

1. **Page Object Model**: Use the `HeaderPage` class for all header interactions
2. **Wait Strategies**: Tests include proper waits for elements to be visible
3. **Responsive Testing**: Tests cover multiple screen sizes
4. **Error Handling**: Tests include proper error handling and retries
5. **Accessibility**: Tests verify keyboard navigation and focus management
