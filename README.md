## Screenshots

Below are screenshots placed in the project's public/ folder. Add or replace images in `public/` and reference them by root path (e.g. `/Desktop.png`).

![Desktop view](public/Desktop.png)
*Desktop layout*

![Tablet view](public/tablet.png)
*Tablet layout*

![Mobile view](public/Mobile.png)
*Mobile layout*

![Responsive states](public/Resposnive.png)
*Responsive behavior overview*

![Original design / Figma](public/orignal.png)
*Original design reference*



# Atologist Signup Form

A responsive signup form built with Next.js + React and SCSS. The UI follows the provided Figma layout and includes client-side validation and API integration for signup.

**API Status:** ❌ The upstream registration API (https://atologistinfotech.com/api/register.php) is currently not working — it returns a 500/502 internal error during our tests. The proxy and client are implemented, but the upstream server must be fixed or provide logs for a full resolution.

## What I implemented
- Page design based on the Figma file: https://www.figma.com/file/SuBLMVyz3I3va90XPXoI9l/Alternate-Signup
- Responsive UI for phones, tablets and desktops (SCSS media queries).
- Client-side validation for all required fields: firstname, lastname, email, encryptpassword (strong password rules), mobile (10 digits), dob (age 13–120).
- Mobile-friendly inputs (date picker for DOB, formatted mobile input).
- API integration via a Next.js App Router server-side proxy route (`/api/register`) to avoid CORS issues during development.
- Proxy forwards data as application/x-www-form-urlencoded (many PHP endpoints expect that format) and logs upstream responses for debugging.
- Loading and success states with friendly UI messages.

## How to run
1. Install:
   npm install
2. Start dev server:
   npm run dev
3. Open:
   http://localhost:3000

## API contract (required by task)
Endpoint:
POST https://atologistinfotech.com/api/register.php

Required parameters (body):
- firstname (string)
- lastname (string)
- email (string)
- encryptpassword (string)
- mobile (string) — digits only
- dob (string) — YYYY-MM-DD

The app sends these same params via the server proxy at `/api/register`.

## Files of interest
- src/app/page.js — Signup UI and client-side validation.
- src/app/api/register/route.js — Server-side proxy that normalizes the payload and forwards it to the external PHP endpoint using form-encoded POST.
- src/app/page.module.scss — Responsive styles and media queries.

## Known issue — 500 Internal Server Error (Upstream / Proxy)
Summary:
- While testing signup, requests to `/api/register` sometimes return HTTP 500 (or 502) from the Next proxy. That indicates the upstream endpoint (https://atologistinfotech.com/api/register.php) responded with an error or the proxy experienced a network/timeout issue.
- I cannot fix an upstream internal 500 from the client or proxy without access to the remote server logs or confirmation from the API owner. This is an upstream/server-side problem, not a client-side bug.

What I already did:
- Implemented a robust server proxy that:
  - Normalizes and trims fields.
  - Sends `application/x-www-form-urlencoded` payload (fallback for PHP endpoints).
  - Uses a fetch timeout and AbortController.
  - Logs the normalized payload and the upstream response (status, content-type, and first ~1k characters of the body) to the Next server console.
- Added client-side handling to display diagnostic messages returned by the proxy.

Why I can't fully solve it here:
- A 500 indicates an error on the remote host (application or configuration error) or an unexpected request format/validation at the server. Only the server operator can inspect the upstream error logs and fix the root cause (PHP exception, DB error, permission issue, missing required param, routing, or CORS misconfiguration).

Actionable debugging steps (what you or the API owner should run)
1. Reproduce in dev and capture Next server logs
   - Start Next dev: npm run dev
   - Submit the form
   - Look in the terminal for these proxy logs:
     - "Proxy /api/register normalized payload: ..." — shows exactly what was sent
     - "Upstream status: NNN"
     - "Upstream content-type: ...", "Upstream body (truncated): ..."

2. Run curl from a machine (to inspect upstream response directly)
   - Test form-encoded POST (recommended for PHP endpoints):
     curl -i -X POST "https://atologistinfotech.com/api/register.php" \
       -H "Content-Type: application/x-www-form-urlencoded" \
       -d "firstname=Test&lastname=User&email=test@example.com&encryptpassword=P@ssw0rd1&mobile=9999999999&dob=1990-01-01"
   - Test JSON POST:
     curl -i -X POST "https://atologistinfotech.com/api/register.php" \
       -H "Content-Type: application/json" \
       -d '{"firstname":"Test","lastname":"User","email":"test@example.com","encryptpassword":"P@ssw0rd1","mobile":"9999999999","dob":"1990-01-01"}'

   Inspect HTTP status and response body — if the upstream returns 500, the response body and server logs are needed.

3. Check server-side (PHP) logs (required)
   - Review webserver / php-fpm / application logs at the upstream host — look for fatal errors, exceptions, or input validation failures.
   - Confirm expected input format (JSON vs form-encoded) and required field names. Some servers expect different param names or additional auth headers.

4. Quick possible causes to check on the upstream:
   - Missing required parameters or unexpectedly formatted values.
   - Database connection error or migration problem.
   - File permission or environment variable missing.
   - Unexpected redirect (302) on preflight or POST that breaks the flow.
   - TLS/certificate issues for server-to-server calls (rare for browser).

Recommended next steps (how I can help)
- If you can share the Next server logs showing the proxy normalized payload and upstream body/status (copy the three log lines produced by the proxy), paste them here and I will interpret and advise the precise fix.
- If you control the PHP server, check error logs and share the relevant error trace.
- If you cannot share logs, ask the API owner to run the curl commands above and provide the raw response body and status code.

Temporary workarounds
- If upstream is unavailable, use a mocked endpoint during development (local mock server or json-server) with the same contract to continue front-end work.
- If the upstream requires authentication/cookies, configure the proxy to forward credentials or set up a proper server-to-server integration.

Contact & support
- I can continue to help analyze logs and propose fixes once you provide the proxy logs or upstream error messages.

---

Note: This repository implements the requested Next.js + SCSS solution and server proxy for API calls. The 500 error is an upstream/internal server failure that requires upstream logs or owner action to resolve. I cannot resolve the internal server 500 without access to those logs or fixes on the remote server.
- **Surface**: `#f8fafc`

### Typography
- **Font Family**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700
- **Sizes**: 12px to 32px (responsive)

### Spacing
- **Base Unit**: 4px
- **Gaps**: 8px, 16px, 20px, 24px, 32px, 40px, 48px
- **Padding**: 12px to 48px (responsive)
- **Margins**: 4px to 32px (responsive)

### Border Radius
- **Small**: 8px
- **Medium**: 12px
- **Large**: 20px, 24px

## 🔧 API Integration

### Endpoint
```
POST https://atologistinfotech.com/api/register.php
```

### Request Parameters
```json
{
  "firstname": "string",
  "lastname": "string", 
  "email": "string",
  "encryptpassword": "string",
  "mobile": "string",
  "dob": "string (YYYY-MM-DD)"
}
```

### Response Format
```json
{
  "success": boolean,
  "message": "string"
}
```

### Error Handling
- Network errors
- API timeout (10 seconds)
- Server errors
- Validation errors
- User-friendly error messages

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 480px
- **Tablet**: 480px - 768px
- **Desktop**: > 768px

### Mobile Optimizations
- Touch-friendly input sizes
- Proper viewport settings
- iOS zoom prevention
- Optimized spacing for small screens

## ♿ Accessibility Features

- **Keyboard Navigation**: Full keyboard support
- **Screen Reader**: Proper ARIA labels and descriptions
- **Focus Management**: Visible focus indicators
- **Color Contrast**: WCAG AA compliant
- **Reduced Motion**: Respects user preferences
- **High Contrast**: Support for high contrast mode

## 🧪 Testing

### Manual Testing Checklist
- [ ] Form validation on all fields
- [ ] Mobile responsiveness
- [ ] API integration
- [ ] Error handling
- [ ] Success flow
- [ ] Accessibility features
- [ ] Browser compatibility

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📦 Dependencies

### Production Dependencies
- `next`: 15.4.6 - React framework
- `react`: 19.1.0 - UI library
- `react-dom`: 19.1.0 - React DOM
- `axios`: 1.11.0 - HTTP client
- `sass`: 1.90.0 - CSS preprocessor

### Development Dependencies
- `eslint`: 9 - Code linting
- `eslint-config-next`: 15.4.6 - Next.js ESLint config

## 🚀 Performance Optimizations

- **Code Splitting**: Automatic with Next.js
- **Image Optimization**: Next.js Image component
- **CSS Optimization**: SCSS compilation
- **Bundle Analysis**: Built-in Next.js analytics
- **Lazy Loading**: Automatic component lazy loading

## 🔒 Security Features

- **Input Sanitization**: All inputs are cleaned before API submission
- **XSS Prevention**: React's built-in XSS protection
- **HTTPS**: Secure API communication
- **Data Validation**: Client and server-side validation
- **Error Handling**: Secure error messages

## 📄 License

This project is proprietary software developed for Atologist Infotech.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For support and questions, please contact:
- **Email**: support@atologistinfotech.com
- **Website**: https://atologistinfotech.com

---

**Built with by SMIY SURATI - FOR Atologist Infotech**

