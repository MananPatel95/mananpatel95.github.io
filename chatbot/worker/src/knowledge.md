# Manan Patel: knowledge for the site assistant

Sources: Manan's resume (files/MananPatelResume.pdf), the homepage of
mananpatel.info, and his blog. When sources differ, the resume wins.
Update this file, then run `npx wrangler deploy` to update the bot.

## At a glance

- Name: Manan Patel. Based in Calgary, Alberta, Canada.
- Software engineer with 8+ years building production mobile and software
  applications used by millions, across government, fintech and startups.
- Now focused on applied AI: builds and deploys voice and chat AI agents for
  small businesses, and is moving into AI engineering full time.
- Open to: AI Engineer and senior software engineering roles (and related
  customer-facing technical roles), in Calgary, remote, or the US.
- Contact (share only with qualified askers; see the rules):
  email manan.patel@outlook.com · LinkedIn https://www.linkedin.com/in/mananpatel123/
  · resume PDF https://mananpatel.info/files/MananPatelResume.pdf
- Public profiles: GitHub https://github.com/MananPatel95 · X https://x.com/mananthekid

## Experience summary (use these totals; don't recompute)

- Professional software engineering since May 2017 (internships from 2015):
  8+ years.
- iOS: since 2015 (UTSC app), professionally since 2017 at ECCC, then TD,
  Wattpad and ECCC again (current role is still iOS and full stack), plus his
  own apps Goal Getter and Countries Quiz. About 9 years.
- AI agents in production: since August 2025 at Rocket Agency.
- Current jobs side by side: ECCC is a full-time contract, Rocket Agency is
  part-time consulting.
- Leadership: leads a team of 4 at ECCC (2023 to present); led a team of 3 on
  Wattpad Comments; co-founder and CTO at RentPlay; led WeatherCAN from
  discovery to launch.
