// Question bank for the Socratic quiz in blog/security-privacy-frameworks.html.
// Read by js/socratic-quiz.js. Each question belongs to one subskill and has a
// difficulty from 1 (recall/apply) to 3 (edge case). A wrong answer first gets a
// narrower "probe" question instead of the answer; the explanation only appears
// after repeated misses. "challenge" is a devil's-advocate follow-up shown after a
// clean correct answer: the reader has to pick the reason their answer holds.
window.SOCRATIC_BANKS = window.SOCRATIC_BANKS || {};
window.SOCRATIC_BANKS['privacy-frameworks'] = {
    id: 'privacy-frameworks',
    topic: 'Privacy frameworks',
    skills: [
        {
            id: 'kinds', name: 'Law versus attestation', short: 'Law vs attestation',
            teach: {
                prompt: 'Explain to a new sales hire the difference between a privacy law and a security attestation. Use one example of each.',
                rubric: [
                    'A law applies because of what you do and where, whether or not a customer asks. An attestation is voluntary and usually driven by customers.',
                    'Laws are enforced by regulators (investigations, orders, fines). Attestations are proven by an independent auditor’s report or certificate.',
                    'Named an example of each, such as GDPR or PIPEDA, and SOC 2 or ISO 27001.',
                    'Said that passing one does not prove the other.'
                ]
            }
        },
        {
            id: 'soc2', name: 'SOC 2 mechanics', short: 'SOC 2 mechanics',
            teach: {
                prompt: 'Explain SOC 2 to a CFO in under a minute: what it is, Type I versus Type II, and who reads the report.',
                rubric: [
                    'An attestation by a licensed CPA firm against the AICPA Trust Services Criteria. Not a certificate and not a law.',
                    'Security is always in scope. Availability, Confidentiality, Processing Integrity and Privacy are added by choice.',
                    'Type I checks control design on one date. Type II tests whether controls operated over a period, often 3 to 12 months.',
                    'Shared with customers and prospects under NDA. SOC 3 is the public summary.'
                ]
            }
        },
        {
            id: 'gdpr', name: 'GDPR scope and duties', short: 'GDPR',
            teach: {
                prompt: 'Explain to a product manager at a non-EU company when GDPR applies to them, and two obligations that would change how they build.',
                rubric: [
                    'Applies with an EU establishment, or when offering goods or services to people in the EU or monitoring their behaviour (Article 3).',
                    'Controller decides why and how data is used. Processor acts on the controller’s instructions, under a contract (Article 28).',
                    'Every use needs one of six lawful bases. Consent is only one of them.',
                    'Named concrete obligations, such as answering access requests within a month, 72-hour breach notice, or deleting data you no longer need.'
                ]
            }
        },
        {
            id: 'pipeda', name: 'PIPEDA and Canadian law', short: 'PIPEDA / Canada',
            teach: {
                prompt: 'Explain to a Canadian startup founder what PIPEDA requires, and how it differs from GDPR.',
                rubric: [
                    'Covers personal information in commercial activity. Alberta, BC and Quebec have their own laws for in-province data; PIPEDA still covers federal works and data crossing borders.',
                    'Built on ten fair information principles, with meaningful consent at the centre.',
                    'Breaches with a real risk of significant harm must be reported and individuals notified. Every breach is recorded for 24 months.',
                    'Enforcement is lighter than GDPR: the Commissioner investigates and recommends, and fines are limited to specific offences. Quebec’s Law 25 is much closer to GDPR.'
                ]
            }
        },
        {
            id: 'map', name: 'Overlap and sequencing', short: 'Overlap & order',
            teach: {
                prompt: 'Explain to an engineering lead why you would build one set of controls instead of three separate compliance projects. Give one example control.',
                rubric: [
                    'The frameworks overlap: access reviews, encryption, incident response and vendor contracts each count toward several.',
                    'One control set mapped to each framework avoids drift and duplicate evidence.',
                    'Laws come first because they already apply. Attestations are sequenced by what customers are asking for.',
                    'Gave a concrete control and named the frameworks it helps with.'
                ]
            }
        },
        {
            id: 'pitch', name: 'Articulating the business case', short: 'Business case',
            teach: {
                prompt: 'Give a 30-second pitch for starting SOC 2 to a CFO, then adjust it for the head of sales.',
                rubric: [
                    'Named who is asking for it (specific customers or deals) and the outcome (revenue unlocked or cost avoided).',
                    'Gave a metric to track, such as days in security review, deals blocked, or hours spent on questionnaires.',
                    'Stated rough cost and time plainly: auditor fees, tooling, staff time, months rather than weeks.',
                    'Changed the emphasis for the audience: cost and risk for the CFO, win rate and cycle time for sales.'
                ]
            }
        }
    ],

    questions: [
        // ---------- Law versus attestation ----------
        {
            id: 'k1', skill: 'kinds', diff: 1, type: 'apply',
            q: 'Your company sells software to EU businesses and stores their employees’ names and emails. Which of these applies to you whether or not any customer asks for it?',
            options: ['GDPR', 'SOC 2', 'ISO 27001', 'None of them; they are all voluntary'],
            a: 0,
            probe: { q: 'Can a regulator fine you for not having a SOC 2 report?', opts: ['Yes, the AICPA fines companies without one', 'No. SOC 2 is a professional standard, and nobody is fined for lacking it'], a: 1, note: 'SOC 2 and ISO 27001 are things you choose to earn. A law applies based on what data you handle and where.' },
            explain: 'GDPR is a law. It applies because you process personal data of people in the EU on behalf of EU customers. SOC 2 and ISO 27001 are voluntary attestations that customers may ask for.'
        },
        {
            id: 'k2', skill: 'kinds', diff: 1, type: 'why',
            q: 'Why is “we’re SOC 2 certified” an inaccurate phrase?',
            options: [
                'SOC 2 ends in an auditor’s attestation report, not a certificate',
                'SOC 2 is only available to US companies',
                'Only a government can certify a company',
                'SOC 2 certifications expire after 30 days'
            ],
            a: 0,
            probe: { q: 'At the end of a SOC 2 audit, what does the CPA firm hand you?', opts: ['A certificate to frame', 'A report with the auditor’s opinion and the tests they ran'], a: 1, note: 'The deliverable is a report. Customers read the opinion, the system description and any exceptions.' },
            explain: 'A SOC 2 is an attestation: a CPA firm gives an opinion on your controls in a report. ISO 27001 is the one that ends in a certificate.'
        },
        {
            id: 'k3', skill: 'kinds', diff: 2, type: 'flaw',
            q: 'A founder says: “We passed our SOC 2 Type II, so we’re compliant with GDPR and PIPEDA too.” What is wrong with that?',
            options: [
                'SOC 2 tests the controls you put in scope. It does not test legal duties like lawful basis, consent or access requests',
                'Nothing; SOC 2 includes every privacy law',
                'SOC 2 only covers physical security of offices',
                'GDPR and PIPEDA only apply to companies with over 250 staff'
            ],
            a: 0,
            probe: { q: 'Does a SOC 2 auditor check whether you have a lawful basis for each use of personal data under GDPR Article 6?', opts: ['Yes, it is part of the security criteria', 'No. That is a legal question outside the Trust Services Criteria'], a: 1, note: 'Good security controls help with the laws, but the laws also ask about why you collect data, what people agreed to, and what rights they have.' },
            explain: 'SOC 2 overlaps with the security parts of GDPR and PIPEDA, but the laws also cover purpose, consent, retention and individual rights. A clean SOC 2 is evidence of good security, not of legal compliance.'
        },
        {
            id: 'k4', skill: 'kinds', diff: 2, type: 'apply',
            q: 'Your startup starts taking card payments on its own servers. Who requires PCI DSS of you?',
            options: [
                'The card brands, through your contract with your acquiring bank or payment processor',
                'Parliament, through a federal statute',
                'The AICPA',
                'Nobody; it is a marketing badge'
            ],
            a: 0,
            probe: { q: 'If you ignore PCI DSS, who can fine you or switch off your card processing?', opts: ['A privacy commissioner', 'The bank or processor you signed a merchant agreement with'], a: 1, note: 'PCI DSS is enforced by contract. That makes it a third kind of framework: an industry rule rather than a law or a voluntary report.' },
            explain: 'PCI DSS is an industry standard set by the card brands and enforced through merchant agreements. It is mandatory if you handle card data, but by contract rather than by statute.'
        },
        {
            id: 'k5', skill: 'kinds', diff: 3, type: 'connect',
            q: 'A European prospect asks for your ISO 27001 certificate. You have a SOC 2 Type II report. What is the most accurate thing to tell them?',
            options: [
                'They cover many of the same controls but are different proofs: ISO 27001 certifies a management system through an accredited body; SOC 2 is a CPA’s report. Some buyers accept one for the other',
                'They are the same thing under different names',
                'ISO 27001 is an EU law, so you must get it',
                'SOC 2 is stricter, so it automatically satisfies ISO 27001'
            ],
            a: 0,
            probe: { q: 'Who issues each one?', opts: ['The same kind of firm issues both', 'A CPA firm issues SOC 2; an accredited certification body issues ISO 27001'], a: 1, note: 'Different issuers, different formats, overlapping content. Whether one substitutes for the other is the buyer’s call.' },
            explain: 'SOC 2 and ISO 27001 overlap heavily in controls. ISO 27001 adds a formal management system (risk treatment, internal audit, management review) and ends in a certificate. Offer the SOC 2 report and ask whether it meets their need.',
            challenge: { q: 'Are you sure? The prospect’s procurement team says their policy literally says “ISO 27001 required.”', opts: ['My answer still holds: I described the difference and left the substitution decision to them. If policy is strict, that is a real reason to plan for ISO', 'I should change my answer: SOC 2 and ISO are the same, so their policy is satisfied'], a: 0, why: 'A strict policy does not change what the two things are. It changes your plan: if enough buyers require ISO 27001, the overlap makes it a smaller project than starting from zero.' }
        },
        {
            id: 'k6', skill: 'kinds', diff: 1, type: 'apply',
            q: 'Which of these is enforced by a government regulator?',
            options: ['PIPEDA', 'SOC 2', 'ISO 27001', 'A customer’s vendor security questionnaire'],
            a: 0,
            probe: { q: 'Which of these was passed by Parliament?', opts: ['PIPEDA', 'SOC 2'], a: 0, note: 'Passed by Parliament means a regulator (here, the Office of the Privacy Commissioner of Canada) oversees it.' },
            explain: 'PIPEDA is a federal Canadian law overseen by the Office of the Privacy Commissioner. The others are standards or customer requirements.'
        },
        {
            id: 'k7', skill: 'kinds', diff: 2, type: 'predict',
            q: 'Your company decides to skip its SOC 2 audit next year. What is the most likely consequence?',
            options: [
                'No regulator acts, but customers whose contracts require a current report may stop renewing or block new deals',
                'The AICPA fines the company',
                'The company is now in breach of PIPEDA',
                'Nothing; last year’s report stays current forever'
            ],
            a: 0,
            probe: { q: 'Who asked for the report in the first place?', opts: ['A regulator', 'Customers, through security reviews and contracts'], a: 1, note: 'The penalty for dropping an attestation is commercial, not legal.' },
            explain: 'SOC 2 is driven by customers. Reports cover a past period, so buyers expect a new one each year. Letting it lapse shows up as stalled deals and renewals, not as fines.'
        },
        {
            id: 'k8', skill: 'kinds', diff: 3, type: 'flaw',
            q: 'A Toronto health-tech startup says: “We have SOC 2 and we follow PIPEDA, so we’re ready to sell to US hospitals.” What is missing?',
            options: [
                'US hospitals answer to HIPAA, a US law for health information. A vendor handling their patient data signs a business associate agreement and has to meet HIPAA’s safeguards',
                'Nothing; PIPEDA is recognized in the US',
                'They need ISO 27001 instead of SOC 2',
                'HIPAA only applies to companies headquartered in the US'
            ],
            a: 0,
            probe: { q: 'Which law do US hospitals themselves answer to for patient data?', opts: ['PIPEDA', 'HIPAA'], a: 1, note: 'Your customer’s legal obligations follow their data to you, through the contract.' },
            explain: 'Laws follow the data and the customer, not only your home country. A hospital will require a business associate agreement under HIPAA. SOC 2 helps show the safeguards, but it does not replace that agreement.',
            challenge: { q: 'Are you sure? The startup has no US office and no US employees.', opts: ['Still holds: HIPAA reaches vendors through the business associate relationship with the hospital, wherever the vendor is based', 'I should change my answer: no US presence means no US law can apply'], a: 0, why: 'The hospital cannot hand patient data to a vendor without a business associate agreement, so the obligation arrives through the deal itself.' }
        },

        // ---------- SOC 2 mechanics ----------
        {
            id: 's1', skill: 'soc2', diff: 1, type: 'apply',
            q: 'Which Trust Services Criteria category is in scope for every SOC 2 report?',
            options: ['Security', 'Availability', 'Privacy', 'Processing integrity'],
            a: 0,
            probe: { q: 'The required category is the one called the “common criteria.” Is it about protecting systems from unauthorized access, or about uptime?', opts: ['Protecting systems from unauthorized access', 'Uptime'], a: 0, note: 'Uptime is Availability, which is optional.' },
            explain: 'Security (the common criteria) is always included. The other four categories are added when they matter to customers.'
        },
        {
            id: 's2', skill: 'soc2', diff: 1, type: 'apply',
            q: 'A prospect wants proof that your controls actually worked over the last six months. Which report answers that?',
            options: ['SOC 2 Type II', 'SOC 2 Type I', 'SOC 3', 'A penetration test'],
            a: 0,
            probe: { q: 'A Type I report looks at controls on a single date. Can one date tell you anything about the previous six months?', opts: ['Yes', 'No'], a: 1, note: 'Only a report that tests over a period can speak to a period.' },
            explain: 'A Type II tests whether controls operated effectively across an observation window, often 3 to 12 months. A Type I only covers design at a point in time.'
        },
        {
            id: 's3', skill: 'soc2', diff: 2, type: 'apply',
            q: 'Your company runs payroll calculations that flow into clients’ financial statements. A client’s financial auditor asks for a SOC report. Which one fits?',
            options: ['SOC 1', 'SOC 2', 'SOC 3', 'ISO 27001'],
            a: 0,
            probe: { q: 'The person asking audits financial statements. Which report is about controls over financial reporting?', opts: ['SOC 1', 'SOC 2'], a: 0, note: 'SOC 1 is for financial reporting. SOC 2 is for security and the other trust criteria.' },
            explain: 'SOC 1 covers controls relevant to a client’s financial reporting, which is what a financial auditor relies on. SOC 2 is the one security teams ask for.'
        },
        {
            id: 's4', skill: 'soc2', diff: 2, type: 'why',
            q: 'Your SOC 2 report says your cloud provider is handled using the “carve-out method.” What does that mean for a customer reading it?',
            options: [
                'The provider’s controls were not tested in your report; the customer should read the provider’s own SOC report',
                'The provider has been removed from your system',
                'Your auditor inspected the provider’s data centres directly',
                'The provider failed its audit'
            ],
            a: 0,
            probe: { q: 'If the provider’s controls were carved out, were they inside or outside what your auditor tested?', opts: ['Inside', 'Outside'], a: 1, note: 'Carved out means excluded from testing, though still described.' },
            explain: 'Under carve-out, subservice organizations are described but excluded from testing. Customers cover that gap with the subservice organization’s own report. The alternative, the inclusive method, tests them together.'
        },
        {
            id: 's5', skill: 'soc2', diff: 2, type: 'flaw',
            q: 'Marketing suggests posting the full SOC 2 report on the website as a download. What is wrong with that?',
            options: [
                'A SOC 2 report is meant for customers and prospects under NDA; the public version is a SOC 3',
                'Nothing; SOC 2 reports are public by design',
                'Only the AICPA is allowed to read it',
                'Publishing it cancels the audit opinion'
            ],
            a: 0,
            probe: { q: 'A SOC 2 report lists your controls, how they were tested and any exceptions. Would you want an attacker reading that?', opts: ['It makes no difference', 'No, which is why it is shared under NDA'], a: 1, note: 'There is a separate report for general audiences.' },
            explain: 'SOC 2 reports are restricted-use and are shared under NDA, often through a trust portal. A SOC 3 is the short general-use version you can publish.'
        },
        {
            id: 's6', skill: 'soc2', diff: 3, type: 'apply',
            q: 'Your Type II period ended March 31. It is now August, and a prospect asks whether anything has changed since. What do you give them?',
            options: [
                'A bridge letter from management covering April to now, until the next report is issued',
                'A Type I report produced overnight',
                'Nothing; a report is valid for a year no matter what',
                'The auditor’s working papers'
            ],
            a: 0,
            probe: { q: 'Who can speak to the months after March 31: the auditor, who stopped testing that day, or your own management?', opts: ['The auditor', 'Management'], a: 1, note: 'Something written by management fills the gap between audited periods.' },
            explain: 'A bridge (or gap) letter is management’s statement that controls have not materially changed since the report period ended. It covers the gap until the next report.',
            challenge: { q: 'Are you sure? The prospect points out a letter from your own company is not independent.', opts: ['Still holds: nobody claims it is independent. It is an accepted stopgap between audited periods, and the next report will test those months', 'I should change my answer: only an auditor can say anything after March 31, so give them nothing'], a: 0, why: 'Buyers know a bridge letter is a management assertion. It is accepted because the next Type II will cover the same months, so a false letter would be exposed.' }
        },
        {
            id: 's7', skill: 'soc2', diff: 3, type: 'apply',
            q: 'Your report lists a complementary user entity control (CUEC): “Customers are responsible for removing their own users’ access.” A customer is breached through a former employee’s account they never removed. Whose control failed?',
            options: [
                'The customer’s; the CUEC put that control on their side',
                'Yours, in every case',
                'The auditor’s',
                'Nobody’s; CUECs are suggestions'
            ],
            a: 0,
            probe: { q: 'A CUEC is a control your system relies on the customer to perform. Who was supposed to remove this user?', opts: ['Us', 'The customer'], a: 1, note: 'The report draws a line between your controls and theirs.' },
            explain: 'CUECs describe controls the customer must operate for your controls to achieve their objectives. Reading them tells a customer what they still own.'
        },
        {
            id: 's8', skill: 'soc2', diff: 2, type: 'apply',
            q: 'Your Type II has a clean (unqualified) opinion but lists two exceptions: two quarterly access reviews were late. A prospect’s security team asks about them. What helps most?',
            options: [
                'Explain the cause and the fix; exceptions in a clean report are common, and buyers want to see they are understood and remediated',
                'Say a clean opinion means there cannot be exceptions, so the report is wrong',
                'Decline to discuss exceptions',
                'Re-run the whole audit before replying'
            ],
            a: 0,
            probe: { q: 'Can an auditor find a few failed tests and still conclude the controls were effective overall?', opts: ['Yes', 'No'], a: 0, note: 'Exceptions and the opinion are separate things in the report.' },
            explain: 'An unqualified opinion can sit alongside test exceptions. Security teams read the exceptions closely, and a clear explanation with a remediation date usually settles them.'
        },

        // ---------- GDPR ----------
        {
            id: 'g1', skill: 'gdpr', diff: 1, type: 'apply',
            q: 'What is the maximum GDPR fine for the most serious infringements?',
            options: [
                '€20 million or 4% of total worldwide annual turnover, whichever is higher',
                '€20 million or 4% of total worldwide annual turnover, whichever is lower',
                'A flat €1 million',
                '4% of revenue earned inside the EU only'
            ],
            a: 0,
            probe: { q: 'The cap is designed so a very large company cannot shrug it off. For a company with €10 billion of turnover, would “whichever is lower” do that?', opts: ['Yes', 'No'], a: 1, note: 'Taking the higher of the two keeps the fine meaningful at any size.' },
            explain: 'The upper tier is €20 million or 4% of worldwide annual turnover for the prior year, whichever is higher. A lower tier (€10 million or 2%) covers other infringements.'
        },
        {
            id: 'g2', skill: 'gdpr', diff: 1, type: 'apply',
            q: 'A controller discovers a personal data breach that is likely to put people at risk. How long does it generally have to notify the supervisory authority?',
            options: ['72 hours', '30 days', 'One year', 'There is no requirement'],
            a: 0,
            probe: { q: 'Regulators want an early warning, so the deadline is counted in hours. Is it closer to the same week or the same month?', opts: ['The same week', 'The same month'], a: 0, note: 'Three days, where feasible, with reasons if late.' },
            explain: 'Article 33: without undue delay and, where feasible, within 72 hours of becoming aware. Processors must tell their controller without undue delay.'
        },
        {
            id: 'g3', skill: 'gdpr', diff: 1, type: 'apply',
            q: 'A SaaS tool stores a retailer’s customer records and only uses them as the retailer instructs. Under GDPR the SaaS company is the:',
            options: ['Processor', 'Controller', 'Data subject', 'Supervisory authority'],
            a: 0,
            probe: { q: 'Who decides why the customer data is collected and how it is used?', opts: ['The retailer', 'The SaaS tool'], a: 0, note: 'Whoever decides the purposes is the controller. Whoever acts on their behalf is the processor.' },
            explain: 'The retailer is the controller; the SaaS company is the processor and needs a contract with it under Article 28 (the data processing agreement).'
        },
        {
            id: 'g4', skill: 'gdpr', diff: 2, type: 'flaw',
            q: 'Marketing says: “Consent is the only legal way to process personal data under GDPR, so we need a consent checkbox before we can ship anyone’s order.” What is wrong?',
            options: [
                'Consent is one of six lawful bases; shipping an order relies on performance of a contract',
                'Nothing; consent is required for all processing',
                'GDPR has no lawful bases, only fines',
                'Legitimate interest is required for everything instead'
            ],
            a: 0,
            probe: { q: 'Consent can be withdrawn at any time. If a customer withdrew consent to use their address, could you still deliver what they bought?', opts: ['Yes', 'No'], a: 1, note: 'Some processing is needed to do what the person asked for. GDPR has a basis for exactly that.' },
            explain: 'Article 6 lists six bases: consent, contract, legal obligation, vital interests, public task and legitimate interests. Using consent where another basis fits creates a right to withdraw that breaks the service.'
        },
        {
            id: 'g5', skill: 'gdpr', diff: 3, type: 'predict',
            q: 'A US company with no EU office runs a free website that tracks how visitors in Germany browse, to target ads at them. Does GDPR reach it?',
            options: [
                'Yes. Article 3(2) covers monitoring the behaviour of people in the EU, even with no EU establishment',
                'No; GDPR only applies to companies located in the EU',
                'Only if the visitors are EU citizens',
                'Only if the site charges money'
            ],
            a: 0,
            probe: { q: 'Article 3 has two hooks: having an establishment in the EU, or targeting people in the EU. Which one could catch a company with no EU office?', opts: ['The establishment hook', 'The targeting hook: offering goods or services, or monitoring behaviour'], a: 1, note: 'Note also that GDPR protects people in the EU, regardless of citizenship.' },
            explain: 'GDPR’s territorial scope reaches non-EU companies that offer goods or services to people in the EU or monitor their behaviour there. Ad tracking is monitoring. It protects people in the EU, not only citizens.',
            challenge: { q: 'Are you sure? The company says it never charges EU visitors a cent.', opts: ['Still holds: monitoring behaviour is its own trigger, separate from offering goods or services, and neither requires payment', 'I should change my answer: no payment means no GDPR'], a: 0, why: 'Article 3(2)(b) is about monitoring. Even the goods-and-services hook applies whether or not payment is required.' }
        },
        {
            id: 'g6', skill: 'gdpr', diff: 2, type: 'apply',
            q: 'A customer emails asking for a copy of all the personal data you hold about them. What is the default deadline to respond?',
            options: [
                'One month, extendable by two further months for complex or numerous requests',
                '72 hours',
                'One year',
                'None; it is best effort'
            ],
            a: 0,
            probe: { q: 'The breach clock is 72 hours. Is an access request treated with the same urgency as a breach, or given more time?', opts: ['The same urgency', 'More time'], a: 1, note: 'Gathering everything about one person across systems takes longer than raising an alarm.' },
            explain: 'Article 12(3): without undue delay and within one month, extendable by two months where necessary. A data map makes this cheap; without one, every request is a search project.'
        },
        {
            id: 'g7', skill: 'gdpr', diff: 3, type: 'connect',
            q: 'Your team wants to keep every user’s full activity log forever “in case it’s useful for machine learning later.” Which GDPR principles does that run into?',
            options: [
                'Purpose limitation and storage limitation',
                'Accuracy only',
                'None; activity logs are never personal data',
                'Only the 72-hour breach rule'
            ],
            a: 0,
            probe: { q: 'If you cannot say what the data is for today, can you say how long you need to keep it?', opts: ['Yes', 'No'], a: 1, note: 'Two Article 5 principles depend on having a stated purpose.' },
            explain: 'Article 5 requires data to be collected for specified purposes and kept no longer than needed. The business side: data you never stored cannot leak, needs no access-request search, and costs nothing to keep.'
        },

        // ---------- PIPEDA and Canada ----------
        {
            id: 'p1', skill: 'pipeda', diff: 1, type: 'apply',
            q: 'PIPEDA applies to private-sector organizations that collect, use or disclose personal information in the course of:',
            options: ['Commercial activity', 'Government programs', 'Personal or household use', 'Journalism'],
            a: 0,
            probe: { q: 'PIPEDA is aimed at businesses rather than governments or individuals. What kind of activity is that?', opts: ['Commercial activity', 'Government activity'], a: 0, note: 'Federal and provincial public bodies have separate public-sector privacy laws.' },
            explain: 'PIPEDA covers personal information handled in the course of commercial activity, plus employee data of federally regulated businesses such as banks, airlines and telecoms.'
        },
        {
            id: 'p2', skill: 'pipeda', diff: 1, type: 'apply',
            q: 'How many fair information principles are in PIPEDA’s Schedule 1?',
            options: ['10', '6', '7', '3'],
            a: 0,
            probe: { q: 'GDPR’s Article 5 has seven principles. PIPEDA’s list adds items like Openness, Individual Access and Challenging Compliance. More or fewer than seven?', opts: ['More', 'Fewer'], a: 0, note: 'Accountability is first on the list.' },
            explain: 'Accountability, Identifying Purposes, Consent, Limiting Collection, Limiting Use/Disclosure/Retention, Accuracy, Safeguards, Openness, Individual Access, and Challenging Compliance.'
        },
        {
            id: 'p3', skill: 'pipeda', diff: 2, type: 'apply',
            q: 'After a breach, when must a PIPEDA-covered company report to the Privacy Commissioner and notify the affected people?',
            options: [
                'When it is reasonable to believe the breach creates a real risk of significant harm',
                'Within 72 hours of every breach, however minor',
                'Only when more than 1,000 people are affected',
                'Never; reporting is voluntary'
            ],
            a: 0,
            probe: { q: 'A laptop is lost, but its disk is fully encrypted with a strong key. Does that likely create significant harm for the people whose data is on it?', opts: ['Likely yes', 'Likely no'], a: 1, note: 'PIPEDA uses a harm test, not a clock or a headcount.' },
            explain: 'The trigger is a real risk of significant harm (RROSH), judged on the sensitivity of the data and the probability of misuse. Then report to the OPC and notify individuals as soon as feasible.'
        },
        {
            id: 'p4', skill: 'pipeda', diff: 2, type: 'apply',
            q: 'A breach was minor and did not meet the real-risk-of-significant-harm threshold. What must you still do under PIPEDA?',
            options: [
                'Keep a record of it for 24 months',
                'Nothing at all',
                'Report it to the OPC anyway',
                'Notify every customer'
            ],
            a: 0,
            probe: { q: 'The Commissioner can ask to see your breach history, including small breaches. Where would that come from?', opts: ['A record of every breach', 'Only the reports we filed'], a: 0, note: 'Record-keeping covers all breaches of security safeguards, reportable or not.' },
            explain: 'Since November 2018, organizations must keep records of every breach of security safeguards for 24 months and provide them to the OPC on request.'
        },
        {
            id: 'p5', skill: 'pipeda', diff: 3, type: 'apply',
            q: 'A Calgary retailer collects customer data only from Albertans, for its own commercial use. Which privacy law mainly governs that?',
            options: [
                'Alberta’s PIPA, which is substantially similar to PIPEDA; PIPEDA still covers data that crosses provincial or national borders',
                'PIPEDA only',
                'GDPR',
                'No privacy law covers provincial businesses'
            ],
            a: 0,
            probe: { q: 'Alberta, BC and Quebec each passed their own private-sector privacy law. When a province has one, what happens to in-province data?', opts: ['The provincial law governs it', 'PIPEDA still governs it'], a: 0, note: 'PIPEDA steps back inside provinces with substantially similar laws, but keeps cross-border flows and federal works.' },
            explain: 'Alberta’s Personal Information Protection Act governs in-province private-sector data. PIPEDA applies when data crosses provincial or national borders, and to federally regulated businesses.',
            challenge: { q: 'Are you sure? The retailer stores its customer list in a US-hosted CRM.', opts: ['Still holds, and my answer already covers it: PIPA governs the in-province collection, and PIPEDA can apply to the cross-border transfer', 'I should change my answer: using a US CRM means only US law applies'], a: 0, why: 'Storing data abroad does not remove Canadian obligations. It adds cross-border transfer rules and a duty to protect the data through the contract with the provider.' }
        },
        {
            id: 'p6', skill: 'pipeda', diff: 2, type: 'why',
            q: 'Why do privacy lawyers often say PIPEDA has weak teeth compared with GDPR?',
            options: [
                'The Commissioner mainly investigates and recommends; it cannot issue general fines, and penalties are limited to specific offences (up to $100,000) or court action',
                'PIPEDA has no regulator',
                'PIPEDA fines are capped at $100',
                'PIPEDA only covers paper records'
            ],
            a: 0,
            probe: { q: 'Can the Privacy Commissioner of Canada issue a fine of 4% of global turnover on its own?', opts: ['Yes', 'No'], a: 1, note: 'The OPC works more like an ombudsman.' },
            explain: 'The OPC investigates complaints, publishes findings and can enter compliance agreements. Complainants can go to Federal Court. Fines up to $100,000 apply to specific offences, such as knowingly failing to report a breach.'
        },
        {
            id: 'p7', skill: 'pipeda', diff: 2, type: 'connect',
            q: 'Why can an EU company usually send customer data to a Canadian SaaS vendor without signing Standard Contractual Clauses?',
            options: [
                'The European Commission has found Canada’s PIPEDA adequate for commercial organizations, so the transfer is treated much like one inside the EU',
                'Canada is part of the EU single market',
                'GDPR does not cover international transfers',
                'A SOC 2 report replaces transfer clauses'
            ],
            a: 0,
            probe: { q: 'What does an EU adequacy decision say about a country’s privacy law?', opts: ['That it offers essentially equivalent protection', 'That it has no privacy law'], a: 0, note: 'This is a sales advantage for Canadian vendors that is easy to forget.' },
            explain: 'Canada has had a partial adequacy decision since 2002 covering organizations subject to PIPEDA, reaffirmed in the Commission’s 2024 review. That removes one piece of paperwork from EU deals.'
        },
        {
            id: 'p8', skill: 'pipeda', diff: 3, type: 'predict',
            q: 'Your company opens a Montreal office that collects customer data in Quebec. What is the biggest change in your exposure?',
            options: [
                'Quebec’s Law 25 allows penalties up to C$25 million or 4% of worldwide turnover, much closer to GDPR',
                'None; Quebec follows PIPEDA',
                'Law 25 only covers health records',
                'Law 25 bans cloud storage outside Quebec'
            ],
            a: 0,
            probe: { q: 'Quebec rewrote its private-sector privacy law in 2021 to move closer to GDPR. Would that rewrite more likely raise or lower penalties?', opts: ['Raise', 'Lower'], a: 0, note: 'Law 25 also added privacy impact assessments before transfers outside Quebec.' },
            explain: 'Law 25 brought GDPR-style penalties (administrative penalties up to C$10M or 2%, penal fines up to C$25M or 4%), a named privacy officer, and impact assessments for transfers outside Quebec.'
        },

        // ---------- Overlap and sequencing ----------
        {
            id: 'm1', skill: 'map', diff: 1, type: 'connect',
            q: 'You start quarterly access reviews and remove departing employees’ access within a day. Which frameworks does that single control help with?',
            options: [
                'SOC 2’s logical access criteria, GDPR’s security requirement (Article 32), and PIPEDA’s Safeguards principle',
                'Only SOC 2',
                'Only GDPR',
                'None; access reviews are an IT habit'
            ],
            a: 0,
            probe: { q: 'Do GDPR and PIPEDA both require appropriate security safeguards for personal data?', opts: ['Yes', 'No'], a: 0, note: 'Neither law lists the controls, but both expect them. SOC 2 tests them.' },
            explain: 'Most security controls count toward all three. That is why mature teams keep one control list and map it to each framework.'
        },
        {
            id: 'm2', skill: 'map', diff: 2, type: 'apply',
            q: 'A 12-person Canadian B2B SaaS startup sells mostly to US mid-market companies, has three EU customers, and keeps losing deals at the security review. What comes first?',
            options: [
                'Meet the PIPEDA and GDPR obligations it already has, and start SOC 2 because that is what is blocking revenue',
                'ISO 27001 first, because it is international',
                'Nothing until it reaches 100 employees',
                'SOC 2 only; GDPR does not apply with just three EU customers'
            ],
            a: 0,
            probe: { q: 'Does GDPR have a minimum number of EU customers before it applies?', opts: ['Yes', 'No'], a: 1, note: 'Laws apply by scope. Attestations follow demand.' },
            explain: 'The laws already apply, so they are not a sequencing choice. Among the voluntary options, pick the one buyers are asking for, which for US mid-market buyers is usually SOC 2.'
        },
        {
            id: 'm3', skill: 'map', diff: 2, type: 'flaw',
            q: 'A manager proposes: “Let’s write separate policies for SOC 2, GDPR and PIPEDA so each audit has its own.” What is the problem?',
            options: [
                'Three copies drift apart and triple the upkeep; write one control set and map it to each framework',
                'Nothing; frameworks forbid shared policies',
                'Only SOC 2 needs written policies',
                'None of the frameworks need policies'
            ],
            a: 0,
            probe: { q: 'Your incident response policy exists in three versions. You update one after an incident. What happens to the other two?', opts: ['They stay in sync', 'They drift'], a: 1, note: 'Auditors and regulators notice when your documents disagree with each other.' },
            explain: 'One policy set with a mapping table (control to SOC 2 criterion, GDPR article, PIPEDA principle) means one update and one set of evidence.'
        },
        {
            id: 'm4', skill: 'map', diff: 1, type: 'apply',
            q: 'GDPR Article 28 requires a specific contract between a controller and its processor. SOC 2 vendor management work helps you keep track of them. What is that contract called?',
            options: ['A data processing agreement (DPA)', 'A non-disclosure agreement', 'A SOC 3', 'A privacy policy'],
            a: 0,
            probe: { q: 'Article 28 is about a processor acting on the controller’s instructions. What kind of contract sets out those instructions?', opts: ['A data processing agreement', 'A marketing agreement'], a: 0, note: 'Enterprise buyers in the EU usually send theirs early in the deal.' },
            explain: 'A DPA sets out the subject, duration, purpose and safeguards of processing, plus sub-processor rules. A current sub-processor list from your vendor inventory feeds it directly.'
        },
        {
            id: 'm5', skill: 'map', diff: 3, type: 'connect',
            q: 'Last quarter a breach affected both EU and Canadian users. Now your SOC 2 auditor asks for incident evidence. Which statement is accurate?',
            options: [
                'GDPR’s 72-hour notice applied if people were at risk; PIPEDA required reporting if there was real risk of significant harm, and a record either way; SOC 2 tests that you followed your own incident process',
                'SOC 2 sets a legal 72-hour deadline that covers both laws',
                'PIPEDA has a 72-hour clock, and GDPR has none',
                'None apply because IT already fixed the problem'
            ],
            a: 0,
            probe: { q: 'Does SOC 2 itself set a legal notification deadline, or does it check that you followed your own process?', opts: ['It sets a deadline', 'It checks your process'], a: 1, note: 'The deadlines come from the laws. The audit checks that your process exists and was followed.' },
            explain: 'One incident triggers each framework in its own way. A single incident process that includes both legal tests (GDPR risk, PIPEDA RROSH) and the record-keeping satisfies all three.',
            challenge: { q: 'Are you sure? Your lawyer says the breach did not meet PIPEDA’s threshold, so there is nothing to do in Canada.', opts: ['Still holds: below the threshold there is no report to file, but the breach still has to be recorded and kept for 24 months', 'I should change my answer: below the threshold PIPEDA requires nothing at all'], a: 0, why: 'The record-keeping duty covers every breach of security safeguards. The threshold only decides whether you report and notify.' }
        },
        {
            id: 'm6', skill: 'map', diff: 2, type: 'why',
            q: 'Why does a company that already has SOC 2 usually reach ISO 27001 faster than one starting from zero?',
            options: [
                'Most controls overlap; the new work is mainly ISO’s management system pieces: risk treatment, internal audit and management review',
                'ISO 27001 accepts a SOC 2 report as a substitute',
                'The two are identical',
                'They are unrelated, so it is not faster'
            ],
            a: 0,
            probe: { q: 'ISO 27001 certifies a management system. Does SOC 2 require a formal internal audit and management review cycle in the same way?', opts: ['Yes', 'No'], a: 1, note: 'The overlap is in the controls. The gap is in how the program is run.' },
            explain: 'SOC 2 and ISO 27001 share most technical controls. ISO adds the formal system for running the program, so the second one costs less than the first.'
        },
        {
            id: 'm7', skill: 'map', diff: 3, type: 'connect',
            q: 'How does GDPR-style data minimization help a SOC 2 audit?',
            options: [
                'Fewer systems holding customer data means a smaller system boundary, fewer controls to test, and less to protect',
                'SOC 2 requires deleting all data every year',
                'It does not relate to SOC 2 at all',
                'It makes the audit scope larger'
            ],
            a: 0,
            probe: { q: 'If an internal tool stops holding customer data, does it still have to sit inside the SOC 2 system boundary?', opts: ['Often it can come out of scope', 'It always stays in scope'], a: 0, note: 'Scope follows the systems that serve customers and hold their data.' },
            explain: 'Collecting and keeping less shrinks the audit, the attack surface and the cost of access requests at the same time. It is one of the cheapest controls to run.'
        },

        // ---------- Business case ----------
        {
            id: 'b1', skill: 'pitch', diff: 1, type: 'apply',
            q: 'Which metric best shows the sales value of a SOC 2 report?',
            options: [
                'Days deals spend in security review, and deals stalled or lost at that stage',
                'Number of policies written',
                'Number of staff who finished training',
                'Website traffic'
            ],
            a: 0,
            probe: { q: 'The head of sales cares about revenue. Which number moves if security reviews stop blocking deals?', opts: ['Time to close', 'Policy count'], a: 0, note: 'Pick the number the audience already watches.' },
            explain: 'Measure the stage SOC 2 is meant to fix: time in security review, deals blocked there, and hours spent filling in questionnaires.'
        },
        {
            id: 'b2', skill: 'pitch', diff: 2, type: 'flaw',
            q: 'A pitch to the CFO: “We need SOC 2 because security is important.” What is missing?',
            options: [
                'It names no customer demand, outcome, metric or cost, so the CFO has nothing to weigh',
                'It should talk about GDPR fines instead',
                'Nothing; security speaks for itself',
                'It is too specific'
            ],
            a: 0,
            probe: { q: 'If the CFO replies “What do we get, and what does it cost?”, does the pitch answer?', opts: ['Yes', 'No'], a: 1, note: 'A CFO compares this request against every other use of the money.' },
            explain: 'A usable pitch says who is asking, what it unlocks or avoids, how you will measure it, and what it costs in money and time.'
        },
        {
            id: 'b3', skill: 'pitch', diff: 2, type: 'apply',
            q: 'The CFO asks why you should spend on GDPR work when “we’ll probably never get fined.” What is the strongest answer?',
            options: [
                'The fine is the tail risk. The main case is that EU customers require a DPA and evidence of GDPR practices before they buy, and storing less data lowers breach cost',
                'Because fines are 4% of revenue every year',
                'Because the CEO wants it',
                'Because competitors are doing it'
            ],
            a: 0,
            probe: { q: 'What happens to an EU enterprise deal if you cannot sign the customer’s data processing agreement?', opts: ['It carries on', 'It stalls'], a: 1, note: 'The everyday cost of non-compliance is lost deals, well before any fine.' },
            explain: 'Lead with revenue and cost that show up this year: EU deals that need a DPA, fewer systems to secure, faster access requests. Fines and breach costs are the downside protection.',
            challenge: { q: 'Are you sure? The CFO says only 5% of revenue comes from the EU.', opts: ['Still holds: the law applies to that 5% regardless, and the real question becomes whether that revenue and its growth justify the cost, which is a fair trade-off to put in front of the CFO', 'I should change my answer: under 10% of revenue means GDPR does not apply'], a: 0, why: 'Revenue share does not change whether GDPR applies. It changes the size of the upside, which is exactly what the CFO should weigh.' }
        },
        {
            id: 'b4', skill: 'pitch', diff: 1, type: 'apply',
            q: 'Your website says “We’re GDPR certified.” What is the problem?',
            options: [
                'There is no general GDPR certificate; say what you do instead (DPA, sub-processor list, data location, how you handle rights requests)',
                'No problem; it is standard wording',
                'Nothing, as long as you also have SOC 2',
                'It is required wording under Article 3'
            ],
            a: 0,
            probe: { q: 'Who would have issued that certificate?', opts: ['The European Commission', 'In practice, nobody'], a: 1, note: 'GDPR allows approved certification schemes, but very few exist and none is a general “GDPR certificate.”' },
            explain: 'Article 42 allows certification schemes, but they are rare and narrow. Overclaiming invites hard questions from a buyer’s legal team; concrete statements build trust faster.'
        },
        {
            id: 'b5', skill: 'pitch', diff: 3, type: 'predict',
            q: 'The board asks how privacy and security work affects the price in a future acquisition. What is the most accurate answer?',
            options: [
                'Buyers’ due diligence prices in the risk. Clean evidence (SOC 2 reports, a data map, breach records) reduces escrows, holdbacks and price cuts, and speeds closing',
                'It has no effect on price',
                'It doubles the valuation',
                'It only matters for public companies'
            ],
            a: 0,
            probe: { q: 'If a buyer finds you cannot say what personal data you hold or where it lives, would they pay full price with no protection?', opts: ['Yes', 'No'], a: 1, note: 'Unknown risk becomes a lower price or money held back.' },
            explain: 'In an acquisition, privacy and security gaps turn into specific indemnities, escrow and price adjustments. Having the evidence ready turns a risk discussion into a checklist.'
        },
        {
            id: 'b6', skill: 'pitch', diff: 2, type: 'connect',
            q: 'Your cyber insurance renewal asks about MFA, backups and incident response. How does that relate to the frameworks?',
            options: [
                'The same controls SOC 2 tests and GDPR and PIPEDA expect also decide whether you can get cover and what it costs',
                'Insurance has nothing to do with them',
                'Insurers only accept ISO 27001',
                'Insurers only look at revenue'
            ],
            a: 0,
            probe: { q: 'Would an insurer price a company with no MFA the same as one with MFA everywhere?', opts: ['The same', 'Higher, or decline it'], a: 1, note: 'Insurers ask about the same controls an auditor tests.' },
            explain: 'One control set pays off in the audit, in legal compliance, and at the insurance renewal. That is a strong line in a CFO pitch.'
        },
        {
            id: 'b7', skill: 'pitch', diff: 3, type: 'flaw',
            q: 'An engineering lead says: “SOC 2 is paperwork that slows us down.” Which reply is the strongest?',
            options: [
                {
                    t: 'Agree it adds overhead, then narrow the scope, automate evidence collection, and point to what it buys: faster deals and fewer incidents from reviewed changes and access',
                },
                {
                    t: 'Tell them SOC 2 is legally required, so there is no choice',
                    probe: { q: 'Is SOC 2 legally required for a private SaaS company?', opts: ['Yes', 'No'], a: 1, note: 'If the argument rests on a false claim, it falls apart the moment they check.' }
                },
                {
                    t: 'Agree and cancel the audit',
                    probe: { q: 'If the audit is cancelled, what happens to the deals waiting on a SOC 2 report?', opts: ['They close anyway', 'They stay stuck'], a: 1, note: 'The engineer’s cost is real, but so is the revenue on the other side.' }
                },
                {
                    t: 'Tell them it costs nothing',
                    probe: { q: 'Do change approvals and evidence collection take engineering time?', opts: ['Yes', 'No'], a: 0, note: 'Denying a real cost costs you their trust.' }
                }
            ],
            a: 0,
            explain: 'Concede the true part (there is overhead), shrink it (scope, automation), and connect the rest to outcomes the engineer also cares about.'
        }
    ],

    integrative: [
        {
            id: 'f1', skill: 'all', diff: 3, type: 'apply',
            q: 'You are the first operations hire at a Calgary B2B SaaS company. Revenue is 70% US enterprise, 15% EU, 15% Canada. Two US deals are stuck at security review, an EU prospect has sent its DPA, and you just found a former employee kept admin access for two months. The CEO wants a one-line plan.',
            options: [
                'Remove the stale access and start access reviews now, sign the EU DPA on terms you can meet since GDPR already applies, and start SOC 2 (Type I, then Type II) to unblock the US deals, tracking days in security review',
                'Get ISO 27001 first because of the EU customers, then decide on the rest',
                'Start a SOC 2 Type II and leave the legal obligations until after the audit',
                'Wait until revenue doubles, then do all three at once'
            ],
            a: 0,
            explain: 'The access gap is a safeguards problem under PIPA, PIPEDA and GDPR and would be a SOC 2 finding. GDPR already applies to the EU customer. SOC 2 is the voluntary item that the blocked revenue is asking for, and days-in-review is the metric that shows it worked.'
        },
        {
            id: 'f2', skill: 'all', diff: 3, type: 'apply',
            q: 'A prospect’s questionnaire asks: “Are you SOC 2 certified and GDPR compliant?” Which reply is best?',
            options: [
                'We have a SOC 2 Type II report covering Security and Availability for the last 12 months, available under NDA with a bridge letter. For GDPR we act as your processor: here is our DPA, our sub-processor list, and how we handle access requests and breach notice',
                'Yes to both',
                'Yes. SOC 2 includes GDPR, so we are covered',
                'We are GDPR certified by the European Commission'
            ],
            a: 0,
            explain: 'The best reply corrects the wording without making a point of it, gives the exact report and scope, and replaces a vague compliance claim with the documents a buyer actually needs.'
        }
    ]
};
