# FormToPDF browser demo

This is a static, browser-based demo of the Service Request and Billing / Job Order forms. It uses the existing blank PDFs and creates filled PDF downloads locally with `pdf-lib`. Form entries are not submitted to an API or saved by the demo.

## Run locally

```bash
cd demo
npm install
npm run dev
```

## Deploy on Vercel

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Set **Root Directory** to `demo`.
4. Use the detected Vite settings (build command `npm run build`, output directory `dist`).
5. Deploy. Vercel will provide a public URL, for example `https://your-project.vercel.app`.
6. Add that URL to your website as a link:

   ```html
   <a href="https://your-project.vercel.app">Try the interactive form demo</a>
   ```

The demo has a **Fill sample** button for each form. Keep the privacy notice visible and encourage visitors to use sample information rather than real personal data.