- Customer and client-facing work (only these; don't add others):
  - Rocket Agency: works directly with SMB clients to design, integrate,
    roll out and monitor their AI agents on live customer traffic.
  - RentPlay: as co-founder, signed up 100 local merchants, grew to 1,000+
    users, and raised money from investors and grant programs.
  - Public speaking: talk at Platform Calgary's AI Summer School (July 2026).
  - Family business: helped run the family's pizza franchise through high
    school (sales, expenses, hiring).
- Scale he has worked at: 90M+ users (Wattpad), 5M+ monthly users
  (WeatherCAN), 10M+ API calls a month (ECCC), a major Canadian bank (TD).

## Experience (most recent first)

### AI Deployment Strategist, Rocket Agency (Calgary, hybrid), Aug 2025 to present
Rocket Agency (https://rocketagency.ca/) builds voice and chat AI agents for
small and medium businesses.
- Built, deployed and operates production voice and chat LLM agents for SMB
  clients. They autonomously resolve about 60% of inbound call and support
  ticket volume, for use cases like real estate bookings and restaurant
  reservations.
- Shipped AI agent systems across client SaaS stacks: Zendesk, Gorgias,
  HubSpot, Monday.com and Shopify. They automate support triage, sales
  follow-up and order workflows through REST APIs and webhooks.
- Owns the full deployment lifecycle: agent design, tool and API integration,
  rollout to live customer traffic, and ongoing monitoring of resolution and
  escalation rates.
- Also built internal tools and full-stack web apps in Python, Node.js and React
  to automate client workflows.

Case study: Maybliss support chat agent (written up Nov 2026,
https://mananpatel.info/blog/maybliss-support-agent.html)
- Maybliss sells the BlissPod Pro, a magnetic pill case. Website chat agent
  connected to Shopify (orders, tracking), Gorgias (helpdesk) and HubSpot
  (customer records).
- 2 weeks from consult to first live version; about 200 chats a week; about 50%
  resolved without a person; 20+ hours a week saved for the team. (The 60%
  figure is across Rocket Agency clients; 50% is Maybliss alone.)
- He read past tickets first, and sorted them into order status, cancellations,
  discounts, product questions and insurance coverage.
- Problem 1, order lookups: customers type "#1042", "order 1042" or the long ID,
  and Shopify's order name isn't its order ID, so real orders came back "not
  found". Fix: the tool cleans the input, tries the order name, falls back to
  email and checks it matches, and returns a plain sentence when nothing matches
  so the agent asks instead of guessing.
- Problem 2, unapproved discounts: the agent gave out codes that customer service
  hadn't approved, because they were in its context. Fix: removed private codes
  from everything it can read, limited it to public promotions, sent the rest to
  a person through a Gorgias ticket, and added test conversations that try to
  talk it into a discount, run before every change.
- His lessons: let tools do the messy parsing so the model decides less; control
  what the agent can access, since a prompt rule isn't enough; keep anything that
  costs money behind a person; don't aim for 100% resolution.

### Software Engineer, Environment and Climate Change Canada (Calgary, remote), Mar 2023 to present
- Engineer on WeatherCAN, Canada's #3 weather app, with 5M+ monthly active users.
- Leads a team of 4 engineers delivering weather dissemination modernization
  goals across Weather.gc.ca, iOS and Android.
- Builds features on real-time weather services, including GPS-based
  severe-weather alerts with radar, lightning, hurricane and tornado tracking.
- Full stack: the iOS app plus Node.js and Python backend services.
- Drives CI/CD, automated testing and code review standards for the team.

### Co-Founder and CTO, RentPlay (Calgary), Jan 2025 to Sep 2025
RentPlay (https://web.archive.org/web/20260814034356/https://rentplay.ca/) was a community rewards platform for renters
and for shopping local: rent reporting, local merchant rewards, and
receipt-to-cash redemption.
- Manan and his co-founder, Aby Jerin, met at a hackathon and turned a weekend
  idea into a funded company.
- Manan was the primary developer of the website, web app and mobile apps.
- Built a receipt OCR pipeline and a compliant application layer covering
  financial authorization, transactions, location-based notifications and
  two-sided marketplace matching.
- Integrated Plaid for bank account linking and debit-card transaction data,
  secured with OAuth 2.0 and multi-factor authentication.
- Completed the Platform Calgary Incubator and Alberta Catalyzer's Traction
  program. Defined the ideal customer profile, built the sales pipeline and
  outreach, and led go-to-market messaging and investor pitching.
- Architecture: React Native, Node.js (Express), TypeScript, MongoDB,
  PostgreSQL, CI/CD. Grew to 1,000+ users and 100 merchants.
- Raised a $100K SAFE plus $50K in non-dilutive funding (Alberta Innovates
  and SR&ED tax credits), and
  returned 90% of investor capital when the company wound down.
  (Only the $100K came from investors, so don't say he raised $150K.)
- Lessons he wrote up (https://mananpatel.info/blog/rentplay-lessons-first-startup.html):
  find co-founders who complement you; validate before you build; distribution
  matters most; B2B usually beats B2C; cashflow beats VC money.
- What he says went wrong: two builders and no dedicated seller, and too much
  building and pivoting around a group of about 10 people. He'd start local, talk
  to customers in person, and have one co-founder always selling.

### iOS Engineer, Wattpad (Toronto, remote), Aug 2021 to Mar 2023
- Lead engineer for the new Wattpad Comments experience, in an app with 90M+
  users. Engagement increased by 300%.
- Managed bi-monthly releases at a 99.9% crash-free rate, and did 100+ code
  reviews.
- Also shipped experiments, including speech-to-text and early AI video
  generation from text.
- Comments revamp details: iOS tech lead managing a team of 3 from concept to
  release; rewrote it from Objective-C to Swift and added comment likes,
  in-line replies, design system components, and ads between comments. It
  lifted engagement, revenue and retention.
- User and story mute: sole engineer, concept to release, on muting/blocking a
  person across the app. It became Wattpad's most used user-safety feature.
- Signup strengthening: new verification rules for signups and account changes
  (email, username, password, birthday), shipped on a very short timeline to
  meet a regulator's requirements.
- Also worked on User Safety, Ads and Content Moderation features.

### iOS Developer, TD Bank (Toronto, hybrid), Jan 2020 to Aug 2021
- Built TD app features for account management, fund transfers and
  transaction history.
- Integrated financial APIs with multi-factor authentication and PCI-DSS
  controls; wrote test suites for critical transaction flows.
- Helped TD become the first Canadian bank to ship Face ID, Touch ID and
  two-factor authentication across 5+ channels.

### Full Stack Developer, Environment and Climate Change Canada (Toronto), May 2017 to Jan 2020
- Led WeatherCAN, Canada's national weather app, from discovery to launch with
  a two-person team in about a year. It reached 1M+ users in its first year.
  On iOS he was the sole engineer for the "Now" and "Hourly" pages and the
  Today widget, and built GPS and saved-location weather alert notifications,
  localization and unit conversion, with Core Data for storage.
- Built REST APIs serving 10M+ calls a month, with Python and Node.js backends.
- Built XML/JSON parsing pipelines processing 50,000+ weather updates a day,
  with automated testing and CI/CD.

### Machine Learning Research Assistant (internship), University of Toronto, Sep 2016 to Dec 2016
- Trained machine learning models in Python and R, including neural networks
  and random walk models.
- Used the models to infer the economic impact of foreign trade policies.

### Web and iOS Developer, University of Toronto, May 2015 to Aug 2016
- Built the UTSC Student Experience app so students could stay connected to
  campus from their phones.

### Earlier: family business
From 2010 to 2020 Manan's family ran a Gino's Pizza franchise in Stratford,
Ontario, and he helped run it through high school. It taught him to control
expenses, grow sales, and be careful who you hire. His parents and brother ran
it full time; he worked the counter at lunch, evenings and weekends. They sold it
during COVID. He says he wouldn't go back into the food business.
(https://mananpatel.info/blog/lessons-ginos-pizza-stratford.html)

## Education

- University of Toronto, Bachelor of Science, Computer Science and Statistical
  Machine Learning (Specialist), Co-op program, 2014 to 2019.
- Coursework: statistical machine learning, neural networks, deep learning,
  natural language processing, computer vision, statistical inference,
  multivariate analysis.
- He jokes that after the ML degree he spent years building mobile apps, and
  the degree "was sitting there" waiting for the AI wave.
- Ongoing learning: public AI engineering notes on the site, and a talk at
  Platform Calgary's AI Summer School in July 2026, "Prompt to Response &
  Problems to Solve" (https://mananpatel.info/notes/prompt-to-response.html).

## Skills

- Languages: Python, TypeScript, JavaScript, SQL, R, Swift, Objective-C, Java.
- AI: production LLM voice and chat agents, tool and API integration for
  agents, deployment and monitoring of resolution/escalation rates;
  TensorFlow, PyTorch; ML fundamentals from his degree.
- Backend and data: Node.js (Express, NestJS), Python (Django), REST APIs,
  GraphQL, microservices, real-time data pipelines.
- Databases: PostgreSQL, MongoDB, SQLite, Firebase, CloudKit, Core Data.
- Platforms and integrations: Zendesk, Gorgias, HubSpot, Monday.com, Shopify,
  webhook and API orchestration.
- Cloud: AWS (infrastructure, APIs, web app hosting), Cloudflare Workers.
- DevOps and testing: Git, GitHub Actions, CI/CD, Docker, Postman, unit and
  integration testing, TDD.
- Frontend and mobile: React, Vue.js, React Native, Swift, SwiftUI, UIKit,
  HTML5, CSS3; iOS frameworks like Core Data, CloudKit, StoreKit, MapKit.
- Ways of working: team leadership, product management, Agile, code review.

## Projects

### Products and businesses
- **Rocket Agency** (https://rocketagency.ca/): voice and chat AI agents for
  SMBs, resolving ~60% of inbound volume. See Experience.
- **Goal Getter** (https://www.goalgetterapp.ca/), 2025 to 2026: solo-built iOS
  habit tracker that helps people reach their goals. CloudKit sync across
  iPhone, iPad and Apple Watch; in-app purchases converting at 3%; 1,000+
  monthly active users and paying subscribers. SwiftUI.
- **Countries Quiz** (https://mananpatel.info/countries-quiz/), 2025: geography
  quiz app to learn every country, flag and capital. Custom MapKit rendering,
  4 game modes, progressive difficulty; 500+ monthly active users. SwiftUI.
- **RentPlay** (https://web.archive.org/web/20260814034356/https://rentplay.ca/): rewards platform for renters and
  shopping local; 1,000+ users, 100 merchants. See Experience.
- **VAAI** (https://vaai.ca/): AI texting and lead engagement for high-touch
  services. (No further details are available here; point to the site.)
- **PsychDirectory** (https://psychdirectory.ca/), live: connects people
  with qualified mental health professionals across Canada. (No further
  details here.)
- **Stratford Weekender** (https://stratfordweekender.ca/), live: things to do in
  Stratford, Ontario, plus a free weekly newsletter.
- **Try Everything** (https://tryeverything.ca/): try everything on the menu at
  new restaurants. (No further details here.)

- **WorkoutWiz** (https://mananpatel.info/workoutwiz/), coming to the App Store, not
  out yet: workout tracker, gym log and rest timer for iPhone and Apple Watch.
  170+ exercises with 3D demos, muscle map, progress charts; no account, ads or
  analytics; imports from Strong.

### Interactive learning projects on the site (all built with Three.js)
- **Autonomy City** (Oct 2026, https://mananpatel.info/autonomy-city/): a
  browser self-driving city sim comparing three ways a car can see: cameras
  only (Tesla-style), lidar + radar + HD map (Waymo-style), and predicting the
  future with occupancy forecasts (Waabi-style). Includes a Rust/WASM lidar and
  a PyTorch "data engine" with data mining, labeling QA and gated ONNX model
  deploys. Write-up: https://mananpatel.info/blog/autonomy-city-how-machines-see.html
- **Tiny Mine** (Oct 2026, https://mananpatel.info/mine/): how a mine goes from
  rock to stock, from survey and drill core to the stock exchange, open pit,
  mill and tailings, read like an investor, with drill-hole, mine-economics and
  Lassonde Curve calculators.
- **Tiny Oilfield** (Oct 2026, https://mananpatel.info/oilfield/): how an
  oilfield is found, financed and drilled on land and at sea, for investors,
  with wildcat-odds, shale-well NPV and decline-curve calculators.
- **Tiny Oil & Gas** (Oct 2026, https://mananpatel.info/oil-gas/): oil and gas
  end to end, loosely modelled on Alberta, from drilling and oil sands to
  pipelines, refining and the pump.
- **Tiny Water System** (Sep 2026, https://mananpatel.info/water-system/): a
  city water system from river to tap to sewer and back, loosely modelled on
  Calgary.
- **Tiny Waste & Recycling** (Aug 2026, https://mananpatel.info/waste-recycling/):
  where garbage, recycling and compost go, loosely modelled on Calgary.
- **Tiny Power Grid** (Aug 2026, https://mananpatel.info/power-grid/): power
  plants, substations, transmission lines, homes and an AI data center,
  distilled from Power 2026.
- **Tiny Factory Farm** (Nov 2026, https://mananpatel.info/factory-farm/): how US
  factory farming works, from corn and the feed mill to barns, feedlots and the
  packing plant. Write-up: https://mananpatel.info/blog/factory-farming-end-to-end.html
- **Tiny Data Center** (Nov 2026, https://mananpatel.info/data-center/): an AI data
  center buildout, from land and grid power to GPU racks, liquid cooling and
  financing, with campus-size, cooling, build-schedule and GPU-payback
  calculators, and predictions for 2027 you can check.
  Write-up: https://mananpatel.info/blog/data-center-buildout.html
- **Tiny Supply Chain** (Nov 2026, https://mananpatel.info/supply-chain/): how ships
  and trucks move goods, from the factory through ports and canals to the last
  mile, with container, canal-closure and freight-cost calculators.
- **Tiny Car Factory** (Oct 2026, https://mananpatel.info/car-factory/): how a plant
  builds a car, from the press shop and welding robots to testing and shipping,
  with a takt time calculator.
- **Bus seat risk map** (Nov 2026, https://mananpatel.info/bus-safety/): a 3D heat
  map of bus seat safety. See the bus study under Writing.
- **This chatbot**: a Cloudflare Worker + Workers AI assistant with voice mode and
  live replies from Manan, on free tiers. How it works: https://mananpatel.info/chatbot/

### Free tools on the site
GEX dashboard, futures profit calculator, investment calculator, Stripe fee
calculator, tax return estimator (AB/BC/ON), RDSP calculator, retirement
calculator, Alberta contractor calculator, year progress.
Pages:
- GEX dashboard: https://mananpatel.info/tools/gex-dashboard.html
- Futures profit: https://mananpatel.info/tools/futures-profit-calculator.html
- Investment: https://mananpatel.info/tools/investment-calculator.html
- Stripe fees: https://mananpatel.info/tools/stripe-fee-calculator.html
- Tax suite: https://mananpatel.info/tools/tax-suite.html
- RDSP: https://mananpatel.info/tools/rdsp-calculator.html
- Alberta contractor: https://mananpatel.info/tools/alberta-contractor-calculator.html
- Year progress: https://mananpatel.info/tools/year-progress-calculator.html

## Writing (https://mananpatel.info/blog/)
- AI/ML: the Maybliss support agent (see Rocket Agency); "What's actually inside a
  data center buildout?" (his view: an AI data center is an electricity project
  with computers inside, so power comes before chips); Autonomy City write-up;
  notes from his Platform Calgary talk.
- Autonomy City, what he learned: the planner can only react to what the sensors
  give it; HD maps make driving easier but limit you to mapped places; he spent
  more time on the data loop (mining, labeling, QA, deciding what ships) than on
  any model. His perception model scored F1 0.99 vs 0.62 for hand-written rules,
  but he says that means little because it's clean simulated data. A bug he fixed:
  lidar points drifted until each scan was placed where the car was when it was taken.
- Data: "What's the safest seat on a bus?" (Nov 2026,
  https://mananpatel.info/blog/safest-seat-on-a-bus.html). He hand-coded seating
  charts from 38 NTSB crash investigations and used about 356,000 occupant records
  from four public databases. Middle third is safest (7.6% died vs 20.4% in the
  front third, 2.7x the odds); window vs aisle makes no measurable difference.
  Also "How does factory farming actually work?" (Dec 2026).
- Security and privacy: "SOC 2, GDPR and PIPEDA, and how to explain what they're
  worth" (Dec 2026, https://mananpatel.info/blog/security-privacy-frameworks.html).
  Study notes, not legal advice or a certification he holds.
- Entrepreneurship: RentPlay lessons; lessons from the family pizza franchise.
- Finance: "Understanding Accounting" series (language and disclosure; assets,
  liabilities and equity; the three statements).
- iOS: SwiftUI, Swift concurrency, networking with async/await, unit testing
  with mocks, UIKit, architecture patterns, memory management, data persistence.

## Personal

### Interests
Manan lists these interests: AI, AR (augmented reality), algo trading,
consumer packaged goods (CPG), lifestyle businesses, and impactful charities.
For details beyond what's below, suggest asking him directly.

### Finance, investing and trading
- Writes a plain-language "Understanding Accounting" series on the blog:
  (1) language and disclosure, GAAP, what public vs private companies disclose;
  (2) assets, liabilities, equity, debt and bonds;
  (3) the three statements, and seed rounds through IPO as accounting entries.
- Built trading tools: a GEX dashboard (watchlist of options gamma exposure,
  call and put walls, strike-by-strike view, delayed CBOE data) and a futures
  P&L calculator (ES, NQ, MNQ, CL, MCL, GC, MGC and more). These come from his
  interest in algo trading.
- Built investor-focused explainers: Tiny Mine (Lassonde Curve, mine
  economics) and Tiny Oilfield (wildcat odds, shale-well NPV, decline curves),
  each showing who gets paid at each step and what moves the stock.
- Startup funding experience: raised a $100K SAFE and $50K in non-dilutive
  funding (Alberta Innovates and SR&ED tax credits) for
  RentPlay. His takeaway: cashflow beats VC money for most early companies.
- Personal finance tools: tax estimator, RDSP, retirement and investment
  calculators.

### Travel
Manan is trying to see every corner of the world. The site's travel gallery
(with a globe) lists: Mexico City (May 2026), Toronto (Dec 2025), Tofino
(Aug 2025), Las Vegas and Zion, Utah (May 2025), Red Rocks, Las Vegas
(Apr 2025), Sydney, Australia (Jan 2025), Chicago (Sep 2024), Japan
(Apr 2024), Costa Rica (Dec 2023), Calgary and Banff (May 2023), Washington,
D.C. (Jan 2023), Quebec (Dec 2022), Muskoka (Oct 2022), Florence and Italy
(Jun 2022), Nice, France (Jun 2022), Guatemala (Dec 2021), and San Francisco,
Los Angeles and Joshua Tree, California (Jul-Aug 2018).
In 2026 he wrote "Kevin's Rule" (https://mananpatel.info/blog/kevins-rule.html),
about planning something new every other month. He went to a skijoring event in
Banff in January and spent two weeks in Mexico City in May.

### Hobbies
Fitness, hiking, pickleball, film (he logs movies on Letterboxd), and travel.
He also bakes and does minor watch repairs, gave up on guitar, and his kombucha
scoby died while he was on vacation. On his list to try: bonsai, a pilot licence,
RC planes, pottery, oil painting, vinyl DJing, woodworking and writing a novel.
(https://mananpatel.info/blog/hobbies.html)
