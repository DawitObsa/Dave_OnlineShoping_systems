# BALINA payment architecture

Orders start with `paymentStatus: pending`, and a browser return page cannot mark them paid.

The Chapa adapter uses the documented server-side initialize, verify, and signed webhook flow. Configure `CHAPA_SECRET_KEY`, `CHAPA_WEBHOOK_SECRET`, and `NEXT_PUBLIC_APP_URL` only in an ignored local environment file or deployment secret store. Merchant onboarding and live credentials must be completed in Chapa before production use.

Telebirr remains an unconfigured adapter boundary until the merchant account, official integration contract, credentials, and callback verification method are available. Bank-transfer verification and cash-on-delivery remain pending workflows until an administrator confirms them.
