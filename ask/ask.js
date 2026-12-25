/* Ask me: finds the closest prepared answer to a question, in the browser. No language model, no network, nothing stored.
   index.html loads this file when the section comes near. Every fact below is on the page or in the CV PDF; when one of them changes,
   change it here too. */
(function (root) {
'use strict';
const MAIL = 'aravindpradeep001@gmail.com', CV = 'Aravind_Pradeep_AI_Engineer.pdf', GH = 'https://github.com/axon011/';

/* one topic: id, the question it answers, the answer, links [text, address], what to ask next, other wordings (some German).
   from: ids of page parts whose own text is the answer, so small projects never drift from the page */
const T = (id, q, a, links, next, ex) => ({ id, q, a, links, next, ex: ex.split('|') });
const ON = (id, q, from, link, next, ex, a) => ({ id, q, a, from, links: [link], next, ex: ex.split('|') });
const TOPICS = [
  T('start', 'When can you start?', 'Full-time from March 2027. I expect to finish my M.Sc. in February 2027.',
    [['Contact', '#contact'], ['M.Sc. dates', '#education']], ['where', 'roles'],
    'when are you available|start date|start in month|from month|earliest start date|availability|notice period|are you available now|can you start immediately|are you open to work|when can you join us|are you free|ab wann verfügbar|wann können sie anfangen|kündigungsfrist|eintrittsdatum|frühester eintrittstermin'),
  T('parttime', 'Can you work part-time or as an intern?', 'This page only covers full-time work from March 2027. For part-time, working student or internship questions, please email me.',
    [['Contact', '#contact']], ['start', 'roles'], 'part time|part time job|working student|working student position|hours a week|internship|freelance|contract work|werkstudent|praktikum|teilzeit|part time before march'),
  T('roles', 'What kind of role are you looking for?', 'AI, ML and LLM engineer roles across Germany, remote, hybrid or on-site.',
    [['Contact', '#contact']], ['start', 'where'], 'what job do you want|which position|positions you apply for|open position|what are you looking for|desired role|positions you are targeting|positions you are applying for|target role|kind of job|welche stelle suchen sie'),
  T('where', 'Where can you work?', 'Across Germany: remote, hybrid or on-site. I am based in Cottbus and open to relocate.',
    [['Contact', '#contact']], ['start', 'languages'],
    'where do you live|where are you based|location|which city|would you relocate|willing to move to berlin|move to munich|remote work|open to remote work|work from home|hybrid|on site|come to the office|how many days in the office|wo wohnen sie|umzug|homeoffice|umzugsbereit'),
  T('perinet', 'What did you do at Perinet?', 'I was an AI Engineer there from July 2024 to May 2026. I built Python and Go services that connect LLM workflows to live MQTT data streams, led the containerization of the AI platform, and owned RAG evaluation and model benchmarking. I also co-developed a voice-assistant demo for their edge computing platform.',
    [['Perinet, in full', '#perinet'], ['Longer version in the CV', CV]], ['production', 'rag'],
    'perinet|work at perinet|your role at perinet|industrial iot|iot experience|voice assistant demo|last job|responsibilities at perinet|previous job|previous employer|chatbot at perinet|was haben sie bei perinet gemacht|aufgaben bei perinet'),
  T('now', 'What do you do now?', 'Since June 2026 I am Technical Lead & AI Engineer at a pre-seed startup that builds a second-hand fashion marketplace. I own system design, AI vendor selection and cost planning, and plan tasks for myself and the team.',
    [['Current role', '#now']], ['lead', 'trust'],
    'current job|are you currently employed|are you employed|was machst du aktuell|current role|current position|current employer|startup|where do you work now|technical lead role|tech lead|what are you working on|fashion marketplace|aktuelle position|was machen sie jetzt|jetziger job'),
  T('trust', 'What have you designed at the startup?', 'An AI trust pipeline for listings: a signals record per listing, a versioned rules engine, a seller-risk scorecard and a human review queue. Models only add signals. A person makes every rejection. I also costed the AI stack at about €1,580 a month for 10,000 listings.',
    [['Current role', '#now']], ['now', 'lead'], 'trust pipeline|who rejects a listing|reject listings|seller risk|catch bad sellers|marketplace listings|fraud detection|fraud checks|human in the loop|rules engine|system design experience|cost planning|cost of the ai stack|architecture design'),
  T('lead', 'Have you led a team?', 'At the startup I own the technical side and plan tasks for myself and the team. At Perinet I led the containerization of the AI platform. The page does not say how big the teams were, so please ask me.',
    [['Current role', '#now'], ['Perinet', '#perinet']], ['now', 'perinet'], 'leadership experience|team lead|people management|managed people|how big was your team|teamwork|work in a team|mentoring|führungserfahrung|teamleitung|agile scrum'),
  T('years', 'How much experience do you have?', 'Nearly 3 years of professional software experience: AI Engineer at Perinet (July 2024 to May 2026), Technical Lead & AI Engineer at a pre-seed startup since June 2026, and Software Engineer Trainee at Cognizant in India (October 2021 to May 2022).',
    [['Where I worked', '#experience']], ['perinet', 'now'],
    'years of experience|how many years|work experience|work history|are you junior or senior|seniority level|professional experience|where have you worked|career so far|previous employers|berufserfahrung|wie viele jahre erfahrung|lebenslauf stationen'),
  T('cognizant', 'What did you do at Cognizant?', 'I was a Software Engineer Trainee there from October 2021 to May 2022, in India. I worked on enterprise banking apps (COBOL, JCL, DB2) in agile sprints.',
    [['Cognizant', '#cognizant']], ['years', 'perinet'], 'cognizant|work in india|indian it company|first job|cobol|mainframe|banking software|db2'),
  T('strong', 'What is your strongest project?', 'The one with the most proof here is my search project. Combining keywords and meaning, it scored 0.690 (nDCG@10) on 300 public science questions. Keywords alone scored 0.652. It is one run on one dataset and the error ranges overlap, so I would not call it settled.',
    [['Results and limits', '#p-rag'], ['Code', GH + 'rag-eval-system']], ['paper', 'limits'],
    'best project|best thing you built|strongest work|favourite project|most impressive project|project you are proud of|main project|biggest achievement|greatest success|show me proof|evidence|bestes projekt|stärkstes projekt|wichtigstes projekt|größter erfolg'),
  T('projects', 'Which projects can I see here?', 'Eleven. The large ones are the RAG Evaluation System, Deutsch-Tutor, LLM Gateway and a Multi-Agent Research Pipeline. Seven smaller ones follow: Wind-Farm Installation Planner, GraphRAG Studio, GraphRAG Agent, Resume Tailor, Multilingual News NLP Pipeline, JD Extractor and LLMOps Observability Dashboard.',
    [['Large projects', '#projects'], ['Smaller projects', '#smaller']], ['strong', 'tutor'], 'projects|portfolio|list of projects|what have you built|side projects|personal projects|what did you build|welche projekte|projekte gemacht|projekte'),
  T('rag', 'What is your RAG experience?', 'At Perinet I owned RAG evaluation, comparing retrieval speed with generation quality. On my own I built the RAG Evaluation System: hybrid search scored 0.690 (nDCG@10) on 300 public questions, and a small model then judged 38 of 50 claims correctly. GraphRAG Studio and GraphRAG Agent answer from a knowledge graph.',
    [['RAG Evaluation System', '#p-rag'], ['Perinet', '#perinet']], ['evals', 'agents'],
    'rag|retrieval augmented generation|rag pipeline|vector database|semantic search|search project|hybrid search|embeddings|rag evaluation system|nDCG score|information retrieval|rag erfahrung|bm25'),
  T('evals', 'How do you test AI systems?', 'I measure against public data and publish the misses. My search project reports 95% intervals on 300 questions, shows all 50 answers of a small model, wrong ones included, and CI fails if BM25 or hybrid search drops by more than 0.01. One gap: the 0.85 faithfulness score rests on one model as judge, with no human check.',
    [['The 50 answers', '#explore'], ['Results and limits', '#more-rag']], ['limits', 'rag'], 'evaluation|how do you evaluate models|evaluate the quality of an llm application|answer quality|quality|llm evaluation|quality assurance|unit tests|do you write tests|do you test your code|testing|regression test|hallucinations|benchmarking|llm as judge|how do you measure quality|llm testen'),
  T('limits', 'What are the limits of your projects?', 'Each large project has a part called "Where it breaks". Examples: the search result is one run on one dataset, the German corrector has no measured accuracy yet, and no public client uses the LLM Gateway yet.',
    [['Search limits', '#more-rag'], ['Tutor limits', '#more-tutor'], ['Gateway limits', '#more-gateway']], ['evals', 'strong'], 'limitations|where does your work fall short|weaknesses of your projects|weaknesses of the things you built|where does it break|what does not work|weak points of your projects|known issues|drawbacks'),
  T('agents', 'Have you built AI agents?', 'Yes. Four agents plan, search, write and check a research brief, built with LangGraph and CrewAI. The median time per brief fell from 240 to 44 seconds and the cost from USD 0.63 to 0.17, partly because it now plans 3 questions instead of 5.',
    [['Multi-Agent Research Pipeline', '#more-work'], ['Code', GH + 'multi-agent-pipeline']], ['rag', 'mcp'], 'agents|ai agents|agentic ai|agentic workflows|multi agent|agent orchestration|research pipeline|research brief|planner researcher writer critic|ki agenten'),
  T('mcp', 'Have you built an MCP server?', 'Yes, my CV lists one. The Job-Search Toolkit has an MCP server with four read-only tools, next to a command line tool that uses the same code. It has 298 offline tests in CI.',
    [['CV (PDF)', CV]], ['agents', 'projects'], 'mcp|model context protocol|mcp server|job search toolkit|function calling|tool calling'),
  T('llm', 'What have you done with LLMs?', 'At Perinet I built services that connect LLM workflows to live MQTT data. On my own: search with measured answers, a four-agent pipeline, a gateway that logs the price of each call, a live German tutor and a fine-tuned small model.',
    [['My projects', '#projects'], ['Perinet', '#perinet']], ['rag', 'agents'], 'llm experience|large language models|generative ai|genai|llm applications|prompt engineering|openai api|chatgpt experience|language models|erfahrung mit llms|künstliche intelligenz erfahrung|ai experience'),
  ON('gateway', 'What is the LLM Gateway?', ['p-gateway'], ['LLM Gateway', '#p-gateway'], ['llmops', 'limits'], 'gateway|llm gateway|llm proxy|cost per call|token costs|price of ai calls|cost tracking'),
  T('tutor', 'Is there something I can try live?', 'Yes. Deutsch-Tutor is live at tutor.aravindpradee.me. You write German, it answers, marks your exact mistakes and turns them into drills. A formula, not an LLM, picks what comes next.',
    [['Open the live app', 'https://tutor.aravindpradee.me'], ['How it works', '#p-tutor']], ['languages', 'projects'], 'live demo|demo|try a demo|deutsch tutor|german tutor|german learning app|can i try it|deployed app|try your app|language learning app|which project is live'),
  T('production', 'Have you shipped to production?', 'Yes. According to my CV, the Python and Go services I built at Perinet were released to production through GitHub Actions and GitLab CI/CD. Of my own projects, Deutsch-Tutor is a live app.',
    [['CV (PDF)', CV], ['Perinet', '#perinet'], ['Deutsch-Tutor', '#p-tutor']], ['perinet', 'stack'], 'production experience|production systems|deployed to production|real users|mlops|devops|backend experience|deployment experience|did you only do research|ci cd experience|software engineering experience|produktiv eingesetzt'),
  T('stack', 'What is your tech stack?', 'Mostly Python and FastAPI on the backend, with Go at Perinet and TypeScript for web apps. For AI: LangGraph, RAG, Qdrant and PyTorch. For running it: Docker, Kubernetes, GitHub Actions and GitLab CI/CD. Ask me about one tool and I will tell you where it shows up.',
    [['What I use', '#skills']], ['production', 'llm'], 'skills|tech stack|technologies|which tools do you use|programming languages|coding languages|technical skills|frameworks|programming languages and frameworks|what can you do|kenntnisse|programmiersprachen|welche technologien|fähigkeiten'),
  T('cloud', 'Do you have cloud experience (AWS, Azure, Google Cloud)?', 'None of the projects on this page runs on AWS, Azure or Google Cloud. What I can show is Docker, Kubernetes and CI/CD at Perinet.',
    [['Perinet', '#perinet']], ['production', 'stack'], 'cloud|cloud experience|cloud platforms|cloud erfahrung'),
  T('paper', 'What is your paper about?', 'It asks how much work a vision model can skip. Fusion merges look-alike pieces of an image, stops once the model is sure enough, and drops low-value pieces. On ImageNet-1k with DeiT-S it saves 31.8% of the compute and loses 0.09 points of accuracy. I am first author and it was presented at DSD 2026 in Krakow.',
    [['The paper', '#publications'], ['arXiv', 'https://arxiv.org/abs/2607.02612'], ['Try the model', '#demo']], ['energy', 'thesis'],
    'paper|publication|research paper|have you published|fusion|arxiv|first author|dsd conference|research|scientific work|vision transformer|vit paper|conference talk|imagenet result|paper results|summarise your publication|veröffentlichung|forschung|worum geht es im paper'),
  T('authors', 'Who wrote the paper with you?', 'Samira Nazari, Mahdi Taheri and Christian Herglotz. I am the first author.',
    [['The paper', '#publications'], ['arXiv', 'https://arxiv.org/abs/2607.02612']], ['paper', 'thesis'], 'coauthors|co authors|who wrote the paper|other authors|who did you write it with'),
  T('energy', 'Is the 48% energy saving measured?', 'No. It is an estimate calculated from the FLOPs, not measured on a meter. It belongs to the power-save setting, which saves 40.1% of the compute and loses 0.70 points of accuracy.',
    [['Both settings', '#publications'], ['arXiv', 'https://arxiv.org/abs/2607.02612']], ['paper', 'fusion'], '48% measured|48 percent|energy saving|energy measured|how much did you reduce gpu energy|energy reduction|inference energy|power save setting|power consumption|energy estimate|did you measure energy on hardware|energie gemessen'),
  T('fusion', 'How does Fusion work?', 'In three steps, one after the other. It merges similar image pieces in the first half of the network, stops early once it is confident enough, and prunes low-value pieces in the last layers. Order matters: run in parallel, pruning and early exit cost 1.62 points of accuracy. Run in sequence, they get 1.58 of those back.',
    [['The three steps', '#paper-more'], ['Code and checkpoint', GH + 'fusion-vit']], ['paper', 'energy'], 'how does fusion work|token merging|early exit|token pruning|explain the method|why does the order matter|explain fusion|three steps'),
  T('thesis', 'What is your thesis about?', 'Content-aware Vision Transformer optimisation for edge inference, at BTU Cottbus. I expect to finish in February 2027.',
    [['M.Sc. entry', '#education'], ['The paper', '#publications']], ['paper', 'degree'], 'thesis|master thesis|topic of your master thesis|thesis topic|masterarbeit|thema der masterarbeit|abschlussarbeit'),
  T('degree', 'What did you study?', 'M.Sc. Artificial Intelligence at BTU Cottbus since October 2022, expected February 2027. Before that, a Bachelor of Computer Applications (BCA) at BVM Holy Cross College in Kottayam, 2018 to 2021.',
    [['Where I studied', '#education']], ['thesis', 'paper'], 'education|degree|university|masters degree|bachelor degree|bachelor|bca|qualifications|academic background|btu cottbus|have you finished your degree|are you still a student|when do you graduate|studium|abschluss|studiert|ausbildung|graduation'),
  T('languages', 'Which languages do you speak?', 'English C1, German B1, Malayalam native.',
    [['Languages', '#skills']], ['tutor', 'where'], 'languages|spoken languages|german level|do you speak german|how good is your german|english level|native language|mother tongue|muttersprache|french|hindi|spanish|fluent in german|can you work in german|german b1|german c1|b2|sprechen sie deutsch|deutschkenntnisse|sprachen|sprachkenntnisse|wie gut ist ihr deutsch|englisch'),
  T('contact', 'How do I reach you?', 'Email works best: ' + MAIL + '. I am also on LinkedIn.',
    [['Write an email', 'mailto:' + MAIL], ['LinkedIn', 'https://linkedin.com/in/aravind-pradeepmadathinal']], ['start', 'cv'], 'contact|email address|email|per email erreichen|how can i contact you|get in touch|linkedin|hire you|schedule an interview|invite you to an interview|book a call|can we talk|kontakt|wie erreiche ich sie|vorstellungsgespräch|email adresse'),
  T('cv', 'Can I have your CV?', 'Yes, here it is as a PDF. It has more detail on Perinet than this page.',
    [['CV (PDF)', CV]], ['contact', 'years'], 'cv|resume|download cv|curriculum vitae|lebenslauf|send me your resume|bewerbungsunterlagen'),
  T('github', 'Where is your code?', 'On GitHub. The projects on this page link to their repositories.',
    [['GitHub', 'https://github.com/axon011']], ['projects', 'evals'], 'github|github link|source code|repositories|can i see your code|open source|code samples|repo'),
  T('about', 'Who are you?', 'Aravind Pradeep, AI engineer in Cottbus, Germany. I build search, agents and LLM backends in Python. I was at Perinet from 2024 to 2026 and am now Technical Lead & AI Engineer at a pre-seed startup.',
    [['Top of the page', '#top'], ['Where I worked', '#experience']], ['strong', 'start'], 'who are you|tell me about yourself|introduce yourself|summary|your background|elevator pitch|who is aravind|about you|erzählen sie von sich|wer sind sie|stellen sie sich vor'),
  T('vision', 'What have you done besides LLMs?', 'My paper is on Vision Transformers. At Perinet I co-developed an edge demo with MobileNet-SSD person detection on TensorFlow Lite. I also built a scheduler for a wind farm and a speech and text pipeline for German news.',
    [['The paper', '#publications'], ['Perinet', '#perinet'], ['Smaller projects', '#smaller']], ['paper', 'wind'], 'computer vision|machine learning experience|deep learning|besides llms|edge ai|neural networks|classical ml|data science|ml experience|image recognition|bildverarbeitung'),
  T('edge', 'Have you worked with edge devices?', 'Yes, at Perinet. I co-developed a voice-assistant demo for their edge computing platform, with person detection on TensorFlow Lite and a Coral USB Accelerator. My CV also lists a chatbot running on ARMv7 hardware. My thesis is about edge inference too.',
    [['Perinet', '#perinet'], ['CV (PDF)', CV], ['Thesis', '#education']], ['perinet', 'thesis'], 'edge devices|embedded devices|embedded systems|embedded experience|edge computing|raspberry pi|arm hardware|coral|hardware experience|eingebettete systeme|embedded'),
  T('frontend', 'Do you do frontend work?', 'Yes, for my own apps. Deutsch-Tutor is a live web app in Next.js and TypeScript, and the observability dashboard has a React front end.',
    [['Deutsch-Tutor', '#more-tutor'], ['Dashboard', '#p-llmops'], ['What I use', '#skills']], ['tutor', 'stack'], 'frontend|front end|full stack|fullstack|web development|ui development|web apps'),
  T('models', 'Which LLMs have you used?', 'On this page: gpt-oss behind the LLM Gateway, Llama 3.2 3B in the search project and GraphRAG Studio, and Qwen2-0.5B for fine-tuning. My CV also lists OpenAI, Claude, Gemini and DeepSeek.',
    [['LLM Gateway', '#p-gateway'], ['JD Extractor', '#p-jd'], ['CV (PDF)', CV]], ['llm', 'jd'], 'which llms have you used|which models have you worked with|which llm do you use|llama|qwen|deepseek|mistral|open source models|welche modelle|welche llms'),
  ON('wind', 'What is the wind-farm planner?', ['p-wind'], ['Wind-Farm Installation Planner', '#p-wind'], ['projects', 'vision'], 'wind farm|wind farm planner|scheduler|optimisation project|turbines|scheduling|windpark'),
  ON('studio', 'What is GraphRAG Studio?', ['p-studio'], ['GraphRAG Studio', '#p-studio'], ['gagent', 'rag'], 'graphrag studio|knowledge graph|graph visualisation|graph database|graphrag'),
  ON('gagent', 'What does the GraphRAG Agent do?', ['p-gagent'], ['GraphRAG Agent', '#p-gagent'], ['studio', 'rag'], 'graphrag agent|multi hop questions|answers across several documents'),
  ON('resume', 'What is Resume Tailor?', ['p-resume'], ['Resume Tailor', '#p-resume'], ['projects', 'evals'], 'resume tailor|resume generator|cover letter tool|latex resume tool'),
  ON('news', 'What is the news pipeline?', ['p-news'], ['Multilingual News NLP Pipeline', '#p-news'], ['jd', 'vision'], 'news pipeline|multilingual news|nlp experience|natural language processing|speech recognition|named entity recognition|german speech'),
  ON('jd', 'Have you fine-tuned a model?', ['p-jd'], ['JD Extractor', '#p-jd'], ['news', 'llm'], 'fine tuning|fine tuned model|jd extractor|job description extractor|train a model|trained your own model|small language model|json extraction', 'Yes, for my JD Extractor.'),
  ON('llmops', 'What is the observability dashboard?', ['p-llmops'], ['LLMOps Observability Dashboard', '#p-llmops'], ['gateway', 'evals'], 'llmops|observability|observability dashboard|monitoring|mlops and monitoring|tracing|latency dashboard|llmops dashboard'),
  T('bot', 'Am I talking to an AI?', 'No. These are prepared answers. A small search in your browser compares your question with the ones I prepared and shows the closest answer. Nothing you type is sent anywhere.',
    [['See its source', GH + 'axon011.github.io']], ['strong', 'contact'], 'are you a bot|are you chatgpt|are you an ai|are you real|is this an ai chat|how does this work|do you store my questions|store what i type|is this private|who writes the answers|datenschutz|bist du ein bot'),
  T('hello', 'Hello', 'Hello. Pick a question, or type your own.', [], ['strong', 'start'], 'hello|hi|hey|good morning|hallo|guten tag|moin'),
  T('thanks', 'Thank you', 'You are welcome. If something is missing, email me.', [['Contact', '#contact']], ['contact', 'cv'], 'thanks|thank you|great|perfect|bye|danke|vielen dank|tschüss'),
];

/* asked before any scoring: things this page does not answer on purpose, and facts a near match could get wrong */
const no = (id, q, a, re) => ({ id, q, a, re, links: [['Write an email', 'mailto:' + MAIL]], next: [] });
const GUARDS = [
  no('salary', 'Salary', 'Let us talk about salary directly. Please email me.', /\b(salar(y|ies)|sallary|salery|gehalts?\w*|compensation|wages?|pay ?check|(your|desired|expected|minimum) pay|(day|daily|hourly) rate|earn(ing|ings)?|verdien\w*|stundensatz|lohn|how much (do|would|are|will) you (want|cost|expect|charge|make)|ctc|what do you (cost|charge))\b/),
  no('visa', 'Visa and work permit', 'I do not cover visa or work permit questions here. Please email me.', /\b(visas?|vis[ua]m|work(ing)? permit|permit|sponsor\w*|blue ?card|blaue karte|residence|aufenthalts?\w*|arbeitserlaubnis|citizen(ship)?|nationality|staatsangehörigkeit|passport|right to work|(allowed|eligible|legally|authori[sz]ed) (able )?(to )?work|work authori[sz]ation|eu citizen|eu[- ]bürger\w*|immigration)\b/),
  no('phone', 'Phone number', 'There is no phone number here. Please email me.', /\b(phone|telephone|telefon\w*|mobile number|cell ?phone|handynummer|whats ?app|call you (at|on)|your number)\b/),
  no('name', 'Name of the startup', 'I do not name the startup here. It is a pre-seed startup in Germany that builds a second-hand fashion marketplace. For more, please email me.', /\b(name\w*|called|which|what|wie heißt|welches) (is |of |the |your |das |ist |of the |company |current )*(startup|start-up|start up|marketplace)( called| name)?\b(?! (do|build|make))|\bstart-?up'?s? name\b/),
  no('private', 'Grades', 'My grades are not on this page or in my CV, so please email me about them. I study for an M.Sc. in Artificial Intelligence at BTU Cottbus, expected February 2027, and have a Bachelor of Computer Applications (BCA).', /\b(grades?|gpa|noten?|abschlussnote|notendurchschnitt)\b/),
  no('private', 'Not covered here', 'That is not on this page or in my CV, so I have no answer for you here. Please email me.', /\b(leave|leaving|left|quit|quitting|fired|laid off|resign\w*|weakness\w*|schwäche\w*|hobb(y|ies)|free time|freizeit|how old|your age|wie alt|married|verheiratet|children|kids|girlfriend|wife|religio\w*|references?|referenzen|(biggest|greatest|worst) (mistake|failure)|größte[rn]? (fehler|misserfolg)|birthday|born|geburt\w*|why should (we|i) hire|why (us|our)|other (offers|applications|interviews)|criminal|driv(er|ing)\w* licen[cs]e|führerschein|politic\w*|disabilit\w*|sick)\b/),
];
const HOURS = /\b(werkstud\w*|working student|part[- ]?time|teilzeit|intern|internship|praktik\w*)\b/;
const CLOUD = /\b(aws|amazon web services|azure|gcp|google cloud|bedrock|sagemaker|ec2|s3|vertex ai|lambda functions?)\b/;

const BOT = /\b(is this|are you|am i (talking|speaking|chatting) (to|with)|bist du|sind sie|is it) (really |just |actually )?(an? |the |ein |eine )?(real |echter? )?(ai|ki|bot|chat ?bot|chatgpt|gpt|llm|robot|roboter|human|person|mensch|computer|machine|claude|language model)\b(?! (engineer|developer|ingenieur))/;

/* tools people ask for that are in neither list, and tools only the CV names (both checked against the CV PDF, 2026-12-25) */
const OTHER = /(^|[^a-z])(java|c\+\+|c#|\.net|rust|php|ruby|scala|kotlin|swift|matlab|sap|abap|salesforce|spark|pyspark|hadoop|snowflake|databricks|power ?bi|tableau|terraform|ansible|angular|vue|django|flask|spring boot|airflow|kafka)(?![a-z])/i;
const CV_TOOLS = /(^|[^a-z])(javascript|scikit-?learn|sklearn|hugging ?face|elasticsearch|opensearch|openvpn|recharts|nosql)(?![a-z])/i;
const NOT_LISTED = { ...no('none', 'Not in my skills', 'That is not in my skills, neither on this page nor in my CV. If the role needs it, please email me.') };
const IN_CV = { ...no('cvtool', 'In my CV only', 'My CV lists it under skills, but no project or job on this page shows it. Please ask me by email.'), links: [['CV (PDF)', CV], ['Write an email', 'mailto:' + MAIL]] };

/* ---------- words ---------- */
const STOP = new Set(('a an the is are was were be been am do does did doing i me my we our us it its this that these those there here to of in on at for with by from as or and but if so than then ' +
  'you your yours he him his aravind aravinds pradeep please tell show give say let could would should can will may might must has have had having got get what which whats how when any some all just really very much also ' +
  'about into over up out like one ever yet still know use used using done maybe also more most other someone something somebody anything thing things piece kind sort bit short quick quickly currently actually exactly hands walk through give look looking see consider regarding concerning after run running services service only overview mean need someone ' +
  'u ur r se hav wat wen wich pls thx hey ok okay yes no not whether between of is im ive id youre hows whos wheres while ' +
  'ich sie du ihr ihre ihren ihnen dein deine deiner deinem deinen dich dir euch ihrer ihrem kannst hattest warst würdest möchten der die das den dem des ein eine einen einer ist sind war haben hat hast habe kann können könnten und oder mit für im bei von zu zum als auf was wie wo wann wer welche welcher welches es gibt mir mich uns schon mal bitte geht viel viele sich dieser diese dieses man nach am vom beim noch worum darum in ab wären wäre würden').split(' '));
/* phrases first, then single words. Both sides end up as the same word */
const PHRASE = [['which llms', 'whichmodel'], ['which llm', 'whichmodel'], ['which models', 'whichmodel'], ['which language models', 'whichmodel'], ['welche llms', 'whichmodel'], ['welche modelle', 'whichmodel'], ['proud of', 'best'], ['machine learning', 'ml'], ['deep learning', 'ml'], ['large language model', 'llm'], ['large language models', 'llm'], ['language models', 'llm'], ['language model', 'llm'], ['generative ai', 'llm'], ['gen ai', 'llm'], ['fine tuning', 'finetune'], ['fine tune', 'finetune'], ['fine tuned', 'finetune'], ['fine tuned', 'finetune'],
  ['wind farm', 'windfarm'], ['wind park', 'windfarm'], ['part time', 'parttime'], ['full time', 'fulltime'], ['on site', 'onsite'], ['home office', 'remote'], ['work from home', 'remote'], ['curriculum vitae', 'cv'], ['cover letter', 'coverletter'], ['e mail', 'email'], ['open source', 'github'], ['get in touch', 'contact'],
  ['tech stack', 'stack'], ['multi agent', 'agent'], ['graph rag', 'graphrag'], ['working student', 'workingstudent'], ['computer vision', 'vision'], ['who are you', 'whoareyou'], ['wer sind sie', 'whoareyou'], ['are you an', 'areyou'], ['are you a', 'areyou'], ['bist du', 'areyou'], ['thank you', 'thanks'], ['vielen dank', 'thanks'], ['good morning', 'hello'], ['guten tag', 'hello'],
  ['job description', 'jd'], ['ci cd', 'cicd'], ['power save', 'powersave'], ['48 percent', '48'], ['48 prozent', '48'], ['how long', 'years'], ['how many years', 'years'], ['how much experience', 'years'], ['wie viele', 'howmany'], ['how many', 'howmany'], ['how much', 'howmany'], ['how many years', 'years'], ['wie lange', 'years'], ['wie viele jahre', 'years'], ['how big', 'size'], ['about you', 'yourself'], ['about yourself', 'yourself'], ['von sich', 'yourself']];
const SAME = {};
('available:availability,free,verfügbar,verfügbarkeit,frei|start:begin,join,starting,commence,onboard,anfangen,starten,beginnen,eintrittsdatum,eintrittstermin,einsteigen,anfang|soon:immediately,sofort,asap|relocate:move,moving,relocation,relocating,umzug,umziehen,umzugsbereit|remote:wfh,homeoffice,remotely|live:living,lives,based,wohnen,wohnst|' +
 'job:jobs,position,positions,role,roles,stelle,employer,employers,arbeitgeber,company,companies|work:worked,working,works,arbeiten,arbeit,gearbeitet,career|current:currently,now,present,aktuell,aktuelle,jetzt,jetziger,momentan,latest|previous:last,past,former,before,letzte,letzten|' +
 'experience:experiences,experienced,erfahrung,erfahrungen,berufserfahrung|years:year,jahre|seniority:junior,senior|project:projects,projekt,projekte|best:strongest,favourite,favorite,impressive,proud,greatest,biggest,main,top,bestes,stärkstes,wichtigstes,größter,strong|proof:prove,evidence,beweis|built:build,building,created,create,made,make,developed,develop,gebaut,entwickelt|' +
 'paper:papers,publication,publications,published,publish,veröffentlichung,arxiv|research:researching,forschung,scientific|energy:energie,electricity,strom|measured:measure,measuring,measurement,gemessen,metered|estimate:estimated,estimates,geschätzt|thesis:masterarbeit,abschlussarbeit,dissertation|' +
 'degree:degrees,studium,abschluss,studiert,study,studied,studying,studies,education,ausbildung,qualifications,qualification|university:uni,college,universität,school,hochschule|master:masters,msc|bachelor:bachelors,bsc,bca|graduate:graduation,graduating,graduated,finish,finished|' +
 'languages:language,sprachen,sprache,sprachkenntnisse|german:deutsch,deutschkenntnisse|english:englisch|speak:speaking,sprechen,sprichst,fluent,fluently|email:mail,emails,adresse,address|contact:reach,kontakt,erreiche,erreichen,kontaktieren|interview:interviews,vorstellungsgespräch|cv:resume,resumé,résumé,lebenslauf,bewerbungsunterlagen|' +
 'skills:skill,kenntnisse,fähigkeiten,tools,tool,technologies,technology,technologien,frameworks,framework,stack|programming:programmiersprachen,coding|agent:agents,agentic,multiagent,agenten|llm:llms,genai,chatgpt,gpt,openai,claude,gemini|ai:ki,künstliche|ml:dl|test:tests,testing,tested,testen|evaluation:evaluate,evaluating,evals,eval,evaluations,benchmark,benchmarks,benchmarking|' +
 'limits:limitations,limitation,limit,breaks,break,drawbacks,issues,grenzen|production:prod,productive,produktiv|deployed:deploy,deployment,shipped,ship,shipping,released|demo:demos,try,ausprobieren|github:git,repository,repositories,repo,repos|code:codes|lead:led,leading,leadership,leader,manage,managed,managing,management,führungserfahrung,teamleitung|team:teams,teamwork,people|size:big,large|' +
 'office:büro,onsite|finetune:finetuning,finetuned,trained,train,training,qlora|windfarm:windpark,turbines,turbine|parttime:teilzeit|internship:intern,praktikum,praktikant|workingstudent:werkstudent|hello:hi,hey,hallo,moin,servus,hola|thanks:danke,thx,cheers,bye,tschüss|bot:chatbot,robot|private:privacy,datenschutz|store:save,stored,speichern|' +
 'costs:cost,price,prices,kosten,pricing|observability:monitoring,tracing|speech:voice,audio|vision:image,images,bildverarbeitung|month:january,february,march,april,june,july,august,september,october,november,december,januar,februar,märz,mai,juni,juli,oktober,dezember,spring,summer,frühjahr,sommer|yourself:background,summary,introduce,introduction|topic:about,thema|mainframe:cobol,jcl,db2|transformer:transformers,vit')
  .split('|').forEach(g => { const [k, v] = g.split(':'); v.split(',').forEach(w => { if (w) SAME[w] = k }) });
delete SAME.about;

const bare = s => String(s).toLowerCase().replace(/['’`]/g, '').replace(/[^a-z0-9äöüßé+#%]+/g, ' ').replace(/(\d)%/g, '$1 ').trim();
const clean = s => { s = ' ' + bare(s) + ' '; PHRASE.forEach(([a, b]) => { s = s.split(' ' + a + ' ').join(' ' + b + ' ') }); return s.replace(/ +/g, ' ').trim() };
const stem = w => w.length > 4 && /[^s]s$/.test(w) ? w.slice(0, -1) : w;
const norm = w => stem(SAME[w] || w);
/* edit distance with swapped neighbours, stops counting above max */
function off(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9;
  let p = null, q = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const r = [i];
    for (let j = 1; j <= b.length; j++) { r[j] = Math.min(q[j] + 1, r[j - 1] + 1, q[j - 1] + (a[i - 1] !== b[j - 1])); if (p && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p[j - 2] + 1) }
    if (Math.min(...r) > max) return 9; p = q; q = r }
  return q[b.length];
}

/* ---------- matching: BM25 against every prepared wording ---------- */
const docs = [], df = {}, words = new Set(Object.keys(SAME));
Object.values(SAME).forEach(w => words.add(w)); PHRASE.forEach(p => p.forEach(e => e.split(' ').forEach(w => w && words.add(w))));
TOPICS.forEach(t => [t.q, ...t.ex].forEach(e => { clean(e).split(' ').forEach(w => words.add(w)); const s = new Set(clean(e).split(' ').filter(w => !STOP.has(w)).map(norm)); if (!s.size) return; s.forEach(w => df[w] = (df[w] || 0) + 1); docs.push({ t, s }) }));
const avg = docs.reduce((n, d) => n + d.s.size, 0) / docs.length, idf = w => Math.log(1 + (docs.length - (df[w] || 0) + .5) / ((df[w] || 0) + .5));
const bm25 = (q, d) => { let s = 0; q.forEach(w => { if (d.s.has(w)) s += idf(w) * 2.2 / (1 + 1.2 * (.25 + .75 * d.s.size / avg)) }); return s };
docs.forEach(d => d.full = bm25([...d.s], d));
let names = '';      // tool names on the page are never repaired into something else
const fix = w => { if (names.includes(' ' + w + ' ') || words.has(w) || STOP.has(w) || w.length < 4 || /\d/.test(w)) return w; const max = w.length > 7 ? 2 : 1; let best = w, bd = max + 1;
  if (w.length < 6) for (const v of STOP) if (v.length > 3 && v[0] === w[0] && off(w, v, 1) < 2) return v;
  if (w.length < 5) return w;
  words.forEach(v => { if (v.length < 4 || v[0] !== w[0] && w.length < 7) return; const d = off(w, v, max); if (d < bd) { bd = d; best = v } }); return best };

const byId = {}; TOPICS.forEach(t => byId[t.id] = t);
/* tools are looked up in the page itself: [{name, href, text}] and the skills list, so this never drifts */
const ALIAS = { k8s: 'Kubernetes', kubernets: 'Kubernetes', postgres: 'PostgreSQL', golang: 'Go', ts: 'TypeScript', nextjs: 'Next.js', 'next js': 'Next.js', reactjs: 'React', torch: 'PyTorch', tensorflow: 'TensorFlow Lite', tflite: 'TensorFlow Lite', gitlab: 'GitLab CI/CD', 'github actions': 'GitHub Actions', grpc: 'REST / gRPC', 'rest api': 'REST / gRPC', 'rest apis': 'REST / gRPC', qlora: 'QLoRA / PEFT', peft: 'QLoRA / PEFT', lora: 'QLoRA / PEFT', chroma: 'ChromaDB', 'object detection': 'object detection', 'vector database': 'Qdrant', 'vector databases': 'Qdrant', 'vector db': 'Qdrant' };
const FORMS = { SQL: ['SQL', 'PostgreSQL', 'SQLite'] };
const TOPICAL = /^(rag|graphrag|agentic ai|prompt engineering|structured outputs|tool use|llm-as-judge|hybrid retrieval|english|german|malayalam)/i;
const esc = s => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'), has = (s, w, f = 'i') => new RegExp('(^|[^a-z0-9])' + esc(w) + '(?![a-z0-9])', f).test(s);
function tools(raw, page) {
  const found = [], low = raw.toLowerCase(), add = k => { if (!found.includes(k) && page.skills.includes(k)) found.push(k) };
  page.skills.forEach(k => { if (TOPICAL.test(k)) return; if (k === 'Go' ? /(^|[^A-Za-z])Go(?![A-Za-z]| (to|on|ahead|back|for|through|over)\b)/.test(raw) && !/^go\b/i.test(raw.trim()) || /\bgo[- ](developer|engineer|dev|experience|erfahrung|backend|services|entwickler)\b/i.test(raw) || /\b(know|in|use|used|with|and|or) go\b[^a-z]*$/i.test(raw) : has(low, k.toLowerCase())) add(k) });
  Object.keys(ALIAS).forEach(a => { if (has(low, a)) add(ALIAS[a]) });
  if (!found.length) low.split(/[^a-z0-9.+#]+/).forEach(w => { if (w.length > 5 && !words.has(w)) page.skills.forEach(k => { if (k.length > 5 && off(w, k.toLowerCase(), 1) < 2) add(k) }) });
  return found.slice(0, 3);
}
function toolAnswer(names, page) {
  const links = [], say = names.map(n => {
    const forms = FORMS[n] || (n.split(/ ?\/ ?/).length > 1 && n !== 'GitLab CI/CD' ? [n, ...n.split(/ ?\/ ?/)] : [n]), at = page.places.filter(p => forms.some(f => has(p.text, f, f === 'Go' ? '' : 'i')));
    at.forEach(p => { const deep = p.deep && !forms.some(f => has(p.top, f, f === 'Go' ? '' : 'i')) ? p.deep : p.href; if (links.length < 4 && !links.some(l => l[0] === p.name)) links.push([p.name, deep]) });   // straight to the folded part when the tool is only named there
    const names = at.map(p => p.name); return at.length ? `You can see ${n} in my entries for ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' : ''}${names.at(-1)}.` : `${n} is in my skills list, but no project or job on this page shows it. Please ask me by email.` });
  return { kind: 'tool', id: 'tool', tools: names, q: 'Where have you used ' + names.join(', ') + '?', a: say.join(' '), links: links.length ? links : [['What I use', '#skills'], ['Write an email', 'mailto:' + MAIL]], next: [] };
}
const answer = (t, conf) => ({ kind: 'answer', conf, id: t.id, q: t.q, a: t.a, from: t.from, links: t.links, next: t.next });
const NONE = { kind: 'none', id: 'none', q: 'No prepared answer', a: 'I have no prepared answer for that. Try other words, or email me and I will answer it myself.', links: [['Write an email', 'mailto:' + MAIL], ['CV (PDF)', CV]], next: [] };

const COV = .4;      // share of the question's weight the matched wording must cover
function find(raw, page = { skills: [], places: [] }) {
  names = ' ' + page.skills.join(' ').toLowerCase() + ' ';
  const s = clean(bare(raw).split(' ').map(fix).join(' ')), low = ' ' + String(raw).toLowerCase().replace(/[’`]/g, "'").replace(/\b(what|who|how|where)'?s\b/g, '$1 is').replace(/[^a-z0-9äöüß'-]+/g, ' ') + ' '; if (!s) return NONE;
  for (const g of GUARDS) if (g.re.test(low) && !(g.id === 'private' && /project|built|system|model|build/.test(low))) return { ...answer(g), kind: 'guard' };
  if (BOT.test(low)) return answer(byId.bot, 1);
  if (HOURS.test(low)) return answer(byId.parttime, 1);
  if (CLOUD.test(low)) return { ...answer(byId.cloud), kind: 'guard' };
  const q = [...new Set(s.split(' ').filter(w => w && !STOP.has(w)).map(norm))], was = clean(raw).split(' ').map(norm), typo = new Set(q.filter(w => !was.includes(w)));   // a repaired word counts a little less
  const mass = q.reduce((n, w) => n + idf(w), 0), best = {};       // an unknown word weighs as much as the rarest known one
  docs.forEach(d => { const b = bm25(q, d); if (!b) return; const cov = q.reduce((n, w) => n + (d.s.has(w) ? idf(w) * (typo.has(w) ? .8 : 1) : 0), 0) / mass, c = b / d.full * (.3 + .7 * cov);
    if (!best[d.t.id] || c > best[d.t.id].c) best[d.t.id] = { t: d.t, d, c, cov } });
  const top = Object.values(best).sort((a, b) => b.c - a.c).slice(0, 3), [a, b] = top;
  const found = /\b(help|debug|fix|write|explain)\b/.test(low) ? [] : tools(String(raw), page);
  if (!found.length && OTHER.test(raw)) return { ...answer(NOT_LISTED), kind: 'none' };
  if (!found.length && CV_TOOLS.test(raw)) return { ...answer(IN_CV), kind: 'guard' };
  if (found.length && !(a && a.c > .8 && a.t.id !== 'stack')) return toolAnswer(found, page);
  /* a question for a number or a person needs an answer that was prepared for one */
  const asks = w => q.includes(w) && a && !a.d.s.has(w);
  if (a && !asks('howmany') && !asks('who') && (a.c >= .55 && a.cov >= COV || a.c >= .36 && a.cov >= .6 && a.c > 1.5 * (b ? b.c : 0))) return answer(a.t, a.c);
  const near = top.filter(t => t.c >= .2 && t.cov >= .3);
  if (near.length && a.c >= .27) return { kind: 'unsure', id: 'unsure', q: 'Not sure', a: 'I am not sure what you mean. Is it one of these? If not, I have no prepared answer, so please email me.', links: [['Write an email', 'mailto:' + MAIL]], next: near.map(t => t.t.id) };
  return NONE;
}

/* ---------- on the page ---------- */
function mount(sec, pose) {
  const doc = document, $ = s => sec.querySelector(s), el = (n, t, c) => { const e = doc.createElement(n); if (t) e.textContent = t; if (c) e.className = c; return e }, text = e => e.textContent.replace(/\s+/g, ' ').trim();
  const flat = e => [...e.querySelectorAll('h3,p,li,dt,dd,figcaption')].map(text).join(' '), place = (id, name) => { const e = doc.getElementById(id); if (!e) return; const d = e.querySelector('details.deep'), t = flat(e), low = d ? flat(d) : ''; return { name, href: '#' + id, text: t, top: d ? t.replace(low, '') : t, deep: d && '#' + d.id } };
  const page = { skills: [...doc.querySelectorAll('#skills dd')].flatMap(d => text(d).split(/,\s*/)),
    places: [['now', 'my current role'], ['perinet', 'Perinet'], ['p-rag', 'RAG Evaluation System'], ['p-tutor', 'Deutsch-Tutor'], ['p-gateway', 'LLM Gateway'], ['more-work', 'Multi-Agent Research Pipeline'], ['p-gagent', 'GraphRAG Agent'], ['p-resume', 'Resume Tailor'], ['p-news', 'Multilingual News NLP Pipeline'], ['p-jd', 'JD Extractor'], ['p-llmops', 'LLMOps Observability Dashboard']].map(a => place(...a)).filter(Boolean) };
  /* the answer of a small project is its own text on the page */
  const own = id => { const e = doc.getElementById(id), one = s => { const x = e.querySelector(s); return x ? text(x) : '' };
    return e.matches('.proj') ? [one('summary span') + '.', one('.d p')].join(' ') : e.matches('.wind') ? one('.n') + '. ' + [...e.querySelectorAll('.tell p')].slice(1, 3).map(text).join(' ') : one('.tell p') + ' ' + text(e.querySelectorAll('.tell .cap, .tell p')[2] || e.querySelector('.tell .cap')) };
  const Q = $('#ask-q'), A = $('#ask-a'), L = $('#ask-l'), N = $('#ask-n'), box = $('#ask-b'), input = $('input'); let used = false;
  function show(r) {
    Q.textContent = (r.conf < .8 ? 'The closest question I prepared: ' : '') + r.q;      // so a near match is visible as one
    A.textContent = [r.a, ...(r.from || []).map(own)].filter(Boolean).join(' ');
    L.replaceChildren(...r.links.map(([t, h]) => { const a = el('a', t); a.href = h; if (!/^(#|mailto)/.test(h)) { a.target = '_blank'; a.rel = 'noopener' } return a })); L.hidden = !r.links.length;
    N.replaceChildren(...(r.next || []).map(id => { const b = el('button', byId[id].q); b.type = 'button'; b.onclick = () => { pick(id); box.focus({ preventScroll: true }) }; return b })); N.hidden = !N.children.length;
    sec.querySelectorAll('#ask-list button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === r.id));
    pose(r.kind === 'none' || r.kind === 'unsure' || r.kind === 'guard' && r.id !== 'cloud' ? 'shrug' : 'tell');
    if (!used) { used = true; try { root.goatcounter.count({ path: 'ask-used', title: 'Ask me: used once', event: true }) } catch (e) { } }      // that it was used, never what was asked
    const v = box.getBoundingClientRect(), bar = 70; if (v.top < bar || v.bottom > innerHeight) box.scrollIntoView({ block: v.height > innerHeight - bar ? 'start' : 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  const pick = id => show(answer(byId[id]));
  sec.querySelectorAll('#ask-list a').forEach(a => { const b = el('button', a.textContent); b.type = 'button'; b.dataset.id = a.dataset.id; b.setAttribute('aria-pressed', false); b.onclick = () => pick(a.dataset.id); a.replaceWith(b) });
  return { typed() { if (!input.value.trim()) return input.focus(); if (matchMedia('(pointer:coarse)').matches) input.blur(); show(find(input.value, page)) }, pick, find: q => find(q, page) };
}
const Ask = { find, mount, TOPICS, GUARDS, OTHER, CV_TOOLS, MAIL, CV };
if (typeof module !== 'undefined') module.exports = Ask; else root.Ask = Ask;
})(typeof window === 'undefined' ? globalThis : window);
