export interface Lesson {
  id: string;
  title: string;
  definition: string;
  explanation: string;
  useCases: string[];
  syntax: string;
  codeExample: string;
  outputPreview: string;
  importantNotes: string[];
  commonMistakes: string[];
  bestPractices: string[];
  interviewQuestions: { question: string; answer: string }[];
  practiceExercise: {
    instruction: string;
    starterCode: string;
    hint: string;
    solution: string;
    validate: (code: string) => { success: boolean; message: string };
  };
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface ProgramCourse {
  id: string;
  title: string;
  description: string;
  category: 'HTML' | 'CSS' | 'JAVASCRIPT';
  modules: CourseModule[];
  finalProject: {
    title: string;
    prompt: string;
    instructions: string[];
    starterCode: string;
    solution: string;
    hint: string;
    requirements: string[];
  };
}

export const COURSES_CURRICULUM: ProgramCourse[] = [
  {
    id: "html-course",
    title: "HTML5 Web Architecture Certification",
    description: "Learn standard semantic structures of web document layouts, tables, interactive input forms, and accessibility hierarchies.",
    category: "HTML",
    modules: [
      {
        id: "html-basics",
        title: "HTML Basics Module",
        lessons: [
          {
            id: "html-what-is",
            title: "What is HTML?",
            definition: "HTML (HyperText Markup Language) is the standard markup language used to build the foundational structure of web pages.",
            explanation: "HTML organizes page elements like headings, text bodies, images, and links by wrapping standard text inside syntactic formatting units called tags. Browsers interpret these tags to render structural layouts visually without showing the syntax tags directly.",
            useCases: [
              "Creating standard website layout containers.",
              "Structuring editorial paragraphs and articles.",
              "Declaring digital business document structures."
            ],
            syntax: "<!-- Element structure -->\n<tagname>Structured Content</tagname>",
            codeExample: "<p>Welcome to the NextGen Internal Intern Portal!</p>",
            outputPreview: "Welcome to the NextGen Internal Intern Portal!",
            importantNotes: [
              "HTML files always require a .html extension.",
              "Most opening tags require a matching closed element tag (e.g. <p> and </p>)."
            ],
            commonMistakes: [
              "Forgetting to include slash lines in closing tag declarations.",
              "Overlapping tags in the wrong concentric sequence, like <b><i>Text</b></i>."
            ],
            bestPractices: [
              "Always enter tag variables in neat lowercase letters.",
              "Properly indent nested children elements inside parent nodes."
            ],
            interviewQuestions: [
              {
                question: "What is the difference between a block-level and inline element?",
                answer: "Block elements (like <div> or <p>) start on a new line and stretch the full width, whereas inline elements (like <span> or <a>) take only needed content width and sit beside each other."
              }
            ],
            practiceExercise: {
              instruction: "Create a paragraph tag with 'Hello World!' to initialize your HTML workbook.",
              starterCode: "<!-- Write your paragraph below this line -->\n",
              hint: "Use <p> and </p> enclosing the text 'Hello World!' exactly.",
              solution: "<p>Hello World!</p>",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("<p>helloworld!</p>")) {
                  return { success: true, message: "Excellent! Paragraph node successfully initialised." };
                }
                return { success: false, message: "Code must contain <p>Hello World!</p> exactly." };
              }
            }
          },
          {
            id: "html-structure",
            title: "HTML Document Structure",
            definition: "The core boilerplate container structure that all compliant HTML documents must follow to load cleanly in modern web viewports.",
            explanation: "Every valid HTML page template requires a systematic surrounding container block including doctype headers, high level html tags, internal metadata head blocks, and renderable body frames.",
            useCases: [
              "Configuring website title headers for browser tabs.",
              "Mapping layout constraints for international typography encoding.",
              "Binding viewport rules to organize screen scalability."
            ],
            syntax: "<!DOCTYPE html>\n<html>\n  <head>\n    <title>Title</title>\n  </head>\n  <body>\n    <!-- Content -->\n  </body>\n</html>",
            codeExample: "<!DOCTYPE html>\n<html>\n  <head>\n    <title>My Dashboard</title>\n  </head>\n  <body>\n    <h3>Active Tasks</h3>\n  </body>\n</html>",
            outputPreview: "[Header Tab: My Dashboard]\nActive Tasks",
            importantNotes: [
              "The <!DOCTYPE html> declaration is case-insensitive, but writing standard capitalised syntax is an industry norm.",
              "Metadata stored inside <head> never renders directly on top of client screens."
            ],
            commonMistakes: [
              "Rendering visible content outside the document <body> section.",
              "Omitting correct <title> variables inside head clusters."
            ],
            bestPractices: [
              "Specify the 'lang' attribute on your standard html tags to assist screen readers.",
              "Include appropriate utf-8 encoding tags."
            ],
            interviewQuestions: [
              {
                question: "What does <!DOCTYPE html> represent?",
                answer: "It tells the web browser that the current document is written in modern HTML5, forcing standard compliance rendering rendering mode."
              }
            ],
            practiceExercise: {
              instruction: "Build the minimum body section with an <html> container, <head> containing a <title>My Site</title>, and an empty <body> tag.",
              starterCode: "<!DOCTYPE html>\n<!-- Assemble structure below -->\n",
              hint: "Ensure nested tags follow: html -> head (with title) -> body.",
              solution: "<!DOCTYPE html>\n<html>\n  <head>\n    <title>My Site</title>\n  </head>\n  <body>\n  </body>\n</html>",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("<html>") && clean.includes("<head>") && clean.includes("<title>mysite</title>") && clean.includes("<body>") && clean.includes("</body>")) {
                  return { success: true, message: "Fantastic! Document boilerplate conforms completely." };
                }
                return { success: false, message: "Verify that <html>, <head>, <title>My Site</title>, and <body> are correct." };
              }
            }
          },
          {
            id: "html-headings",
            title: "HTML Headings",
            definition: "HTML headings define the hierarchical skeleton titles and logical outlines of on-screen content.",
            explanation: "Heading elements range from <h1> to <h6>, signaling decreasing importance. Search engine crawling logic relies on correct heading trees to digest document layouts.",
            useCases: [
              "Structuring principal chapter titles.",
              "Labeling section subsections in bento dashboard columns.",
              "Formulating sidebars item labels."
            ],
            syntax: "<h1>Core Important Title</h1>\n<h2>Sub-Heading Level 2</h2>\n<!-- Down to h6 -->",
            codeExample: "<h1>Main Heading</h1>\n<h2>Sub Heading</h2>",
            outputPreview: "Main Heading\nSub Heading",
            importantNotes: [
              "Use exactly one main <h1> on any single index file page.",
              "Do not skip descending nested heading ranks."
            ],
            commonMistakes: [
              "Skipping ranks (e.g. nesting <h3> elements directly under <h1> tags).",
              "Wrapping paragraphs inside heading tags purely to adjust font-weight styles."
            ],
            bestPractices: [
              "Configure header styles dynamically via external CSS classes rather than changing tags.",
              "Write descriptive headings that describe target subjects clearly."
            ],
            interviewQuestions: [
              {
                question: "Why shouldn't you bypass heading levels logical progressions?",
                answer: "Accessibility software programs (screen readers) and SEO crawlers rely on a linear heading stack to trace core article reading maps."
              }
            ],
            practiceExercise: {
              instruction: "Create a main heading <h1> featuring the text 'Workspace Overview' and a nested subtitle <h2> containing 'Internal Tools'.",
              starterCode: "<!-- Write your headings below -->\n",
              hint: "Write <h1>Workspace Overview</h1> and add <h2>Internal Tools</h2> beneath it.",
              solution: "<h1>Workspace Overview</h1>\n<h2>Internal Tools</h2>",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("<h1>workspaceoverview</h1>") && clean.includes("<h2>internaltools</h2>")) {
                  return { success: true, message: "Success! Clear logical tree layout accomplished." };
                }
                return { success: false, message: "Ensure you use <h1> and <h2> tags containing specified text exactly." };
              }
            }
          },
          {
            id: "html-paragraphs",
            title: "Paragraphs",
            definition: "The standard block container element <p> used to format structural paragraphs of text content.",
            explanation: "Paragraph elements automatic insert vertical spacing margins before and after text blocks to keep textual clusters highly legible.",
            useCases: [
              "Displaying multi-line blog content descriptions.",
              "Presenting system instructional prompt boards.",
              "Separating copy variables in detail cards."
            ],
            syntax: "<p>Your paragraph text paragraph here.</p>",
            codeExample: "<p>The task requires submitting raw code for analysis.</p>",
            outputPreview: "The task requires submitting raw code for analysis.\n\n",
            importantNotes: [
              "Browsers automatically ignore multiple whitespace coordinates and raw linebreaks typed within inline source code.",
              "Use <br /> tags only inside explicit text lines when forcing blank visual line breaks is required."
            ],
            commonMistakes: [
              "Nesting other block elements (like <div> or <form> tags) directly inside <p> paragraph tag clusters.",
              "Using empty paragraphs <p></p> to artificially inflate page padding spaces."
            ],
            bestPractices: [
              "Always close paragraph tags explicitly even though browsers occasionally fix open <p> blocks.",
              "Manage text line heights dynamically using clean styling rules details."
            ],
            interviewQuestions: [
              {
                question: "Does the <p> element preserve raw formatting spacing?",
                answer: "No. Multiple blank spaces are collapsed to single characters. To preserve literal spacing in code, developers utilize <pre> instead."
              }
            ],
            practiceExercise: {
              instruction: "Create a paragraph tag containing: 'Let us coordinate project updates.'",
              starterCode: "",
              hint: "Use <p>Let us coordinate project updates.</p>.",
              solution: "<p>Let us coordinate project updates.</p>",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("<p>letuscoordinateprojectupdates.</p>")) {
                  return { success: true, message: "Incredible! Paragraph container configured correctly." };
                }
                return { success: false, message: "Make sure you write <p>Let us coordinate project updates.</p>" };
              }
            }
          },
          {
            id: "html-links",
            title: "Links",
            definition: "The anchor tag <a> is used to establish hyperlinked pathways connecting web resources across coordinates.",
            explanation: "Anchor tags accept critical navigation parameters. The href attribute holds absolute or relative target URL destinations, while target constraints manage display contexts.",
            useCases: [
              "Redirecting users to secure checkout panels.",
              "Establishing relative routes across local page directories.",
              "Forcing active mail client handshakes using mailto parameters."
            ],
            syntax: "<a href=\"https://example.com\" target=\"_blank\" rel=\"noopener\">Link Text</a>",
            codeExample: "<a href=\"https://google.com\" target=\"_blank\">Search Google</a>",
            outputPreview: "Search Google (clickable hyperlink)",
            importantNotes: [
              "Always include target=\"_blank\" when directing traffic away from internal workflows to keep users engaged.",
              "Append rel=\"noopener noreferrer\" to block severe reverse tab-nabbing security risks."
            ],
            commonMistakes: [
              "Omitting the essential href attribute, transforming anchor tags to inert label indicators.",
              "Entering blank links with target=\"_blank\" without the rel security protections."
            ],
            bestPractices: [
              "Write clear link text descriptions (e.g. 'Download PDF') rather than boring variables like 'click here'.",
              "Keep links reachable via tab-key navigational vectors for keyboard users."
            ],
            interviewQuestions: [
              {
                question: "Why should you use 'rel=noopener' with 'target=_blank'?",
                answer: "It blocks opened target contexts from controlling the window.opener reference, safeguarding parent environments from malicious scripts."
              }
            ],
            practiceExercise: {
              instruction: "Create an anchor link referencing 'https://cyberbuds.team' with the display text 'Our Portal' designed to open in a new browser tab.",
              starterCode: "",
              hint: "Use href=\"https://cyberbuds.team\" and target=\"_blank\" inside an <a> tag.",
              solution: "<a href=\"https://cyberbuds.team\" target=\"_blank\" rel=\"noopener noreferrer\">Our Portal</a>",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("href=\"https://cyberbuds.team\"") && clean.includes("target=\"_blank\"") && clean.includes("ourportal")) {
                  return { success: true, message: "Perfect! Secure hyperlink constructed cleanly." };
                }
                return { success: false, message: "Check that href, target=\"_blank\", and 'Our Portal' content are aligned." };
              }
            }
          },
          {
            id: "html-images",
            title: "Images",
            definition: "The <img> tag embeds external visual raster graphic files or vector assets in the viewport layout.",
            explanation: "Images are self-closing inline elements requiring source references (src) specifying asset routes, alongside descriptive metadata (alt) summarizing picture subjects.",
            useCases: [
              "Rendering profile employee photo avatars in user card panels.",
              "Displaying dynamic SVG logo shapes in header sections.",
              "Embedding illustrative banners in marketing rows."
            ],
            syntax: "<img src=\"logo.png\" alt=\"Company Logo\" width=\"200\" />",
            codeExample: "<img src=\"https://picsum.photos/seed/office/300/200\" alt=\"Working office space\" />",
            outputPreview: "Working office space (Inline image block of 300x200)",
            importantNotes: [
              "The alt attribute is mandatory and must not be skipped. If decorative, set alt=\"\" to signal screen readers to ignore it.",
              "Specifying responsive layout sizing prevents page shift layout jolt cycles."
            ],
            commonMistakes: [
              "Bypassing alt descriptions or entering generic words like 'image' or 'photo'.",
              "Leaving broken image directories leading to raw default boxes in display views."
            ],
            bestPractices: [
              "Optimise physical file byte sizes before uploading assets.",
              "Leverage semantic lazy-loading modifiers whenever images are positioned far down vertical feeds."
            ],
            interviewQuestions: [
              {
                question: "What is the purpose of alternate descriptors in img nodes?",
                answer: "They provide text alternatives for visually impaired software users and serve as fallback content when image assets fail to resolve."
              }
            ],
            practiceExercise: {
              instruction: "Embed an image pointing to 'https://picsum.photos/50' featuring a helpful alternate descriptive text: 'Profile Avatar'.",
              starterCode: "",
              hint: "Use <img src=\"https://picsum.photos/50\" alt=\"Profile Avatar\" />",
              solution: "<img src=\"https://picsum.photos/50\" alt=\"Profile Avatar\" />",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("src=\"https://picsum.photos/50\"") && clean.includes("alt=\"profileavatar\"")) {
                  return { success: true, message: "Awesome! Accessible image successfully rendered." };
                }
                return { success: false, message: "Ensure src and alt are correctly mapped inside your <img>." };
              }
            }
          },
          {
            id: "html-lists",
            title: "Lists",
            definition: "HTML lists group and structure parallel rows of item vectors into clean sequential lists.",
            explanation: "List containers arrange details using ordered numerical sequences (<ol>) or bulleted collection configurations (<ul>), enclosing explicit item indexes with <li> tags.",
            useCases: [
              "Structuring procedural walkthrough tutorials.",
              "Mapping menu header links blocks navigation modules.",
              "Compiling technical task tracking logs lists."
            ],
            syntax: "<ul>\n  <li>Bullet point 1</li>\n</ul>\n<ol>\n  <li>Numbered step 1</li>\n</ol>",
            codeExample: "<ul>\n  <li>HTML basics</li>\n  <li>CSS variables</li>\n</ul>",
            outputPreview: "• HTML basics\n• CSS variables",
            importantNotes: [
              "Only list item <li> tags are acceptable as direct structural children inside <ul> and <ol> containers.",
              "Nested lists should reside deep inside parent <li> wrapper blocks."
            ],
            commonMistakes: [
              "Injecting raw divider tags or custom text elements outside <li> blocks directly inside lists.",
              "Omitting outer surrounding compilation tags."
            ],
            bestPractices: [
              "Rely on CSS property rules to toggle list bullet styles.",
              "Maintain compact formatting."
            ],
            interviewQuestions: [
              {
                question: "How do you construct a nested sublist?",
                answer: "Place the raw sublist block (like <ul>) directly inside the <li> container of the parent item block."
              }
            ],
            practiceExercise: {
              instruction: "Build an unordered list (<ul>) comprising two items: 'Learn Syntax' and 'Write Code'.",
              starterCode: "",
              hint: "Wrap <li>Learn Syntax</li> and <li>Write Code</li> inside a <ul> structure.",
              solution: "<ul>\n  <li>Learn Syntax</li>\n  <li>Write Code</li>\n</ul>",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("<ul>") && clean.includes("<li>learnsyntax</li>") && clean.includes("<li>writecode</li>") && clean.includes("</ul>")) {
                  return { success: true, message: "Success! Lists conform to precise nesting hierarchies." };
                }
                return { success: false, message: "Review that both <li> elements are nested within a <ul> wrapper." };
              }
            }
          },
          {
            id: "html-tables",
            title: "Tables",
            definition: "HTML tables are dedicated structures designed to format structured multi-dimensional rows and columns of tabular data.",
            explanation: "Table grids organize coordinates utilizing <table> containers, divided into standard header matrices (<thead>), row structures (<tr>), and header/regular cell coordinates (<th> and <td>).",
            useCases: [
              "Publishing monthly billing details schedules.",
              "Displaying employee details matrices.",
              "Organising timesheet summary ledgers."
            ],
            syntax: "<table>\n  <thead>\n    <tr>\n      <th>Header Name</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Value Data</td>\n    </tr>\n  </tbody>\n</table>",
            codeExample: "<table>\n  <tr>\n    <th>Task</th>\n    <th>Status</th>\n  </tr>\n  <tr>\n    <td>LMS build</td>\n    <td>Done</td>\n  </tr>\n</table>",
            outputPreview: "[Task        | Status ]\n[LMS build   | Done   ]",
            importantNotes: [
              "Header blocks (<th>) default render in bold lettering, centered alignment automatically.",
              "Employ colspan and rowspan multipliers when cell spans cross vertical or horizontal quadrants."
            ],
            commonMistakes: [
              "Placing row markers (<tr>) outside <table>, <thead>, or <tbody> parent containers.",
              "Mismating matching counts of <td> definitions across rows, disrupting column layouts."
            ],
            bestPractices: [
              "Separate visual table grid border rules from text definitions using standard CSS cell spacing rules.",
              "Use caption structures to describe grid parameters for screen readers."
            ],
            interviewQuestions: [
              {
                question: "What is the role of <th> and <td> elements?",
                answer: "<th> indicates cell coordinates holding column descriptions, while <td> holds clean raw row value fields."
              }
            ],
            practiceExercise: {
              instruction: "Create a simple table with one row (<tr>) containing two headers (<th>): 'Name' and 'Hours'.",
              starterCode: "<table>\n",
              hint: "Ensure you open a table, nest a <tr>, contain two <th> elements, and then properly close the tags.",
              solution: "<table>\n  <tr>\n    <th>Name</th>\n    <th>Hours</th>\n  </tr>\n</table>",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("<table>") && clean.includes("<tr>") && clean.includes("<th>name</th>") && clean.includes("<th>hours</th>") && clean.includes("</tr>") && clean.includes("</table>")) {
                  return { success: true, message: "Perfect! Table outline successfully formatted." };
                }
                return { success: false, message: "Ensure <th>Name</th> and <th>Hours</th> are inside a <tr> row within <table>." };
              }
            }
          },
          {
            id: "html-forms",
            title: "Forms",
            definition: "HTML Forms build active interactive portals allowing clients to enter, select, and submit information payload fields to servers.",
            explanation: "Underpinned by the <form> wrapper, structures link label indicators (<label>) with physical input mechanisms (<input>, <textarea>, <select>) to process user selections.",
            useCases: [
              "Building secure portal login fields.",
              "Establishing search submission rows.",
              "Setting checkbox filter boxes in user queues."
            ],
            syntax: "<form>\n  <label for=\"my-input\">Name:</label>\n  <input id=\"my-input\" type=\"text\" />\n</form>",
            codeExample: "<form>\n  <label>Email Address:</label>\n  <input type=\"email\" placeholder=\"name@firm.com\" required />\n</form>",
            outputPreview: "Email Address: [ name@firm.com       ]",
            importantNotes: [
              "Always bind <label> elements to logical inputs using matching ID attributes to optimize screen readers' accessibility paths.",
              "Forms default-trigger active pages refreshes on submission button ticks; block using standard JavaScript event handlers."
            ],
            commonMistakes: [
              "Failing to designate appropriate data type indicators on input fields, e.g. using generic 'text' for specific password formats.",
              "Defining duplicate ID attributes on inputs."
            ],
            bestPractices: [
              "Ensure inputs contain clear visual indicators like placeholder variables.",
              "Use the standard 'required' parameter to enforce empty-field client validation."
            ],
            interviewQuestions: [
              {
                question: "How do you associate a form label directly with its text input?",
                answer: "Pass matching values through the label's 'for' attribute and the nested input's 'id' property."
              }
            ],
            practiceExercise: {
              instruction: "Create a form containing a single text input with placeholder 'Enter Code' and the 'required' validating attribute.",
              starterCode: "<form>\n",
              hint: "Add <input type=\"text\" placeholder=\"Enter Code\" required /> inside your <form> container.",
              solution: "<form>\n  <input type=\"text\" placeholder=\"Enter Code\" required />\n</form>",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("<form>") && clean.includes("type=\"text\"") && clean.includes("placeholder=\"entercode\"") && clean.includes("required") && clean.includes("</form>")) {
                  return { success: true, message: "Fantastic! Secure input form configured successfully." };
                }
                return { success: false, message: "Check that your input specifies placeholder='Enter Code' and includes the 'required' parameter." };
              }
            }
          },
          {
            id: "html-semantic",
            title: "Semantic HTML",
            definition: "Semantic HTML is the practice of using layout tags that express their actual content meaning and structure, rather than generic style shapes.",
            explanation: "Instead of configuring layout containers with uninformative generic <div> nodes, developers map logical pages structures using descriptive wrappers like <header>, <nav>, <main>, <section>, <article>, and <footer>.",
            useCases: [
              "Structuring distinct navigational rows.",
              "Isolating independent sidebar widgets using <aside> tags.",
              "Segmenting footer metadata clusters."
            ],
            syntax: "<main>\n  <section>\n    <h2>Updates</h2>\n  </section>\n</main>",
            codeExample: "<header>\n  <nav>\n    <a>Home</a>\n  </nav>\n</header>",
            outputPreview: "[Header Zone: [Home link]]",
            importantNotes: [
              "Semantic tags behave identical to generic divisions (<div>) styled blocks, but carry deep computational descriptions for web crawlers.",
              "Avoid overusing sections inside single document modules."
            ],
            commonMistakes: [
              "Reverting to standard 'div-soup' coding patterns rather than applying standard structural dividers.",
              "Using <section> solely for graphical styling tweaks instead of wrapping distinct chapters."
            ],
            bestPractices: [
              "Only use <div> elements as visual styling buffers or column aligning layout brackets.",
              "Implement accurate landmark mapping profiles."
            ],
            interviewQuestions: [
              {
                question: "Why does Semantic HTML support SEO visibility rankings?",
                answer: "Search engine web crawlers directly rank structured semantic content nodes (like <main> or <article>) higher than non-semantic layout divisions."
              }
            ],
            practiceExercise: {
              instruction: "Construct a semantic header block (<header>) containing a navigation element (<nav>) wrapper.",
              starterCode: "",
              hint: "Nest <nav></nav> inside <header></header>.",
              solution: "<header>\n  <nav>\n  </nav>\n</header>",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("<header>") && clean.includes("<nav>") && clean.includes("</nav>") && clean.includes("</header>")) {
                  return { success: true, message: "Masterfully done! You have unlocked HTML structural competence." };
                }
                return { success: false, message: "Verify that <nav> is properly nested within the <header> structure." };
              }
            }
          }
        ]
      }
    ],
    finalProject: {
      title: "Semantic Landing Page Portfolio",
      prompt: "Construct a complete, semantically valid accessible profile webpage.",
      instructions: [
        "Include a valid initial boilerplate <!DOCTYPE html> followed by <html>, <head> and <body> segments.",
        "Add an elegant page <header> that wraps a principal layout title <h1> 'Intern Portfolio Hub' and a <nav> links element.",
        "Create a <main> container containing a <section> for information and an <article> highlighting recent achievements.",
        "Include an inline visual profile image tracking route 'https://picsum.photos/100' with precise alt tagging: 'Profile avatar photo'.",
        "Append an interactive <form> containing a text email input block to request callbacks."
      ],
      starterCode: "<!-- Write your absolute, complete Semantic Portfolio below -->\n",
      solution: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Intern Portfolio</title>\n</head>\n<body>\n  <header>\n    <h1>Intern Portfolio Hub</h1>\n    <nav>\n      <a href=\"#\">Home</a>\n    </nav>\n  </header>\n  <main>\n    <section>\n      <h2>About Me</h2>\n      <img src=\"https://picsum.photos/100\" alt=\"Profile avatar photo\" />\n    </section>\n    <article>\n      <h3>Project Milestones</h3>\n      <p>I completed HTML module challenges!</p>\n    </article>\n    <form>\n      <input type=\"email\" placeholder=\"Callback request\" required />\n    </form>\n  </main>\n</body>\n</html>",
      hint: "Compile <!DOCTYPE html> -> <html> with standard header elements. Ensure h1 text matches and semantic sections exist.",
      requirements: [
        "Header segment wraps h1 with 'Intern Portfolio Hub' text",
        "Includes image with alt profile avatar description",
        "Integrates contact form",
        "Semantic layout containers used"
      ]
    }
  },
  {
    id: "css-course",
    title: "CSS3 Fluid Layouts & Style Certification",
    description: "Construct responsive web displays. Learn layout models, fluid alignments with Flexbox and CSS Grid, and dynamic transitions.",
    category: "CSS",
    modules: [
      {
        id: "css-styling",
        title: "CSS Styling Module",
        lessons: [
          {
            id: "css-intro",
            title: "Introduction to CSS",
            definition: "CSS (Cascading Style Sheets) is the style sheet language used to define the visual appearance and responsive styling layouts of HTML elements.",
            explanation: "While HTML provides structural framing variables, CSS controls color distributions, typography sizes, item positioning alignments, screen border rules, and multi-viewport designs.",
            useCases: [
              "Applying uniform palettes throughout web portfolios.",
              "Adjusting element spacings inside grid lists.",
              "Adapting page structures across desktop and mobile screens."
            ],
            syntax: "/* CSS ruleset structure */\nselector {\n  property: value;\n}",
            codeExample: "body {\n  background-color: #f8fafc;\n  color: #1e293b;\n}",
            outputPreview: "Applying clean Slate canvas tones behind deep charcoal lettering structures.",
            importantNotes: [
              "Cascading rules apply top-down directions, where matching descriptors styled lower down override prior values.",
              "External link stylesheets are loaded inside the header document boundaries (<head>)."
            ],
            commonMistakes: [
              "Omitting required semi-colons (;) after configuring property parameters.",
              "Incorrectly using curly brackets or nesting declarations."
            ],
            bestPractices: [
              "Leverage clean standard external stylesheet linkages rather than writing raw inline style properties.",
              "Comment style segments clearly to break visual tasks down."
            ],
            interviewQuestions: [
              {
                question: "What are three methods to attach CSS styles to a webpage layout?",
                answer: "External linked styles, Internal styles configured inside <style> blocks, and Inline styles declared directly on elements via style properties."
              }
            ],
            practiceExercise: {
              instruction: "Write a CSS ruleset targeting the body selector to update the background-color parameter to deep slate grey '#1e293b'.",
              starterCode: "/* Write your body styling rules below */\n",
              hint: "Target 'body' selector and set background-color parameter to #1e293b.",
              solution: "body {\n  background-color: #1e293b;\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("body{") && clean.includes("background-color:#1e293b") || clean.includes("background-color:#1e293b;")) {
                  return { success: true, message: "Perfect! Document body canvas styles configured." };
                }
                return { success: false, message: "Ensure you declare a ruleset on body changing background-color parameter values." };
              }
            }
          },
          {
            id: "css-selectors",
            title: "Selectors",
            definition: "Selectors are logical patterns used to target HTML elements you want to apply style rulesets to.",
            explanation: "Selectors map actions using standard elemental tags, custom class identifiers (prefixing '.'), or unique ID variables (prefixing '#'). Complex compound combinations align precise properties to specific children node matrices.",
            useCases: [
              "Applying generic header sizes throughout all h2 sub-headings.",
              "Applying specific layout card boundaries to items declaring class .card.",
              "Highlighting a unique interaction node containing id #submit-btn."
            ],
            syntax: "/* Elemental, Class and ID formats */\nh2 { color: red; }\n.card-item { padding: 10px; }\n#main-banner { margin: 20px; }",
            codeExample: ".btn-submit {\n  background-color: #3b82f6;\n  border-radius: 4px;\n}",
            outputPreview: "Targets buttons containing class btn-submit for blue background colors.",
            importantNotes: [
              "Specificity rules determine precedence: ID matches block Class matches, which block generic Elemental selectors.",
              "Avoid writing overly complex selector paths to keep files performant."
            ],
            commonMistakes: [
              "Forgetting the initial dot symbol (.) when writing class targets, which forces browsers to lookup non-existent HTML tags.",
              "Overusing highly specific ID tags, making responsive visual overrides difficult."
            ],
            bestPractices: [
              "Group shared traits to reduce file redundancies: .btn-blue, .btn-green { font-weight: bold; }.",
              "Use naming standard classifications like BEM models."
            ],
            interviewQuestions: [
              {
                question: "What is specificity in CSS rules calculations?",
                answer: "It is the formula browsers apply to compute which style rules take priority when multiple declarations compete for the same element target."
              }
            ],
            practiceExercise: {
              instruction: "Create a selector targeting elements with the class 'dashboard-card' that applies a border-radius of '8px'.",
              starterCode: "",
              hint: "Use '.dashboard-card' as selector and set border-radius to 8px.",
              solution: ".dashboard-card {\n  border-radius: 8px;\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes(".dashboard-card{") && clean.includes("border-radius:8px")) {
                  return { success: true, message: "Excellent! Class selectors mapped cleanly to card elements." };
                }
                return { success: false, message: "Check that your class selector starts with a dot and details border-radius: 8px." };
              }
            }
          },
          {
            id: "css-colors",
            title: "Colors",
            definition: "Colors establish the visual theme, contrast, and branding identity of your application landscapes.",
            explanation: "CSS manages coloring palettes using standard human terms ('red'), precise RGB decimals, hexadecimal codes ('#ff0000'), or elastic HSL values tracking saturation percentages.",
            useCases: [
              "Creating high contrast readable text vectors.",
              "Displaying alarming notification cards using red background warnings.",
              "Setting translucent overlays."
            ],
            syntax: ".text-alert { color: #ef4444; }\n.header { color: rgb(30, 41, 59); }\n.panel { background-color: rgba(0,0,0,0.5); }",
            codeExample: ".success-label {\n  color: #10b981;\n  background-color: rgba(16, 185, 129, 0.1);\n}",
            outputPreview: "Vibrant emerald letterings floating over soft translucent background layers.",
            importantNotes: [
              "Always maintain solid color contrast ratios (at least 4.5:1 for standard text lines) to protect readability.",
              "The alpha suffix in rgba or modern hex values sets element transparencies."
            ],
            commonMistakes: [
              "Matching low-contrast text scales that make content unreadable against bright backgrounds.",
              "Writing hex values lacking proper hash indicators."
            ],
            bestPractices: [
              "Reference colors dynamically using pre-configured CSS custom variables.",
              "Stick to a consistent regional brand palette."
            ],
            interviewQuestions: [
              {
                question: "What does the 'A' represent when writing 'rgba' or 'hsla' values?",
                answer: "Alpha: it is a decimal setting representing item visibility density ranges from 0.0 (transparent) to 1.0 (opaque)."
              }
            ],
            practiceExercise: {
              instruction: "Target class 'error-text' and set color parameter to hexa code '#ef4444'.",
              starterCode: "",
              hint: "Define class target '.error-text' and set color property value to #ef4444.",
              solution: ".error-text {\n  color: #ef4444;\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes(".error-text{") && clean.includes("color:#ef4444")) {
                  return { success: true, message: "Aesthetic color variable parsed successfully." };
                }
                return { success: false, message: "Make sure you configure color: #ef4444 for the .error-text selector." };
              }
            }
          },
          {
            id: "css-typography",
            title: "Typography",
            definition: "Typography rules control the legibility, hierarchy, styles, and character spacings of displayed letterforms.",
            explanation: "CSS formats text blocks using font-family hierarchies, sizing units (font-size), weight metrics (font-weight), line heights (line-height), and alignments.",
            useCases: [
              "Assigning pristine readable modern sans-serif typefaces to document body frames.",
              "Emphasizing warning points with bold font widths.",
              "Tackling visual layout splits."
            ],
            syntax: "h1 {\n  font-family: 'Inter', sans-serif;\n  font-size: 2.25rem;\n  font-weight: 700;\n  line-height: 1.2;\n}",
            codeExample: "p {\n  font-family: Arial, sans-serif;\n  font-size: 1rem;\n  line-height: 1.5;\n}",
            outputPreview: "[Rendered clean modern Arial elements with 1.5 spacing heights]",
            importantNotes: [
              "The rem unit scales fonts proportionally relative to HTML root sizes, while em scales relative to parent size configurations.",
              "Font stacks list fallback fonts in case custom web services fail to load."
            ],
            commonMistakes: [
              "Declaring sizes in fixed pixels (px), which blocks accessibility zoom capabilities.",
              "Loading too many custom external font variations, which slows page load speeds down."
            ],
            bestPractices: [
              "Establish a distinct text hierarchy by varying font sizes, weights, and letter-spacings.",
              "Provide fallbacks."
            ],
            interviewQuestions: [
              {
                question: "What is the difference between relative rem and em sizing systems?",
                answer: "1rem computes directly relative to the HTML root font size (typically 16px), while 1em adjusts dynamically relative to the local element's font size."
              }
            ],
            practiceExercise: {
              instruction: "Declare a ruleset for paragraph elements ('p') setting font-size to '1rem' and line-height value to '1.6'.",
              starterCode: "",
              hint: "Target 'p' selector. Configure font-size: 1rem and line-height: 1.6.",
              solution: "p {\n  font-size: 1rem;\n  line-height: 1.6;\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("p{") && clean.includes("font-size:1rem") && clean.includes("line-height:1.6")) {
                  return { success: true, message: "Splendid! Typography scale parameters compiled." };
                }
                return { success: false, message: "Verify that p includes font-size: 1rem and line-height: 1.6." };
              }
            }
          },
          {
            id: "css-box-model",
            title: "Box Model",
            definition: "The CSS Box Model is the foundational layout framework treating every HTML element as a concentric block buffer.",
            explanation: "Each element matches a series of nesting spacing layers from the outside-in: Margin (outer gap buffers), Border (perimeter lines), Padding (interior content buffers), and Content (raw center dimensions).",
            useCases: [
              "Creating spacer buffers around structural cards.",
              "Drawing styling separators between grid components.",
              "Controlling interior margins of button labels."
            ],
            syntax: "div {\n  box-sizing: border-box;\n  margin: 16px;\n  border: 1px solid black;\n  padding: 12px;\n}",
            codeExample: ".box-item {\n  box-sizing: border-box;\n  width: 300px;\n  padding: 20px;\n  border: 2px solid grey;\n}",
            outputPreview: "Element renders exactly at 300px wide because border-box constraints include padding.",
            importantNotes: [
              "The default sizing properties can cause elements to expand unexpectedly. Set box-sizing: border-box to clamp container overflow.",
              "Margins sometimes collapse vertically between sibling items."
            ],
            commonMistakes: [
              "Skipping border-box constraints, causing elements with padding to overflow, breaking layout alignments.",
              "Confusing padding interior space controls with margin exterior spacers."
            ],
            bestPractices: [
              "Set box-sizing: border-box universally on all elements using selector (*).",
              "Maintain balanced spacing margins."
            ],
            interviewQuestions: [
              {
                question: "How does 'box-sizing: border-box' change default size logic?",
                answer: "It includes padding adjustments and border widths directly inside the specified width and height settings, keeping dimensional counts absolute."
              }
            ],
            practiceExercise: {
              instruction: "Configure class 'box-test' to use box-sizing 'border-box' and set padding to '24px'.",
              starterCode: "",
              hint: "Target '.box-test' selector and set box-sizing: border-box with padding: 24px.",
              solution: ".box-test {\n  box-sizing: border-box;\n  padding: 24px;\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes(".box-test{") && clean.includes("box-sizing:border-box") && clean.includes("padding:24px")) {
                  return { success: true, message: "Aesthetic box model variables mapped cleanly." };
                }
                return { success: false, message: "Ensure box-sizing: border-box and padding: 24px are set on .box-test." };
              }
            }
          },
          {
            id: "css-flexbox",
            title: "Flexbox",
            definition: "Flexbox is a 1-dimensional layout engine built to align elements in space-saving grids regardless of scaling sizes.",
            explanation: "Toggled by declaring display: flex on container blocks, developers align elements dynamically along principal axes and cross axes using simple variables.",
            useCases: [
              "Centering title bars inside headers navigation rails.",
              "Aligning items vertically inside dashboard columns.",
              "Spreading content cards evenly across queues."
            ],
            syntax: ".flex-container {\n  display: flex;\n  flex-direction: row;\n  justify-content: space-between;\n  align-items: center;\n}",
            codeExample: ".hud-bar {\n  display: flex;\n  justify-content: flex-end;\n  align-items: center;\n}",
            outputPreview: "[Status Block]   ---Empty Spacing Buffer---   [Avatar Element]",
            importantNotes: [
              "Use flex-direction: column to stack elements vertically over responsive scopes.",
              "Flex properties manage how single items stretch or shrink relative to sibling items."
            ],
            commonMistakes: [
              "Declaring alignments (like align-items) on children variables instead of parent Flex containers.",
              "Assuming flexbox manages complex 2D rows and columns synchronously (use CSS Grid instead)."
            ],
            bestPractices: [
              "Avoid fixed sizing units inside Flex directions; rely on flex-grow rates.",
              "Enable flexible lines wrap modifiers."
            ],
            interviewQuestions: [
              {
                question: "What is the difference between justify-content and align-items properties?",
                answer: "justify-content aligns child elements along the main axis of the flex container, while align-items controls spacing across the cross axis."
              }
            ],
            practiceExercise: {
              instruction: "Build a Flex row by targeting class 'flex-nav' with display 'flex' and justify-content set to 'space-between'.",
              starterCode: "",
              hint: "Target '.flex-nav'. Specify display: flex and justify-content: space-between.",
              solution: ".flex-nav {\n  display: flex;\n  justify-content: space-between;\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes(".flex-nav{") && clean.includes("display:flex") && clean.includes("justify-content:space-between")) {
                  return { success: true, message: "Brilliant! Flexbox rules deployed flawlessly." };
                }
                return { success: false, message: "Check that display: flex and justify-content: space-between reside on .flex-nav." };
              }
            }
          },
          {
            id: "css-grid",
            title: "Grid",
            definition: "CSS Grid is a powerful 2-dimensional layout engine built to handle grid placements across rows and columns.",
            explanation: "Grid configurations specify templates on parent boundaries, determining where child elements align inside responsive grid structures.",
            useCases: [
              "Creating multi-panel dashboard templates.",
              "Arranging product catalog grids.",
              "Building bento portfolio lists."
            ],
            syntax: ".grid-container {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}",
            codeExample: ".bento-tiles {\n  display: grid;\n  grid-template-columns: 1fr 2fr;\n  gap: 10px;\n}",
            outputPreview: "[Tile-Left (33%)]  [Tile-Right (66%)]",
            importantNotes: [
              "The fr unit represents fractional spaces, letting items split grid layouts dynamically without clipping edges.",
              "The repeat() and minmax() properties keep layouts responsive without breaking grids."
            ],
            commonMistakes: [
              "Forgetting gaps controls and writing manual, hardcoded margins on children, which corrupts grid structures.",
              "Declaring conflicting absolute sizes inside flexible column lists."
            ],
            bestPractices: [
              "Use auto-fit and auto-fill patterns to automatically calculate grids on mobile screens.",
              "Utilize grid-area templates for clean content placement."
            ],
            interviewQuestions: [
              {
                question: "When should you prefer CSS Grid over Flexbox?",
                answer: "Use CSS Grid when building complex layout grids requiring control of both rows and columns at the same time. Use Flexbox when aligning content linearly in a single direction."
              }
            ],
            practiceExercise: {
              instruction: "Target class 'grid-list' to use display 'grid', template columns with repeat(2, 1fr) style, and a gap of '16px'.",
              starterCode: "",
              hint: "Target '.grid-list' with display: grid, grid-template-columns: repeat(2, 1fr), and gap: 16px.",
              solution: ".grid-list {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 16px;\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes(".grid-list{") && clean.includes("display:grid") && clean.includes("grid-template-columns:repeat(2,1fr)") && clean.includes("gap:16px")) {
                  return { success: true, message: "Legendary! Multi-column grid successfully arranged." };
                }
                return { success: false, message: "Ensure display: grid, columns template repeat(2,1fr), and gap: 16px exist on .grid-list." };
              }
            }
          },
          {
            id: "css-positioning",
            title: "Positioning",
            definition: "The position properties determine where elements render inside the layout flow of document streams.",
            explanation: "Toggles include static (default), relative (shifted from standard flows), absolute (locked relative to parent boxes), fixed (anchored in browser viewport view frames), and sticky (shifts into place as the page scrolls).",
            useCases: [
              "Placing decorative close badges on modal boxes.",
              "Locking header navigation bars to the top of screens.",
              "Configuring stick-to-screen actions banners."
            ],
            syntax: ".modal-btn {\n  position: absolute;\n  top: 10px;\n  right: 10px;\n}",
            codeExample: ".sticky-header {\n  position: fixed;\n  top: 0;\n  left: 0;\n  width: 100%;\n}",
            outputPreview: "[Visual elements remain locked at window coordinates during scrolls]",
            importantNotes: [
              "Absolute anchors depend on the presence of relative wrappers somewhere up their parent trees.",
              "Z-index properties determine overlapping depth ranks."
            ],
            commonMistakes: [
              "Injecting absolute properties inside container tags lacking relative coordinates, sending visual assets off-screen.",
              "Using fixed coordinates on elements that block essential mobile interactive buttons."
            ],
            bestPractices: [
              "Use relative positions as structural containers for absolutely-positioned elements.",
              "Keep z-index declarations minimal to avoid layering system overlaps."
            ],
            interviewQuestions: [
              {
                question: "What is required to make an absolute position element target relative parent bounds?",
                answer: "The parent container must declare a 'position' style other than static (usually 'position: relative')."
              }
            ],
            practiceExercise: {
              instruction: "Target('.sticky-bar') to use position 'fixed' anchored to 'top: 0' and 'left: 0'.",
              starterCode: "",
              hint: "Target '.sticky-bar'. Specify position: fixed, top: 0, and left: 0.",
              solution: ".sticky-bar {\n  position: fixed;\n  top: 0;\n  left: 0;\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes(".sticky-bar{") && clean.includes("position:fixed") && clean.includes("top:0") && clean.includes("left:0")) {
                  return { success: true, message: "Top panel locked securely in viewport view frames." };
                }
                return { success: false, message: "Check that your selector targets .sticky-bar with position: fixed and top/left: 0." };
              }
            }
          },
          {
            id: "css-responsive",
            title: "Responsive Design",
            definition: "Responsive design makes web pages adapt their layout cleanly across screen widths using Media Queries.",
            explanation: "By targeting screen width ranges with media queries, developers can adjust layout grid widths and font sizes to keep elements highly readable on both mobile phones and desktop displays.",
            useCases: [
              "Hiding heavy dashboard panels on tiny mobile phone frames.",
              "Adjusting dense columns to single-column lists on small devices.",
              "Increasing margin paddings."
            ],
            syntax: "@media (max-width: 768px) {\n  .sidebar { display: none; }\n}",
            codeExample: "@media (max-width: 600px) {\n  .container {\n    grid-template-columns: 1fr;\n  }\n}",
            outputPreview: "[Grid collapses. Items stack vertically over mobile scope viewports]",
            importantNotes: [
              "Design mobile layout frameworks first to keep code minimal.",
              "Always include standard viewport metadata tags within HTML head blocks."
            ],
            commonMistakes: [
              "Writing fixed width rules (e.g. width: 1200px) that force horizontal scrolls on smaller mobile device views.",
              "Overloading queries with duplicate class overrides, bloating styles."
            ],
            bestPractices: [
              "Rely on flexible units (percentages, fr, vh) as much as possible rather than micro-managing queries.",
              "Pick breakpoints based on layout behavior rather than specific device models."
            ],
            interviewQuestions: [
              {
                question: "What does mobile-first responsive architecture represent?",
                answer: "Writing base styles for small screen dimensions first, and then using media queries to add enhancements as viewports expand."
              }
            ],
            practiceExercise: {
              instruction: "Write a media query for max-width '768px' that targets the class 'nav-links' and sets display to 'none'.",
              starterCode: "/* Write media query below */\n",
              hint: "Write: @media (max-width: 768px) { .nav-links { display: none; } }.",
              solution: "@media (max-width: 768px) {\n  .nav-links {\n    display: none;\n  }\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes("@media(max-width:768px)") && clean.includes(".nav-links{display:none")) {
                  return { success: true, message: "Pristine responsive viewport guard configured successfully." };
                }
                return { success: false, message: "Ensure media query targets max-width: 768px and hides .nav-links." };
              }
            }
          },
          {
            id: "css-animations",
            title: "Animations",
            definition: "CSS animations guide the transition behavior and interactive visual motion of elements on the screen.",
            explanation: "CSS transitions animate simple properties smoothly during element adjustments, while custom keyframes allow configuring detailed multi-step animation timelines.",
            useCases: [
              "Fading in loaded content elements smoothly.",
              "Providing responsive card visual growth feedback when hovered.",
              "Injecting loading spinner animations."
            ],
            syntax: "/* Keyframe ruleset */\n@keyframes hover-grow {\n  from { transform: scale(1); }\n  to { transform: scale(1.05); }\n}",
            codeExample: ".fade-in-card {\n  transition: opacity 0.3s ease-in-out;\n}\n.fade-in-card:hover {\n  opacity: 0.8;\n}",
            outputPreview: "Applying a soft hover-fade effect over the component frame.",
            importantNotes: [
              "Transitions require defined initial properties to animate smoothly.",
              "Avoid animating expensive layout properties like width or margin; use transforms instead to maintain smooth framerates."
            ],
            commonMistakes: [
              "Forgetting state identifiers like ':hover' when mapping local transition paths.",
              "Setting infinite animation loops on text elements, which can distract readers."
            ],
            bestPractices: [
              "Utilize GPU-accelerated properties (transform, opacity) to keep animations fluid.",
              "Respect user preferences by wrapping animations in prefers-reduced-motion media controls."
            ],
            interviewQuestions: [
              {
                question: "Why should you animate transition paths using 'transform' over margin variables?",
                answer: "Margins force browser paint recalculation sweeps (re-flows), slowing down render budgets, whereas transitions on transform use the system GPU directly."
              }
            ],
            practiceExercise: {
              instruction: "Build a hover ruleset for class 'card' that applies transform 'scale(1.05)' and registers transition values with 'all 0.3s ease'.",
              starterCode: ".card {\n  /* write transition pattern */\n}\n\n.card:hover {\n  /* write transfer scale */\n}",
              hint: "Add transition: all 0.3s ease; on .card, and transform: scale(1.05); inside .card:hover.",
              solution: ".card {\n  transition: all 0.3s ease;\n}\n.card:hover {\n  transform: scale(1.05);\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').toLowerCase();
                if (clean.includes(".card{") && clean.includes("transition:all0.3sease") && clean.includes(".card:hover{") && clean.includes("transform:scale(1.05)")) {
                  return { success: true, message: "Epic! Visual animation coordinates compiled. CSS mastery unlocked!" };
                }
                return { success: false, message: "Ensure transition matches and scale transform applies correctly on hover trigger." };
              }
            }
          }
        ]
      }
    ],
    finalProject: {
      title: "Interactive Bento Dashboard Layout",
      prompt: "Structure a responsive bento dashboard layout utilizing CSS Flexbox and Grids.",
      instructions: [
        "Select selector classes representing dashboard layouts: '.dashboard' grid wrapping card details.",
        "Declare outer wrapper '.dashboard' using display grid layout with template columns: repeat(3, 1fr) and a gap spacing format.",
        "Ensure inner elements wrap profile boards '.profile-card' aligning display flex values, justify centering contents visually.",
        "Apply standard box-sizing border-box boundaries globally across all class items.",
        "Add an interactive visual grow transform modifier triggered when hovering over card elements."
      ],
      starterCode: "/* Write Bento Dashboard layout styling below */\n",
      solution: "* {\n  box-sizing: border-box;\n}\n.dashboard {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}\n.profile-card {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}\n.card {\n  transition: transform 0.2s;\n}\n.card:hover {\n  transform: scale(1.02);\n}",
      hint: "Use * rules for sizing patterns. Specify columns of grid in dashboard classes and register flex alignments on profile elements.",
      requirements: [
        "Dashboard class specifies display: grid config",
        "Sets 3 columns layout repeat template definitions",
        "Includes flexible alignments on profile components",
        "Global border box applied"
      ]
    }
  },
  {
    id: "js-course",
    title: "JavaScript ES6+ Frontend Logic Certification",
    description: "Learn dynamic behavioral coding. Master scoped data variables, functional operations, DOM interactions, and async promise calls.",
    category: "JAVASCRIPT",
    modules: [
      {
        id: "js-basics",
        title: "JavaScript Logic Module",
        lessons: [
          {
            id: "js-variables",
            title: "Variables",
            definition: "Variables are named logic containers used to store data parameters and reference calculations inside memory.",
            explanation: "Modern ES6 variables utilize 'let' (for scoped calculations that can be modified) and 'const' (for read-only references that cannot be overwritten). Bypassing legacy 'var' blocks global object leak vulnerabilities.",
            useCases: [
              "Storing current task metrics.",
              "Keeping track of user session profiles.",
              "Preserving dynamic calculated metrics."
            ],
            syntax: "const apiEndpoint = 'https://api.site';\nlet hoursWorked = 8.5;\nhoursWorked = 9.0; // Allowed",
            codeExample: "const companyName = 'Cyberbuds';\nlet activeInterns = 5;\nactiveInterns = 6;",
            outputPreview: "companyName is locked, activeInterns is updated to 6.",
            importantNotes: [
              "Always prioritize 'const' by default to avoid accidental variable reassignment bugs.",
              "Variable names are case-sensitive and must not start with numerals."
            ],
            commonMistakes: [
              "Using 'const' for counter values, which throws runtime errors on update tries.",
              "Relying on deprecated 'var' declarations."
            ],
            bestPractices: [
              "Write variable names using camelCase conventions (e.g. currentUserId).",
              "Give variables meaningful, self-explanatory names."
            ],
            interviewQuestions: [
              {
                question: "What is the difference between let and const declarations?",
                answer: "let declares variables that can be reassigned value indices later, while const references cannot be reassigned after their initial mapping."
              }
            ],
            practiceExercise: {
              instruction: "Declare a constant named 'maxScore' mapping number variable '100' and a let variable named 'userScore' initialized to '0'.",
              starterCode: "// Declare variables below\n",
              hint: "Use const maxScore = 100; and let userScore = 0;",
              solution: "const maxScore = 100;\nlet userScore = 0;",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '');
                if (clean.includes("constmaxScore=100") && clean.includes("letuserScore=0")) {
                  return { success: true, message: "Awesome! Variables structures aligned perfectly." };
                }
                return { success: false, message: "Verify variables match specified names and starting values." };
              }
            }
          },
          {
            id: "js-data-types",
            title: "Data Types",
            definition: "Types define the nature of the data values stored inside your variables.",
            explanation: "JavaScript parses dynamic structures including String values (text), Number arrays, Boolean controls (true/false), Null null variables, Undefined blocks, and complex Objects.",
            useCases: [
              "Using Booleans to toggle loading indicators.",
              "Managing complex datasets like user profile cards.",
              "Handling numerical metrics."
            ],
            syntax: "const text = 'Next'; // String\nconst score = 9.5; // Number\nconst isDone = true; // Boolean\nconst model = null; // Object type",
            codeExample: "const userName = 'Alice';\nconst completedQuizzes = 3;\nconst profileValidated = true;",
            outputPreview: "Each type provides unique behavioral methods in the JS engine.",
            importantNotes: [
              "Strings can use backticks (``) to dynamically inject variables via template literals: `${userName}`.",
              "The type of an unassigned variable is automatically 'undefined'."
            ],
            commonMistakes: [
              "Mixing type configurations, like mathematically adding numbers directly to text strings, which causes unexpected type conversions.",
              "Confusing 'null' (intentional void value) with 'undefined' (variable declared but not yet initialized)."
            ],
            bestPractices: [
              "Check variable types explicitly using typeof checks when debugging.",
              "Use strict type validations."
            ],
            interviewQuestions: [
              {
                question: "What is the difference between null and undefined?",
                answer: "null is an intentional, assigned representation of an empty object, whereas undefined indicates a variable has been declared but not yet assigned any value."
              }
            ],
            practiceExercise: {
              instruction: "Store a template literal string inside variable 'greetMsg' welcoming variable 'userName' (which points to 'Dave').",
              starterCode: "const userName = 'Dave';\n// Declare greetMsg below utilizing backticks\n",
              hint: "Use `greetMsg` set to `Hello ${userName}`.",
              solution: "const userName = 'Dave';\nconst greetMsg = `Hello ${userName}`;",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '');
                if (clean.includes("constgreetMsg=`Hello${userName}`") || clean.includes("greetMsg=\"Hello\"+userName") || clean.includes("greetMsg='Hello'+userName")) {
                  return { success: true, message: "Perfect! String variables matched." };
                }
                return { success: false, message: "Check that your template literal matches specified names." };
              }
            }
          },
          {
            id: "js-operators",
            title: "Operators",
            definition: "Operators are structural characters used to calculate, compare, and modify data values.",
            explanation: "JavaScript includes Arithmetic operators (+, -, *, /), Assignment operators (=, +=), Comparison operators (==, ===, !=, !==), and Logical operators (&&, ||, !).",
            useCases: [
              "Adding task points values.",
              "Checking user session clearance levels.",
              "Determining if multiple criteria passed."
            ],
            syntax: "let x = 10;\nx += 5; // x is 15\nconst hasAccess = isEmployee && isVerified;",
            codeExample: "const isApproved = score >= 70;\nconst validationCheck = isApproved && (tries < 3);",
            outputPreview: "Evaluates boolean checks dynamically.",
            importantNotes: [
              "Always use the strict equality operator (===) instead of the loose double equals (==) to avoid unexpected type conversions.",
              "Logical operators short-circuit, which means && stops evaluating if the first condition is already false."
            ],
            commonMistakes: [
              "Using loose double equals (==) which can lead to bugs due to automated type conversion in the browser.",
              "Confusing the single assignment equals (=) with comparison checks (===)."
            ],
            bestPractices: [
              "Enclose complex logical conditions in parenthesis to make the evaluation order explicit.",
              "Prioritize strict comparison operators."
            ],
            interviewQuestions: [
              {
                question: "Why should you use === over == operators?",
                answer: "=== verifies both the value and the underlying data type strictly, whereas == converts values automatically behind the scenes (coercion), which can mask bugs."
              }
            ],
            practiceExercise: {
              instruction: "Determine if score is at least 70 and sets variable 'passed' using strict comparison rules.",
              starterCode: "const score = 85;\n// Declare variable passed below comparing score to 70\n",
              hint: "Write const passed = score >= 70;",
              solution: "const score = 85;\nconst passed = score >= 70;",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '');
                if (clean.includes("constpassed=score>=70") || clean.includes("letpassed=score>=70")) {
                  return { success: true, message: "Pristine logical comparison configured." };
                }
                return { success: false, message: "Check that you compare score to 70." };
              }
            }
          },
          {
            id: "js-conditions",
            title: "Conditions",
            definition: "Conditional statements control the execution path of your code based on whether specific conditions are true or false.",
            explanation: "Using 'if', 'else if', and 'else' parameters, programs route actions along specific logical pathways.",
            useCases: [
              "Redirecting users based on login status.",
              "Toggling error states.",
              "Allocating stipend bonuses based on hours."
            ],
            syntax: "if (score >= 90) {\n  grade = 'A';\n} else {\n  grade = 'B';\n}",
            codeExample: "if (hours > 8) {\n  console.log('Overtime approved');\n} else {\n  console.log('Standard shift');\n}",
            outputPreview: "Routes execution paths based on evaluated conditions.",
            importantNotes: [
              "Truthy values evaluate to true inside conditional checks; falsy values (like 0, null, undefined, empty strings) evaluate to false.",
              "Keep nested conditions shallow to maintain code readability."
            ],
            commonMistakes: [
              "Forgetting parentheses around evaluated conditional expressions.",
              "Forgetting braces around block actions."
            ],
            bestPractices: [
              "Simplify complex nested structures by utilizing clean guard clauses where appropriate.",
              "Avoid deeply nested if/else statements."
            ],
            interviewQuestions: [
              {
                question: "List some values that evaluate to 'falsy' in JavaScript conditions.",
                answer: "false, 0, -0, '' (empty string), null, undefined, and NaN."
              }
            ],
            practiceExercise: {
              instruction: "Write a conditional block that checks if 'isCompleted' is true, and sets variable 'status' to 'Approved', otherwise 'Pending'.",
              starterCode: "const isCompleted = true;\nlet status = '';\n// Write if/else below updating status variable\n",
              hint: "if (isCompleted) { status = 'Approved'; } else { status = 'Pending'; }",
              solution: "const isCompleted = true;\nlet status = '';\nif (isCompleted) {\n  status = 'Approved';\n} else {\n  status = 'Pending';\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '');
                if (clean.includes("status='Approved'") && clean.includes("status='Pending'")) {
                  return { success: true, message: "Success! Logical routing checks implemented." };
                }
                return { success: false, message: "Ensure you update 'status' variable inside your conditional block." };
              }
            }
          },
          {
            id: "js-loops",
            title: "Loops",
            definition: "Loops repeat blocks of code until a specified condition is met.",
            explanation: "JavaScript includes 'for' loops (standard counters), 'while' structures, and modern 'for...of' operators for iterating over arrays.",
            useCases: [
              "Iterating through a list of tasks.",
              "Calculating performance math totals.",
              "Building item rows dynamically."
            ],
            syntax: "for (let i = 0; i < 5; i++) {\n  console.log(i);\n}",
            codeExample: "const items = ['Task A', 'Task B'];\nfor (const item of items) {\n  console.log(item);\n}",
            outputPreview: "Prints each array item in sequence on the console.",
            importantNotes: [
              "Always ensure loop exit criteria will eventually be met to avoid starting infinite loops that crash browser threads.",
              "Use break tags to exit loops early, and continue tags to skip current iterations."
            ],
            commonMistakes: [
              "Writing bad increment logic, creating infinite loops that freeze user interfaces.",
              "Using wrong array index math calculations."
            ],
            bestPractices: [
              "Prefer modern array iteration methods like forEach() and map() over standard manual for loops when working with arrays.",
              "Keep loop tasks compact."
            ],
            interviewQuestions: [
              {
                question: "What is an infinite loop and how can you prevent it?",
                answer: "An infinite loop is a loop that never satisfies its exit condition. Prevent it by ensuring the variables evaluated in the loop's check are incremented correctly on each run."
              }
            ],
            practiceExercise: {
              instruction: "Write a standard standard counter loop starting from index 0 ending below 3 (i < 3) that increments variables 'totalSum' by i.",
              starterCode: "let totalSum = 0;\n// Write your loop below\n",
              hint: "Use for (let i = 0; i < 3; i++) { totalSum += i; }",
              solution: "let totalSum = 0;\nfor (let i = 0; i < 3; i++) {\n  totalSum += i;\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '');
                if (clean.includes("for(leti=0;i<3;i++)") && (clean.includes("totalSum+=i") || clean.includes("totalSum=totalSum+i"))) {
                  return { success: true, message: "Excellent! Counter loops configured safely." };
                }
                return { success: false, message: "Check your loop parameters and make sure you increment totalSum." };
              }
            }
          },
          {
            id: "js-functions",
            title: "Functions",
            definition: "Functions are reusable blocks of code designed to perform specific tasks.",
            explanation: "Functions accept input arguments (parameters), run calculations, and return final output values. Modern ES6 syntax introduces clean arrow function definitions (=>).",
            useCases: [
              "Calculating stipend values based on work hours.",
              "Hashing security password inputs.",
              "Handling page click actions."
            ],
            syntax: "const calcTotal = (hours, rate) => {\n  return hours * rate;\n};\nconst total = calcTotal(8, 25);",
            codeExample: "const isPassing = (score) => score >= 70;\nconst passStatus = isPassing(82);",
            outputPreview: "Returns boolean true because 82 is above passing index.",
            importantNotes: [
              "Functions return the value 'undefined' by default if they don't explicitly call 'return'.",
              "Arrow functions do not bind their own 'this' context, making them ideal for callbacks."
            ],
            commonMistakes: [
              "Forgetting the 'return' keyword inside multi-line functions, causing calculations to yield undefined.",
              "Adding unused input parameters, cluttering code layouts."
            ],
            bestPractices: [
              "Ensure each function performs exactly one single logical task.",
              "Name functions using active verbs to describe what they do (e.g., validateProfile)."
            ],
            interviewQuestions: [
              {
                question: "What is an arrow function and how does it differ from standard function nodes?",
                answer: "An arrow function uses a shorter syntax (=>) and does not bind its own 'this' context, inheriting 'this' from its surrounding scope."
              }
            ],
            practiceExercise: {
              instruction: "Write an arrow function named 'doubleVal' that accepts argument 'x' and returns double value (x * 2).",
              starterCode: "// Write arrows function below\n",
              hint: "const doubleVal = (x) => x * 2;",
              solution: "const doubleVal = (x) => x * 2;",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '');
                if (clean.includes("constdoubleVal=(x)=>x*2") || clean.includes("constdoubleVal=x=>x*2") || clean.includes("constdoubleVal=(x)=>{returnx*2")) {
                  return { success: true, message: "Fabulous! Arrow function evaluated correctly." };
                }
                return { success: false, message: "Check that doubleVal returns double of input argument." };
              }
            }
          },
          {
            id: "js-arrays",
            title: "Arrays",
            definition: "Arrays are structured, index-ordered lists used to store groups of data values under a single identifier.",
            explanation: "Arrays organize details sequentially from index 0. ES6 introduces powerful array iteration methods like map() (which transforms arrays) and filter() (which extracts items matching specific criteria).",
            useCases: [
              "Listing task name strings.",
              "Filtering logs by priority status.",
              "Rendering lists elements."
            ],
            syntax: "const tasks = ['A', 'B'];\nconst filtered = tasks.filter(t => t !== 'A');",
            codeExample: "const hours = [8, 9, 7];\nconst overTime = hours.filter(h => h > 8);",
            outputPreview: "Returns a new filtered array containing only index 9.",
            importantNotes: [
              "Array helper methods like filter() and map() return clean new arrays rather than modifying the original dataset.",
              "Array lengths are dynamic and adjust automatically as items are added or removed."
            ],
            commonMistakes: [
              "Attempting to read off-bounds indices (e.g., array[length]), which yields 'undefined'.",
              "Using mutable methods like push on constants without realising it modifies the array in place."
            ],
            bestPractices: [
              "Prioritize immutable array methods to avoid unexpected side effects.",
              "Check array validity using Array.isArray()."
            ],
            interviewQuestions: [
              {
                question: "What is the key difference between map() and forEach() methods?",
                answer: "map() returns a brand new modified array after running calculations, whereas forEach() executes code on each element without returning anything."
              }
            ],
            practiceExercise: {
              instruction: "Target and filter array 'scores' keeping only entries at least 70, storing outcome in 'passList'.",
              starterCode: "const scores = [60, 80, 95];\n// Declare passList below filtering scores array\n",
              hint: "const passList = scores.filter(s => s >= 70);",
              solution: "const scores = [60, 80, 95];\nconst passList = scores.filter(s => s >= 70);",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '');
                if (clean.includes("constpassList=scores.filter") && clean.includes(">=70")) {
                  return { success: true, message: "Perfect! Array filters compiled cleanly." };
                }
                return { success: false, message: "Ensure you filter scores correctly, keeping only entries >= 70." };
              }
            }
          },
          {
            id: "js-objects",
            title: "Objects",
            definition: "Objects are structured collections of key-value properties used to model complex items or records.",
            explanation: "JavaScript objects encapsulate related data in property keys, which can be accessed using standard dot notation or bracket notation.",
            useCases: [
              "Representing employee profile metadata cards.",
              "Handling payroll structures.",
              "Packaging task models."
            ],
            syntax: "const user = {\n  name: 'Sam',\n  role: 'Intern'\n};\nconsole.log(user.name);",
            codeExample: "const payroll = {\n  ctc: 30000,\n  allowances: 4000,\n  getGross: function() { return this.ctc + this.allowances; }\n};",
            outputPreview: "Accesses properties and runs object methods dynamically.",
            importantNotes: [
              "Configure complex objects using nested structures to model rich relational records.",
              "Use Object.freeze() to prevent properties from being modified."
            ],
            commonMistakes: [
              "Omitting standard comma separators when writing property keys.",
              "Incorrectly using arrow functions as object methods, causing 'this' context bindings to break."
            ],
            bestPractices: [
              "Maintain neat camelCase formatting for object properties.",
              "Use ES6 object destructuring to extract values cleanly."
            ],
            interviewQuestions: [
              {
                question: "How do you access object properties with dynamic keys?",
                answer: "Use bracket notation (e.g. object[variableKey]) instead of dot notation."
              }
            ],
            practiceExercise: {
              instruction: "Declare an object named 'profile' containing key 'displayName' set to 'Amit' and 'isIntern' set to 'true'.",
              starterCode: "// Write profile object below\n",
              hint: "const profile = { displayName: 'Amit', isIntern: true };",
              solution: "const profile = {\n  displayName: 'Amit',\n  isIntern: true\n};",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').replace(/"/g, "'");
                if (clean.includes("profile={") && clean.includes("displayName:'Amit'") && clean.includes("isIntern:true")) {
                  return { success: true, message: "Incredible! Object models constructed flawlessly." };
                }
                return { success: false, message: "Check that profile object contains specified properties." };
              }
            }
          },
          {
            id: "js-dom",
            title: "DOM",
            definition: "The DOM (Document Object Model) is the browser's parsed object tree representation of the loaded HTML document.",
            explanation: "JavaScript interacts with structural layouts by querying elements, updating content dynamically, and altering style rules in real time.",
            useCases: [
              "Selecting input variables from login fields.",
              "Altering loading spinners dynamically.",
              "Appending table rows."
            ],
            syntax: "const titleNode = document.querySelector('#main-title');\ntitleNode.textContent = 'Welcome Admin';",
            codeExample: "const cardNode = document.getElementById('card-id');\ncardNode.style.backgroundColor = 'blue';",
            outputPreview: "Element dynamically shifts background styling variables.",
            importantNotes: [
              "Use the safe querySelector() and querySelectorAll() methods to find elements matching standard CSS selectors.",
              "Always modify text using textContent rather than innerHTML to protect layouts against Cross-Site Scripting (XSS) attacks."
            ],
            commonMistakes: [
              "Querying DOM elements before the page has finished loading, resulting in null pointer errors at runtime.",
              "Using innerHTML to write untrusted client input into pages."
            ],
            bestPractices: [
              "Cache queried nodes in constants instead of querying the DOM repeatedly inside logical loops.",
              "Ensure scripts load cleanly."
            ],
            interviewQuestions: [
              {
                question: "Why should you prefer textContent over innerHTML to update element text?",
                answer: "textContent updates text parameters safely by treating content purely as raw text, whereas innerHTML compiles tags, exposing systems to script injection/XSS threats."
              }
            ],
            practiceExercise: {
              instruction: "Target element with ID 'title' and set its textContent property value to 'Task Passed'.",
              starterCode: "// Write DOM access below\n",
              hint: "Use document.getElementById('title').textContent = 'Task Passed';",
              solution: "document.getElementById('title').textContent = 'Task Passed';",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').replace(/"/g, "'");
                if (clean.includes("document.getelementbyid('title').textcontent='taskpassed'") || clean.includes("document.queryselector('#title').textcontent='taskpassed'")) {
                  return { success: true, message: "Brilliant DOM node manipulation accomplished!" };
                }
                return { success: false, message: "Ensure you query '#title' and assign textContent correctly." };
              }
            }
          },
          {
            id: "js-events",
            title: "Events",
            definition: "Events represent user activities or system updates (like page clicks or form submissions) that your JavaScript code can listen and react to.",
            explanation: "By appending active event listeners to DOM elements (addEventListener), developers can configure specific callback functions to run when interactions play out.",
            useCases: [
              "Triggering payroll processing on button clicks.",
              "Verifying input entries when focus flags shift.",
              "Capturing keyboard inputs."
            ],
            syntax: "const submitBtn = document.querySelector('#submit');\nsubmitBtn.addEventListener('click', (event) => {\n  console.log('Clicked!');\n});",
            codeExample: "const form = document.querySelector('form');\nform.addEventListener('submit', (e) => {\n  e.preventDefault();\n});",
            outputPreview: "Intercepts standard form submissions to prevent full-page refreshes.",
            importantNotes: [
              "Always use event.preventDefault() inside submit listeners to intercept form submissions and process variables locally.",
              "Clean up event listeners on removed elements to avoid memory leaks."
            ],
            commonMistakes: [
              "Forgetting the preventDefault() helper when handling form submissions, causing pages to reload instantly.",
              "Binding redundant event listeners."
            ],
            bestPractices: [
              "Leverage event delegation by listening on parent nodes to handle active lists children elegantly.",
              "Construct specific handlers."
            ],
            interviewQuestions: [
              {
                question: "What is event bubble propagation in browser contexts?",
                answer: "It is the standard browser process where an event triggered on a nested child element bubbles up through its parents in the DOM hierarchy."
              }
            ],
            practiceExercise: {
              instruction: "Bind a click event listener on variable 'btn' that calls console.log('Passed') when clicked.",
              starterCode: "const btn = document.querySelector('#btn-id');\n// Bind click listener below\n",
              hint: "Use btn.addEventListener('click', () => { console.log('Passed'); });",
              solution: "const btn = document.querySelector('#btn-id');\nbtn.addEventListener('click', () => {\n  console.log('Passed');\n});",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').replace(/"/g, "'");
                if (clean.includes("btn.addeventlistener('click',") && clean.includes("console.log('passed')")) {
                  return { success: true, message: "Top panel interactive linkages successfully configured." };
                }
                return { success: false, message: "Configure addEventListener click handler printing 'Passed'." };
              }
            }
          },
          {
            id: "js-fetch",
            title: "Fetch API",
            definition: "The Fetch API is the standard browser interface used to load resources asynchronously across networks.",
            explanation: "Fetch queries retrieve data from API endpoints, returning standard Promises that resolve to a response object.",
            useCases: [
              "Loading task ledger coordinates from central servers.",
              "Broadcasting user clock out records.",
              "Syncing payroll calculations."
            ],
            syntax: "fetch('https://api.com/tasks')\n  .then(response => response.json())\n  .then(data => console.log(data));",
            codeExample: "fetch('https://api.cyberbuds.team/status')\n  .then(res => res.json())\n  .catch(err => console.error(err));",
            outputPreview: "Resolves future actions asynchronously.",
            importantNotes: [
              "The Fetch utility only redirects to cath blocks on catastrophic network failures; standard HTTP error codes (like 404 or 500) must be handled manually using the response.ok property.",
              "Specify content headers when submitting JSON payloads."
            ],
            commonMistakes: [
              "Assuming response contents are parsed instantly (always call response.json() first).",
              "Omitting correct HTTP methods (like POST) when submitting new record fields."
            ],
            bestPractices: [
              "Always check the response.ok status checker before parsing body content.",
              "Provide fallbacks for network interruptions."
            ],
            interviewQuestions: [
              {
                question: "Why does standard fetch not fail on typical 404 error codes?",
                answer: "Fetch resolves successfully as long as a response is received from the server, even if the status code indicates an error. It only rejects on total network interruptions."
              }
            ],
            practiceExercise: {
              instruction: "Query the endpoint 'https://api.com/user' and print the resolved JSON details to the console using typical .then structures.",
              starterCode: "// Write standard Fetch chain below\n",
              hint: "fetch('https://api.com/user').then(r => r.json()).then(data => console.log(data));",
              solution: "fetch('https://api.com/user')\n  .then(res => res.json())\n  .then(data => {\n    console.log(data);\n  });",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').replace(/"/g, "'");
                if (clean.includes("fetch('https://api.com/user')") && clean.includes("r.json()") || clean.includes("res.json()")) {
                  return { success: true, message: "Network fetch sequence formatted correctly." };
                }
                return { success: false, message: "Verify that fetch calls 'https://api.com/user' and calls .json() callback." };
              }
            }
          },
          {
            id: "js-async-await",
            title: "Async/Await",
            definition: "Async/Await is the modern ES8 syntactic wrapper used to write clean, synchronous-looking asynchronous code.",
            explanation: "By appending the async prefix to functions, developers can use the await keyword to pause execution cleanly until promises resolve, catching unexpected errors using standard try/catch blocks.",
            useCases: [
              "Loading dashboard states synchronously on boot.",
              "Saving timesheet updates.",
              "Managing API sequences."
            ],
            syntax: "const updateTasks = async () => {\n  try {\n    const res = await fetch('url');\n    const data = await res.json();\n  } catch (e) {\n    console.error(e);\n  }\n};",
            codeExample: "const loadProfile = async () => {\n  const res = await fetch('https://api/profile');\n  return await res.json();\n};",
            outputPreview: "Waits dynamically for server results before continuing execution.",
            importantNotes: [
              "The await operator can only be used inside functions declared with the async prefix.",
              "Always wrap async code blocks inside try/catch statements to handle network errors gracefully."
            ],
            commonMistakes: [
              "Using the 'await' keyword inside normal functions that lack the 'async' prefix.",
              "Omiting try/catch blocks, resulting in unhandled promise rejections."
            ],
            bestPractices: [
              "Ensure asynchronous operations run in parallel when they don't depend on each other's results.",
              "Handle errors robustly."
            ],
            interviewQuestions: [
              {
                question: "What is the advantage of using async/await over raw .then links chains?",
                answer: "It makes async code significantly easier to read, write, and debug by using standard sequential loops and try/catch patterns."
              }
            ],
            practiceExercise: {
              instruction: "Construct an async function named 'fetchStaff' that awaits a fetch query to 'https://api.com/staff' and prints results.",
              starterCode: "// Write async fetchStaff below\n",
              hint: "async function fetchStaff() { const r = await fetch('https://api.com/staff'); const d = await r.json(); console.log(d); }",
              solution: "async function fetchStaff() {\n  const r = await fetch('https://api.com/staff');\n  const d = await r.json();\n  console.log(d);\n}",
              validate: (code: string) => {
                const clean = code.replace(/\s+/g, '').replace(/"/g, "'");
                if (clean.includes("asyncfunctionfetchStaff()") && clean.includes("awaitfetch('https://api.com/staff')")) {
                  return { success: true, message: "Phenomenal async operations! Javascript core credentials unlocked!" };
                }
                return { success: false, message: "Verify that async function fetchStaff awaits specified fetch endpoint." };
              }
            }
          }
        ]
      }
    ],
    finalProject: {
      title: "Interactive Clock Workspace",
      prompt: "Create an active digital clock script that tracks and updates view containers.",
      instructions: [
        "Declare a function named 'renderPulse' designed to update text elements with time strings.",
        "Query viewport target elements using safe querySelector selector rules pointing to ID '#timer'.",
        "Capture current timezone milliseconds variables by declaring new Date() instances.",
        "Use setInterval routines to trigger render updates precisely at 1000ms cycles."
      ],
      starterCode: "// Construct your interactive timing logic below\n",
      solution: "const renderPulse = () => {\n  const timerNode = document.querySelector('#timer');\n  if (timerNode) {\n    timerNode.textContent = new Date().toLocaleTimeString();\n  }\n};\nsetInterval(renderPulse, 1000);",
      hint: "Create renderPulse. Select selector '#timer' and update textContent with raw dynamic dates. Connect setInterval repeating renderPulse inside 1000ms boundaries.",
      requirements: [
        "Defines renderPulse arrow or standard function",
        "Safely selects #timer container using querySelector",
        "Generates dynamic Date records",
        "Binds setInterval loop scheduled at 1000ms intervals"
      ]
    }
  }
];
