# Deploy to Vercel + connect WhatsApp (about 20 minutes)

## 1. Deploy to Vercel (free tier)
1. Push the repo to GitHub.
2. vercel.com → **Add New → Project** → import the repo (framework: Next.js, root: this folder).
3. **Environment Variables**: paste everything from `.env.local`, plus
   `NEXT_PUBLIC_SITE_URL=https://<your-app>.vercel.app` (used for tracker links in WhatsApp).
4. Deploy. In Supabase → **Authentication → URL Configuration**, set Site URL to the Vercel URL.

## 2. Meta WhatsApp Cloud API (test number)
1. developers.facebook.com → **My Apps → Create app** → use case **"Connect with customers through WhatsApp"** (Business type) → create/choose a business portfolio.
2. **WhatsApp → API Setup**:
   - Copy the **temporary access token** → `WHATSAPP_TOKEN`
   - Copy the **Phone number ID** (of the test number) → `WHATSAPP_PHONE_NUMBER_ID`
   - Under **To**, add and verify your own phone (the test number can only message up to 5 verified numbers).
3. Make up any secret string → `WHATSAPP_VERIFY_TOKEN`. Add all three in Vercel → **Redeploy**.
4. **WhatsApp → Configuration → Webhook → Edit**:
   - Callback URL: `https://<your-app>.vercel.app/api/whatsapp`
   - Verify token: the same string → **Verify and save**
   - Under **Webhook fields**, subscribe to **messages**.
5. From your phone, send `menu` to the test number. Try `deals`, `status`, or "2 Dave's Double at Half Way Tree".

## Notes
- The temporary token expires after 24 h. For the recording, make a permanent one: Business Settings → **System users** → add admin → **Generate token** (permissions `whatsapp_business_messaging`, `whatsapp_business_management`) → update `WHATSAPP_TOKEN` in Vercel.
- Optional: set `WHATSAPP_APP_SECRET` (App settings → Basic → App secret) to reject forged webhook calls.
- "Order ready" messages go out when crew tap an order to **Ready** in `/crew` (only within WhatsApp's 24 h reply window, which covers a normal pickup).
- Sample customers from `demo.sql` use fake `1876555…` numbers and are never messaged.
