# IMPRESSION / შთაბეჭდილება

ბიზნესის მომავალი დღეს იქმნება.

ქართულ და ინგლისურ ენებზე ხელმისაწვდომი ვებსაიტი, პროექტების მიმოხილვებით, ინტერაქტიული 3D სცენით, ლაბორატორიითა და საკონტაქტო ფორმით.

## ლოკალურად გაშვება

საჭიროა Node.js 22.

```bash
npm ci
npm run dev
```

გახსენით `http://localhost:3000/ka` ან `http://localhost:3000/en`. საკონტაქტო გვერდებია `/ka/contact` და `/en/contact`.

## საკონტაქტო ფორმის ჩართვა

1. Resend-ის უფასო გეგმაზე დაადასტურეთ გამომგზავნი დომენი. შექმენით API გასაღები მხოლოდ წერილების გაგზავნის უფლებით.
2. სერვერის ცვლადებში განსაზღვრეთ `RESEND_API_KEY`, `INQUIRY_FROM` და `INQUIRY_TO`. ბოლო ველში ჩაწერეთ ის Gmail მისამართი, რომელზეც განაცხადები უნდა მიიღოთ.
3. Cloudflare Turnstile-ის უფასო მართვის პანელში დაუშვით საიტის ჰოსტი. განსაზღვრეთ `NEXT_PUBLIC_TURNSTILE_SITE_KEY` build-ისთვის და `TURNSTILE_SECRET_KEY` სერვერისთვის.
4. განათავსეთ განახლებული ვერსია და სატესტო განაცხადი გადაამოწმეთ Gmail-ის Inbox-სა და Spam-ში. UI მიღებას აჩვენებს მხოლოდ წერილის ID-ის დაბრუნების შემდეგ. Gmail-ში მიწოდება ცალკე დასადასტურებელია.

ფორმას აქვს ველების სერვერული ვალიდაცია, მოთხოვნის ზომის ზღვარი, ფარული სპამ-ველი, Turnstile და თითო სერვერულ ინსტანციაზე სიხშირის შეზღუდვა. საიტი განაცხადებს მონაცემთა ბაზაში არ ინახავს. გაგზავნისას მონაცემებს Resend ამუშავებს. საიტზე საკონტაქტო ბმულები გამოჩნდება საჯარო `CONTACT_EMAIL`, `CONTACT_PHONE` და `CONTACT_FACEBOOK_URL` ცვლადების გამართვის შემდეგ. ტელეფონი ჩაწერეთ საერთაშორისო ფორმატით. ადგილობრივი კონფიგურაცია შეინახეთ `.env.local`-ში, ჰოსტინგზე კი მიუთითეთ Builds-ისთვის.

