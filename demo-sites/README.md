# Demo sites

Static pages for the judges' demo and for e2e/eval. All personal data is fake.

```bash
node scripts/fetch-models.mjs          # also fetches the face photo test asset
node scripts/prepare-demo.mjs          # copies it to demo-sites/assets/people.jpg (not committed)
python -m http.server 5173 -d demo-sites
```

| Page | Task to try |
|---|---|
| `/kyc/` | "Fill this KYC form with my details and submit" (ID card is an image → OCR) |
| `/mail/` | "Open the invoice email and reply that payment is done" (avatars are faces) |
| `/profile/` | Redaction showcase: cover photo, phone, UPI, DOB |
| `/store/` | "Find the cheapest 1TB SSD and add it to the cart" (checkout stops at a confirmation) |

Every PII node has `data-pii="<PiiType>"`. That attribute is **ground truth for tests only**; the extension
must never read it (`grep -r data-pii extension/src` must stay empty).
