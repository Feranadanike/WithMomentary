# Legal content (UK)

These policies are written for **users in the United Kingdom** and align with:

- **Privacy:** UK GDPR and Data Protection Act 2018; ICO guidance
- **Cookies:** PECR (Privacy and Electronic Communications Regulations 2003)
- **Terms:** Laws of England and Wales; Consumer Rights Act 2015

## What to replace before going live

Edit the **constants at the top** of each file so your contact details appear in the policies:

| File | Constants to replace |
|------|----------------------|
| `privacyPolicy.ts` | `PRIVACY_CONTACT_EMAIL`, `PRIVACY_CONTACT_ADDRESS` |
| `cookiesPolicy.ts` | `COOKIES_CONTACT_EMAIL` |
| `termsOfService.ts` | `TERMS_CONTACT_EMAIL`, `TERMS_CONTACT_ADDRESS` |

Example:

```ts
// In privacyPolicy.ts
export const PRIVACY_CONTACT_EMAIL = 'privacy@momentary.app';
export const PRIVACY_CONTACT_ADDRESS = 'London, United Kingdom';
```

If you are trading as a business, use your registered or trading address where relevant. If you are an individual/sole trader, an email and town/country is often enough unless a regulator or lawyer asks for more.

## Optional: legal review

For a live or commercial app, consider having a solicitor review the final text for your situation (e.g. sole trader vs limited company, insurance, age limits).