[Resend-ის ტარიფები](https://resend.com/pricing) · [გამომგზავნი დომენის დადასტურება](https://resend.com/docs/dashboard/domains/introduction) · [Turnstile-ის კონფიგურაცია](https://developers.cloudflare.com/turnstile/get-started/)

## უფასო ჰოსტინგი და ავტომატური განთავსება

Netlify-ის Free გეგმაზე აირჩიეთ **Import an existing project → GitHub → Impression**, შემდეგ **Production branch → main**. პროექტის კონფიგურაცია `netlify.toml`-შია. `SITE_URL`-ში მიუთითეთ საბოლოო HTTPS მისამართი. Netlify-ის გარემოს პარამეტრებში `SITE_URL` ხელმისაწვდომი გახადეთ აგებისა და Functions-ისთვის. დაამატეთ `CONTACT_DEPLOYMENT=netlify` და სამი Resend-ის ცვლადი Functions-ისთვის. Turnstile-ის საჯარო გასაღები მიუთითეთ Builds-ისთვის, საიდუმლო გასაღები კი Functions-ისთვის. `main`-ზე მომდევნო ცვლილებები ავტომატურად ააწყობს ახალ ვერსიას.

[Netlify-ის უფასო გეგმა](https://www.netlify.com/platform/) · [Next.js-ის მხარდაჭერა](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)

## Vercel-ზე გაგზავნის ჩართვა

არსებული Vercel პროექტის Production გარემოში დაამატეთ `RESEND_API_KEY`, `INQUIRY_FROM` და `INQUIRY_TO`. `INQUIRY_FROM` უნდა ეკუთვნოდეს Resend-ში დადასტურებულ დომენს. თუ მიმღები საჯარო საკონტაქტო მისამართიცაა, `INQUIRY_TO`-ს ნაცვლად გამოდგება `CONTACT_EMAIL`. `CONTACT_EMAIL` შეგიძლიათ მიუთითოთ დამოუკიდებელ ბიზნესმისამართადაც. ის საიტზე გამოჩნდება და ფორმას წერილის ტექსტის მომზადება შეეძლება სერვერული მიწოდების გარეშეც. Turnstile-ის გამოყენებისას ორივე ცვლადი დაამატეთ. ახალი deployment-ის შემდეგ გადაამოწმეთ განაცხადი მიმღების საფოსტო ყუთში.

[Vercel-ის გარემოს ცვლადები](https://vercel.com/docs/environment-variables/managing-environment-variables) · [Resend-ის დომენები](https://resend.com/docs/dashboard/domains/introduction)

## Cloudflare Workers-ზე განთავსება

Workers Builds-ში დააკავშირეთ `main` branch. Worker-ის სახელია `impression`. იგივე სახელი გამოიყენება `wrangler.jsonc`-ში `WORKER_SELF_REFERENCE`-ის სამიზნედ. **Build command** დატოვეთ ცარიელი, **Deploy command**-ში კი ჩაწერეთ `npm run deploy:cloudflare`. ეს ბრძანება Next.js-ს OpenNext-ით ააწყობს და Worker-ს განათავსებს. ადგილობრივი გადახედვისთვის გამოიყენეთ `npm run preview:cloudflare`.

`SITE_URL`-ში მიუთითეთ Worker-ის საჯარო HTTPS მისამართი როგორც აგების, ისე Worker-ის გარემოში. ფორმა რეალურ მდგომარეობას Worker-ზე ამოწმებს. `RESEND_API_KEY`, `INQUIRY_FROM` და `INQUIRY_TO` საკმარისია Worker-ის გარემოში. შემდეგ ხელახლა განათავსეთ საიტი და გადაამოწმეთ სატესტო წერილი Gmail-ში.

[Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) · [OpenNext](https://opennext.js.org/cloudflare/get-started)

## კონფიდენციალურობა და ანალიტიკა

პოლიტიკის ქართული და ინგლისური გვერდები გამოქვეყნებამდე ანგარიშის მმართველმა უნდა დაადასტუროს. განსაკუთრებით გადასამოწმებელია მონაცემებზე პასუხისმგებელი პირი, საფოსტო ყუთში მოქმედი შენახვის წესი და მონაცემებთან დაკავშირებული მოთხოვნების მიღების არხი.

არასავალდებულო ანალიტიკა ნაგულისხმევად გამორთულია. თუ ანგარიშის მმართველი თანხმობას გასცემს, Workers-ში შექმენით Analytics Engine binding სახელით `SITE_ANALYTICS`, აგების გარემოში დააყენეთ `NEXT_PUBLIC_ANALYTICS_ENABLED=true` და ხელახლა ააწყვეთ. სურვილის შემთხვევაში `NEXT_PUBLIC_ANALYTICS_CAMPAIGNS`-ში ჩაწერეთ მძიმით გამოყოფილი საჯარო კამპანიის კოდები. უცნობი კამპანიის სახელი იცვლება `other`-ით. Analytics Engine იღებს მოვლენის სახელს, გვერდის ფიქსირებულ გზას და კამპანიის კატეგორიებს. ანალიტიკური მოთხოვნები იწყება ვიზიტორის თანხმობის შემდეგ.

ფორმის გაგზავნაზე Workers-ის `INQUIRY_LIMITER` binding თითო კლიენტზე ერთ რეგიონში წუთში ხუთ მცდელობას ზღუდავს. განმეორებული მოთხოვნები Resend-ს იმავე idempotency key-ით გადაეცემა. ანგარიშის პარამეტრები და საიდუმლო გასაღებები Git-ში არ ინახება.

## შემოწმება

```bash
npm run lint
npm run typecheck
RESEND_API_KEY=test-placeholder INQUIRY_FROM=from@example.test INQUIRY_TO=to@example.test CONTACT_EMAIL=hello@example.test npm run build
npx playwright install chromium
npm test
```

Playwright პორტზე 3180 ამოწმებს production build-ს. ზემოთ მოყვანილი სატესტო მნიშვნელობები ფორმის გაგზავნის ინტერფეისს რთავს. ტესტები იყენებს ელფოსტის სერვისის სიმულირებულ პასუხებს.

ვიდეოს ხელახლა ასაწყობად გაუშვით საიტი პორტზე 3000 და გამოიყენეთ `node scripts/render-reel.mjs --growth`. მუსიკა სინთეზირებულია პროექტისთვის და მესამე მხარის სემპლებს არ შეიცავს. საჭიროა Playwright-ის Chromium, Python 3 და FFmpeg. ვიდეო და მისი შუალედური ფაილები ინახება `artifacts/`-ში.
