# Firefox smoke checklist (manual)

Playwright cannot load MV3 extensions into Firefox, so Firefox is checked by hand on each release.

```bash
npm run build
npx web-ext lint -s dist/firefox        # expect 0 errors
npx web-ext run -s dist/firefox --target firefox-desktop --start-url http://localhost:5173/kyc/
```

Requires Firefox ≥ 141. WebGPU is on by default on Windows (141+) and Apple Silicon macOS (145+); elsewhere the
extension must fall back to WASM.

- [ ] Toolbar button toggles the VeilSight sidebar.
- [ ] Settings: `http://example.com` is rejected, `http://localhost:8080` is accepted.
- [ ] First Run loads models; Settings → "On-device models" / Metrics → Backends shows `webgpu` (Windows) or `wasm`.
- [ ] KYC page, goal "Look at this page": Preview shows black boxes over name, email, phone, Aadhaar input, password,
      and the Aadhaar number inside the ID-card image. The request JSON contains only ⟦…⟧ tokens.
- [ ] Mail page: avatar faces are boxed as FACE_n.
- [ ] Stop button ends a running task within one step.
- [ ] Closing and reopening the browser clears the vault unless "Remember on this device" was ticked.
