// Ported from the CSC Puliampatti reference catalog.
export type CourseCategory = 'office' | 'development' | 'data' | 'cloud' | 'security';
export interface Course { id: string; code: string; title: string; category: CourseCategory; audience: string; duration: string; fee: string; description: string; objective: string; overview: string; outcomeHighlights: string[]; prerequisites: string; sections: { title: string; topics: string[] }[]; projects: string[] }

export const courses: Course[] = [
  {
    "id": "hdca-tally",
    "code": "HDCA",
    "title": "Honours Diploma in Computer Application (Tally)",
    "category": "office",
    "audience": "School final students / Graduates / Students pursuing a career in Computer",
    "duration": "450 Hrs",
    "fee": "Rs.49,500/-",
    "description": "Comprehensive software and accounting qualification combining office tools, web technologies, MySQL, TallyPrime, advanced Excel VBA, digital marketing and ChatGPT.",
    "objective": "Upon completion of this course, the participant acquires the advantage in choosing his / her career as an Application Programmer, Computerised Accountant, Web Programmer.",
    "overview": "This course has been tailor made as per the software industry requirement. It is a stepping stone for those who aspire to be a software professional.",
    "outcomeHighlights": [
      "Application Programmer",
      "Computerised Accountant",
      "Web Programmer",
      "Industry-tested Software Skills"
    ],
    "prerequisites": "No prior Computer knowledge is required.",
    "sections": [
      {
        "title": "I. End-User Application",
        "topics": [
          "Windows: Computer Fundamentals, Introduction to OS/GUI, Wordpad, Notepad, Paintbrush, Windows Explorer, Control Panel",
          "MS Word: Text and Documents, Indexes and Tables, Embedding Pictures, Table Manipulation, Mail Merge, Macros",
          "MS Excel: Formatting Cells, Charts, Pivot Table, Data Table, Forms, Scenarios, Goal Seek, Macros and Modules",
          "MS PowerPoint: Creating Presentations, OLE, Audio & Video Integration, Special Effects",
          "Internet: Email ID Creation, Receiving & Sending Emails, Chatting, Searching and Locating Information, Downloading"
        ]
      },
      {
        "title": "II. Front-End Language & Library",
        "topics": [
          "HTML5: HTML Basics, New Elements, Canvas, Multimedia, Form Elements, Semantic Tags",
          "CSS3: Syntax, Id, Class, Tag Styling, Text, Fonts, Links, Lists, Tables, Box Model, Text Effects, Transitions, Animations"
        ]
      },
      {
        "title": "III. Database Management System (MySQL)",
        "topics": [
          "Client / Server Concepts and Relational Model",
          "Data Definition using SQL (DDL): Modify Tables, ALTER TABLE, Add Columns, Indexes, Primary Keys",
          "Data Manipulation (DML): INSERT, DELETE, UPDATE Queries",
          "Data Querying: SELECT, WHERE, LIMIT, ORDER BY, GROUP BY, JOINs",
          "Constraints, Indexes, Views, Expressions and Grouping",
          "Functions: Math Functions, String Comparison, Date Operations",
          "JOINs, Subqueries and Advanced MySQL Query Processing"
        ]
      },
      {
        "title": "IV. Financial Accounting (TallyPrime)",
        "topics": [
          "Introduction to TallyPrime: 5 Steps Principles of Accounting, Maintaining Company Data, F11 Features, F12 Configure",
          "Masters: Groups, Ledgers, Chart of Accounts, Stock Groups, Stock Categories, Units of Measurement, Godowns, Stock Items",
          "Tally Vouchers: Accounting Vouchers, Inventory Vouchers",
          "Reports: Balance Sheet, Profit & Loss A/c, Ratio Analysis, Cash Flow and Fund Flow Statements, Ageing Analysis, Movement Analysis",
          "Advanced Accounting: Billwise Details, Cost Centres & Cost Categories, Voucher Classes, Multiple Currencies, Bank Reconciliation, Interest Calculation, Budgets & Scenario, Job Costing",
          "Advanced Inventory: Order Processing, Reorder Levels, Tracking Numbers, Batch-wise Details, Additional Cost Details, Bill of Materials, Price Lists",
          "System Administration: Consolidation of Accounts, Tally Vault, Security Control, Tally Audit, Backup & Restore, Split Company Data, Export/Import, ODBC Compliance",
          "Point of Sales (POS): Invoice Predetermination, Multi-payment Modes, Small & Smart Bills, POS Sales Register",
          "Multi-Language Support: Translation, Transliteration, System & Phonetic Keyboards",
          "Goods & Services Tax (GST): Purchase/Sales Returns, Interstate Trade, Exempted Items, Unregistered Dealer Purchases, Input Tax Credit (ITC) on Capital Goods, GST Computation & Forms",
          "TDS & TCS: Entries, Calculators, Reports, e-Returns",
          "Payroll: Payroll Masters, Attendance Recording, Payroll Vouchers, Salary Disbursement, Payslips, Pay Sheets, Payroll Registers, PF Introduction",
          "Add-on Features: WhatsApp Connect, Import from Excel, Live Interactive Dashboard"
        ]
      },
      {
        "title": "V. Advanced Excel & VBA Programming",
        "topics": [
          "Advanced Excel: Formatting, Lookup & Reference (VLOOKUP, INDEX-MATCH), Logical, Database, Date & Time, Math, Statistical and Text Functions",
          "Conditional Formatting, Database Connections, Data Sorting, Filtering, Pivot Tables & Pivot Charts",
          "VBA Overview: Variables, Conditional Logic, Strings, Programming Loops, Arrays, Subs & Functions",
          "Macros: Creating First Macro, Excel VBA Objects & Events, Error Handling, User Forms, External Data Connections, Automation Projects"
        ]
      },
      {
        "title": "VI. Digital Marketing & VII. ChatGPT",
        "topics": [
          "Digital Marketing: Traditional vs Digital, Organic vs Inorganic Marketing, Content Creation, Graphic Designing",
          "Social Media Marketing: Facebook, Instagram, YouTube Marketing",
          "Search Engine Marketing: Google Ads, Google Analytics",
          "ChatGPT: Free-to-use AI system for engaging conversations, insights, task automation and workflow efficiency"
        ]
      }
    ],
    "projects": [
      "Two mandatory projects using TallyPrime and VBA Excel",
      "Live simulated Accounting Management Projects",
      "Excel VBA automation tools and customized user applications"
    ]
  },
  {
    "id": "hdca-program",
    "code": "HDCA",
    "title": "Honours Diploma in Computer Application (Programming)",
    "category": "development",
    "audience": "School final students / Graduates / Students pursuing a career in Computer",
    "duration": "450 Hrs",
    "fee": "Rs.49,500/-",
    "description": "Premier software foundation diploma covering end-user applications, web development, MySQL, C, C++, Python, Advanced Python, digital marketing and ChatGPT.",
    "objective": "Upon completion of this course, the participant acquires the advantage in choosing his / her career as an Application Programmer, Create applications using object oriented programming concepts such as inheritance, polymorphism and virtual functions.",
    "overview": "This course has been tailor made as per the software industry requirement. It is a stepping stone for those who aspire to be a software professional.",
    "outcomeHighlights": [
      "Application Programmer",
      "OOP Mastery",
      "Python & C/C++ Development",
      "Full Software Foundations"
    ],
    "prerequisites": "No prior Computer knowledge is required.",
    "sections": [
      {
        "title": "I. End-User Application",
        "topics": [
          "Windows Fundamentals, OS/GUI, Wordpad, Notepad, Paintbrush, Windows Explorer, Control Panel",
          "MS Word, Excel (Formulas, Charts, Pivot Tables, Macros) & PowerPoint (OLE, Audio/Video)",
          "Internet: Email ID Creation, Receiving & Sending Emails, Chatting, Searching and Locating Information, Downloading"
        ]
      },
      {
        "title": "II. Front-End Language & Library",
        "topics": [
          "HTML5: HTML Basics, New Elements, Canvas, Multimedia, Form Elements, Semantic Tags",
          "CSS3: Syntax, Selectors, Box Model, Text Effects, Transitions, Animations"
        ]
      },
      {
        "title": "III. Database Management System (MySQL)",
        "topics": [
          "Client / Server Concepts, Relational Model, Data Definition using SQL (DDL)",
          "ALTER TABLE Queries (Add Column, Index, Primary Key), INSERT, DELETE, UPDATE Queries",
          "SELECT Queries: WHERE, LIMIT, ORDER BY, GROUP BY, JOINs",
          "Constraints, Indexes, Views, Math/String/Date Functions, Subqueries, Advanced Query Processing"
        ]
      },
      {
        "title": "IV. Programming Tools: C & OOPS Using C++",
        "topics": [
          "C Language: Data Types, Operators, Expressions, Conditional Compilation, Looping & Branching",
          "Arrays, Functions, Storage Classes, Structures and Unions, Pointers, Dynamic Memory Allocation",
          "File Handling, Linked Lists (Singly, Doubly, Circular), Bit Manipulation, Introduction to Data Structures",
          "OOPS Using C++: Input & Output Streams, Classes & Objects, Member Functions, Function Overloading",
          "Friend Functions & Classes, Operator Overloading, Constructor & Destructor, Inheritance, Polymorphism",
          "File Handling using Stream Classes, Instances, Templates"
        ]
      },
      {
        "title": "IV. Programming Tools: Python & Advanced Python",
        "topics": [
          "Python Core: Basic Syntax, Variables, Data Types, Operators, Conditionals, Nested Loops, Control Statements",
          "Strings, Lists, Tuples, Dictionaries, Functions, Arguments, Lambda Functions, Global & Local Scope",
          "Modules, Math & Random Modules, Packages, File Handling, Exception Handling",
          "OOPs Concepts: Classes, Objects, Attributes, Inheritance, Overloading, Overriding, Data Hiding, Polymorphism, Data Structures",
          "Advanced Python: MySQL Database Access, GUI Programming (Tkinter)",
          "Image Processing in Python with Pillow & OpenCV, Web Scraping"
        ]
      },
      {
        "title": "V. Digital Marketing & VII. ChatGPT",
        "topics": [
          "Digital Marketing: Traditional vs Digital, Content Creation, Graphic Designing, Social Media (Facebook, Instagram, YouTube), Google Ads, Google Analytics",
          "ChatGPT: Free-to-use AI system for engaging conversations, insights, task automation and workflow efficiency"
        ]
      }
    ],
    "projects": [
      "Two mandatory projects using C/C++ and Python",
      "Development of System / Graphical Utility",
      "Python web development, data science, and desktop applications"
    ]
  },
  {
    "id": "adr",
    "code": "ADR",
    "title": "Advanced Diploma in Data Analyst Using R",
    "category": "data",
    "audience": "Graduate / Post Graduate (Arts / Science / Commerce / IT), Engineering students and professionals",
    "duration": "150 Hrs",
    "fee": "Rs.45,600/-",
    "description": "Specialized data analytics program covering Advanced Excel, SQL, core R programming, exploratory data analysis, inferential statistics, regression modeling, R Shiny dashboards, and reproducible R Markdown reports.",
    "objective": "To develop basic proficiency in R programming for data analysis, enabling learners to work with datasets, perform simple statistical tasks, and create visualizations as a foundation for data science and analytics.",
    "overview": "By the end of the course, participants can confidently use R to analyze data and build simple, reproducible projects, forming a strong foundation for further study in data science and analytics.",
    "outcomeHighlights": [
      "R Programming",
      "Statistical Modeling",
      "R Shiny Dashboards",
      "Data Science Foundation"
    ],
    "prerequisites": "Familiarity with high school–level mathematics (algebra and basic statistics is helpful but not mandatory).",
    "sections": [
      {
        "title": "Advanced Excel for Data Analysis",
        "topics": [
          "Data cleaning and formatting, sorting, filtering, conditional formatting",
          "Formulas & functions (logical, text, date, lookup: VLOOKUP, INDEX-MATCH)",
          "Pivot tables and pivot charts, business reports and dashboards, importing and exporting data"
        ]
      },
      {
        "title": "SQL for Data Analysts",
        "topics": [
          "Introduction to databases and tables",
          "SELECT, WHERE, ORDER BY, Aggregate functions (SUM, COUNT, AVG), GROUP BY and HAVING",
          "JOINs (INNER, LEFT, RIGHT), Subqueries and nested queries, Case-based SQL problem solving"
        ]
      },
      {
        "title": "R Programming Fundamentals",
        "topics": [
          "R environment and RStudio",
          "Variables, data types, vectors, lists, matrices and data frames",
          "Control structures, writing reusable functions"
        ]
      },
      {
        "title": "Data Handling & Cleaning in R",
        "topics": [
          "Importing CSV and Excel files",
          "Data manipulation with dplyr, data reshaping using tidyr",
          "Handling missing values and outliers, data validation and consistency checks"
        ]
      },
      {
        "title": "Data Visualization & EDA (R)",
        "topics": [
          "Base R plotting, ggplot2 for professional visualizations",
          "Bar, line, scatter, box, histogram plots",
          "Exploratory Data Analysis (EDA) and insight storytelling through charts"
        ]
      },
      {
        "title": "Statistics for Data Analysis",
        "topics": [
          "Descriptive statistics, probability basics, normal and binomial distribution",
          "Sampling techniques, Central Limit Theorem, correlation and covariance"
        ]
      },
      {
        "title": "Inferential Statistics & Decision Making",
        "topics": [
          "Hypothesis testing framework, t-test and z-test",
          "ANOVA, Chi-square test, confidence intervals, practical decision interpretation"
        ]
      },
      {
        "title": "Regression & Analytics Modeling (R)",
        "topics": [
          "Simple linear regression, multiple regression",
          "Model interpretation, assumptions checking, business use cases"
        ]
      },
      {
        "title": "R Shiny – Interactive Dashboards & Reporting",
        "topics": [
          "Shiny UI and Server fundamentals, interactive plots and tables",
          "Filters, dropdowns, sliders, integrating analysis into dashboards, deploying Shiny applications",
          "Reporting & Documentation: R Markdown, reproducible reports, combining code, charts and explanations for stakeholders"
        ]
      }
    ],
    "projects": [
      "Capstone Project (End-to-End): Business problem understanding, data extraction using SQL, data analysis using Excel & R, statistical validation, dashboard creation using Shiny, final report and presentation"
    ]
  },
  {
    "id": "hdfd",
    "code": "HDFD",
    "title": "Honours Diploma in Full Stack Developer",
    "category": "development",
    "audience": "School Final / Diploma / Graduates / Engineering",
    "duration": "450 Hrs",
    "fee": "Rs.64,800/-",
    "description": "Flagship full-stack development credential covering C, C++, Java, Python, modern front-end (HTML5, CSS3, Bootstrap, Advanced JS, React JS), databases (MySQL, MongoDB), and back-end frameworks (Django & Spring Boot).",
    "objective": "After completing the program, you will be eligible for a variety of career opportunities and build your career in front-end developer, back-end developer, API, or full stack developer roles in organizations ranging from start-ups to Fortune 500 companies.",
    "overview": "This course is designed for beginners to specialize in program solving skills with Programming Languages and building the complete modern web sites with Front-End, Back-End and Web Framework technologies, Database Management Systems. Upon completion of this course, you are 100% fit for the campus placements.",
    "outcomeHighlights": [
      "Full Stack Placement Ready",
      "Java & Python Frameworks",
      "React JS & Modern Web",
      "Relational & NoSQL Databases"
    ],
    "prerequisites": "No prior Computer knowledge is required.",
    "sections": [
      {
        "title": "I. Programming Languages (C, C++, Java, Python)",
        "topics": [
          "C Language: Data Types, Operators, Expressions, Conditionals, Loops, Arrays, Functions, Pointers, Memory Allocation, Linked Lists, Bit Manipulation, Data Structures",
          "OOPS Using C++: Classes, Objects, Streams, Member Functions, Overloading, Friend Classes, Constructors, Inheritance, Polymorphism, Templates",
          "Java: Classes, Methods, Inheritance, Polymorphism, Interfaces, Packages, Garbage Collection, Exceptions, Collections, Generics, File Streams, Serialization, Multithreading, Networking, Sockets, JDBC, JFC / Swing",
          "Python: Syntax, Conditionals, Loops, Strings, Lists, Tuples, Dictionaries, Functions, Modules, Packages, File I/O, Exceptions, OOPs Concepts, Data Structures, MySQL Access, Tkinter, Image Processing (Pillow & OpenCV)"
        ]
      },
      {
        "title": "II. Front-End Language & Library",
        "topics": [
          "HTML5: HTML Basics, New Elements, Canvas, Multimedia, Form Elements, Semantic Tags",
          "CSS3: Syntax, Selectors, Box Model, Text Effects, Transitions, Animations",
          "Bootstrap: Responsive Layouts with Grids, Themes, Components, Building Forms",
          "Advanced JavaScript: Basics, Arrays, Functions, Objects, DOM Model, Event Handling, Arrow Functions, Closures, Array Filter & Reduce, Regular Expressions, OOPs, Promises, Async/Await",
          "React JS: Creating Apps, Components, Props and State, Event Handling, Routing, Hooks (useState, useEffect, useRef, useCallback, useContext), Server Integration with API Calls"
        ]
      },
      {
        "title": "III. Database Management System (MySQL & MongoDB)",
        "topics": [
          "MySQL: Relational Model, DDL (ALTER TABLE, Columns, Indexes, Primary Keys), DML (INSERT, DELETE, UPDATE), Queries (SELECT, WHERE, LIMIT, ORDER BY, GROUP BY, JOINs), Views, Functions, Subqueries, Advanced Query Processing",
          "MongoDB: Introduction to NoSQL Databases, CRUD Operations, Data Indexing & Aggregation, Working with Unstructured Data"
        ]
      },
      {
        "title": "IV. Web Framework: Elective - I (Django)",
        "topics": [
          "Django Framework: MVT Design Pattern, Template Tags, Filters, Forms Creation, Form Processing, Widgets, Validation, Models & ORM",
          "Building Web APIs using Django REST Framework, Generic Views, Serializers, Image Handling, Token Authentication, Postman API Testing"
        ]
      },
      {
        "title": "IV. Web Framework: Elective - II (Spring Boot)",
        "topics": [
          "Spring Boot: Annotations, CRUD Operations, Spring Data JPA, CrudRepository & JpaRepository, Custom Queries in JPA, Forms Development, Hibernate",
          "Java REST API, REST API Media Types, Exception Handling, Connecting Spring Boot with React"
        ]
      }
    ],
    "projects": [
      "Full-stack enterprise projects: E-Commerce Website",
      "Food Delivery Application",
      "Content Management System (CMS)",
      "Project Management Dashboard"
    ]
  },
  {
    "id": "dce",
    "code": "DCE",
    "title": "Diploma in Cybersecurity & Ethical Hacking",
    "category": "security",
    "audience": "10+2 / Diploma / Degree students",
    "duration": "150 Hrs",
    "fee": "Rs.45,600/-",
    "description": "Industry-standard cybersecurity and ethical hacking program covering Kali Linux, networking protocols, vulnerability assessment, penetration testing tools, web application security, defensive controls, and IT laws.",
    "objective": "Build practical skills to identify, prevent, and respond to cyber threats using ethical hacking techniques and modern security tools.",
    "overview": "This diploma program provides hands-on training in cybersecurity fundamentals and ethical hacking practices. Students learn how hackers think, how attacks are performed, and how to defend systems effectively.",
    "outcomeHighlights": [
      "Ethical Hacking Tools",
      "Vulnerability Assessment",
      "Web Application Security",
      "Defensive Systems & Cyber Law"
    ],
    "prerequisites": "Basic computer knowledge.",
    "sections": [
      {
        "title": "Lab Setup, Virtualization & Networking Essentials",
        "topics": [
          "Kali Linux / Ubuntu: Security lab environment setup, basic terminal workflow",
          "Virtualization: VirtualBox, VMware Workstation Player",
          "Networking Essentials: IP Addressing, Ports & Protocols, DNS, HTTP, HTTPS, LAN, WAN, TCP vs UDP, Firewalls",
          "Linux Essentials: File management (ls, cd, cp, mv, rm), Permissions (chmod, chown), Editors (nano, vi), System monitoring (ps, top, df, du), Network tools (ifconfig, ip a, iwconfig), Search (grep, find), Log analysis (/var/log)"
        ]
      },
      {
        "title": "Python for Cyber Use Cases & Fundamentals",
        "topics": [
          "Python: Variables, loops, conditions, functions, file handling, modules",
          "Security Scripts: Password strength checker, simple port scanner, log analysis, hash generation",
          "HTML Basics (Forms): Input fields, view source, understanding vulnerable code basics",
          "Cybersecurity Fundamentals: CIA Triad, Threat vs Vulnerability, Malware types, Phishing & Social Engineering, Encryption vs Hashing, Authentication basics"
        ]
      },
      {
        "title": "Ethical Hacking Workflow & Toolsets",
        "topics": [
          "Methodology: Reconnaissance, Scanning, Enumeration, Gaining Access, Maintaining Access, Reporting",
          "Reconnaissance & Scanning: Nmap, Netdiscover, Whois, nslookup, theHarvester",
          "Web Security Assessment: OWASP ZAP, Nikto, Dirb/Dirbuster, WhatWeb, Burp Suite",
          "Passwords & Exploitation: Hydra, John the Ripper, Hashcat, Metasploit Framework",
          "Traffic Analysis: Wireshark, Tcpdump"
        ]
      },
      {
        "title": "Web Application Security",
        "topics": [
          "Vulnerabilities: SQL Injection, Cross-Site Scripting (XSS), CSRF",
          "File upload attacks, Broken authentication, Security misconfigurations",
          "Hands-on Vulnerability Labs: DVWA, OWASP Juice Shop, bWAPP, Metasploitable2"
        ]
      },
      {
        "title": "Defensive Security & Cyber Laws",
        "topics": [
          "Defensive Tools: UFW Firewall, ClamAV Antivirus, Fail2Ban Intrusion Prevention",
          "Intrusion Detection: Snort, Security logs analysis",
          "Cyber Laws & Ethics: IT Act 2000, Ethical hacking rules, Legal vs illegal hacking, Responsible disclosure, Bug bounty basics"
        ]
      }
    ],
    "projects": [
      "Comprehensive penetration testing walkthrough on vulnerable lab targets (DVWA & Metasploitable2)",
      "Custom Python security utilities: Port scanner and password hash audit tool",
      "Defensive hardening and firewall configuration project"
    ]
  },
  {
    "id": "dfjd",
    "code": "DFJD",
    "title": "Diploma in Full Stack Java Developer",
    "category": "development",
    "audience": "Diploma / Graduates / Engineering Students",
    "duration": "150 Hrs",
    "fee": "Rs.43,200/-",
    "description": "End-to-end Java web development program covering HTML5, CSS3, Bootstrap, Advanced JavaScript, React JS, Core Java, MySQL, MongoDB, Spring Boot and Git.",
    "objective": "This course help participants to master both front-end and back-end Java technologies and accelerate their career as a full stack software developer.",
    "overview": "A Java full stack web developer is a developer with extensive knowledge and expertise in full stack tools and frameworks that works with java. This Full Stack Java Developer course is designed to give you an essence of front-end, middleware, and back-end Java web developer technologies. You will learn to build an end-to-end application and store data using MySql / MongoDB.",
    "outcomeHighlights": [
      "Java Full Stack",
      "Spring Boot REST APIs",
      "React Integration",
      "Enterprise MySQL & MongoDB"
    ],
    "prerequisites": "Basic knowledge of Computing.",
    "sections": [
      {
        "title": "Front-End Language & Library",
        "topics": [
          "HTML5: Basics, New Elements, Canvas, Multimedia, Form Elements, Semantic Tags",
          "CSS3: Syntax, Selectors, Box Model, Text Effects, Transitions, Animations",
          "Bootstrap: Responsive Layouts with Grids, Themes, Components, Building Forms",
          "Advanced JavaScript: Basics, Arrays, Functions, Objects, DOM Model, Event Handling, Arrow Functions, Closures, Array Filter & Reduce, Regular Expressions, OOPs, Promises, Async/Await",
          "React JS: Creating Apps, Templates, Components, Props and State, Event Handling, Routing, Hooks (useState, useEffect, useRef, useCallback, useContext), Server Integration with API Calls"
        ]
      },
      {
        "title": "Java Programming",
        "topics": [
          "Core Java: Data Types, Arrays, Functions, Classes, Methods, Inheritance, Polymorphism",
          "Interfaces, Packages, Garbage Collection, Exception Handling, Data Structures, Collections, Generics",
          "File Streams, Serialization, Multithreading, Networking, Socket Programming, JDBC, JFC / Swing"
        ]
      },
      {
        "title": "Database Management System (MySQL & MongoDB)",
        "topics": [
          "MySQL: Relational Model, Data Definition using SQL, Modify Tables, ALTER TABLE, Primary Keys, INSERT, DELETE, UPDATE, SELECT, WHERE, LIMIT, ORDER BY, GROUP BY, JOINs, Constraints, Views, Functions, Subqueries",
          "MongoDB: Introduction to NoSQL Databases, CRUD Operations, Data Indexing & Aggregation, Working with Unstructured Data"
        ]
      },
      {
        "title": "Web Framework (Spring Boot) & Code Management (Git)",
        "topics": [
          "Spring Boot Annotations, CRUD Operations, Spring Data JPA, CrudRepository & JpaRepository, findBy Methods, Custom Queries in JPA",
          "Forms Development, Hibernate, Java REST API, REST API Media Types, Exception Handling, Connecting Spring Boot with React",
          "Git: Setting up a Git Repository, Version Control, Branching & Merging, Collaboration"
        ]
      }
    ],
    "projects": [
      "End-to-end full-stack web application with Spring Boot backend, React frontend, and MySQL/MongoDB database"
    ]
  },
  {
    "id": "dfpd",
    "code": "DFPD",
    "title": "Diploma in Full Stack Python Developer",
    "category": "development",
    "audience": "Diploma / Graduates / Engineering Students",
    "duration": "150 Hrs",
    "fee": "Rs.43,200/-",
    "description": "Complete Python web development diploma with React JS front-end, Django back-end, MySQL and MongoDB database management, Advanced Python modules, and Git version control.",
    "objective": "This course help the participants to understand from basic to advance level in the application of Python.",
    "overview": "Python Full Stack Developer course is designed for beginners and developers to specialize in building complete modern web sites with Front-End, Back-End and Web Framework technologies, Database Management Systems. With rapid development in technologies, Python Full Stack Developer professionals are in demand.",
    "outcomeHighlights": [
      "Python Full Stack",
      "Django Web Framework",
      "React JS Integration",
      "REST APIs & Databases"
    ],
    "prerequisites": "Python programming language is mandatory.",
    "sections": [
      {
        "title": "Front-End Language & Library",
        "topics": [
          "HTML5: Basics, New Elements, Canvas, Multimedia, Form Elements, Semantic Tags",
          "CSS3: Syntax, Selectors, Box Model, Text Effects, Transitions, Animations",
          "Bootstrap: Responsive Layouts with Grids, Themes, Components, Building Forms",
          "Advanced JavaScript: Basics, Arrays, Functions, Objects, DOM Model, Event Handling, Arrow Functions, Closures, Array Filter & Reduce, Regular Expressions, OOPs, Promises, Async/Await",
          "React JS: Creating Apps, Templates, Components, Props and State, Event Handling, Routing, Hooks (useState, useEffect, useRef, useCallback, useContext), Server Integration with API Calls"
        ]
      },
      {
        "title": "Python Core & Advanced Python Programming",
        "topics": [
          "Python: History, Features, Syntax, Variables, Data Types, Operators, Conditionals, Loops, Strings, Lists, Tuples, Dictionaries, Functions, Modules, Packages, File I/O, Exceptions, OOPs (Classes, Objects, Inheritance, Overloading, Overriding, Data Hiding, Polymorphism)",
          "Advanced Python: MySQL Database Access, GUI Programming (Tkinter), Image Processing with Pillow & OpenCV, Web Scraping"
        ]
      },
      {
        "title": "Database Management System (MySQL & MongoDB)",
        "topics": [
          "MySQL: Relational Model, Data Definition using SQL, Modify Tables, ALTER TABLE, Primary Keys, INSERT, DELETE, UPDATE, SELECT, WHERE, LIMIT, ORDER BY, GROUP BY, JOINs, Constraints, Views, Functions, Subqueries",
          "MongoDB: Introduction to NoSQL Databases, CRUD Operations, Data Indexing & Aggregation, Working with Unstructured Data"
        ]
      },
      {
        "title": "Web Framework (Django) & Code Management (Git)",
        "topics": [
          "Django Framework: MVT Design Pattern, Template Tags, Filters, Forms Creation, Form Processing, Widgets, Validation, Forms in Templates, Models and ORM",
          "Building Web APIs using Django REST, Generic Views in Django Rest, Serializers, Working with Images, Token Authentication, Postman, Related Models, Contenttypes App",
          "Git: Setting up a Git Repository, Version Control, Branching & Merging, Collaboration"
        ]
      }
    ],
    "projects": [
      "Full-stack dynamic web portal with Django REST Framework backend and React front-end"
    ]
  },
  {
    "id": "dca-tally",
    "code": "DCA",
    "title": "Diploma in Computer Application (Tally)",
    "category": "office",
    "audience": "School Final / Diploma / B.Com / M.Com / MBA",
    "duration": "225 Hrs",
    "fee": "Rs.25,800/-",
    "description": "Foundation computer and accounting diploma combining Windows, Microsoft Office, Internet workflows, full TallyPrime with GST & Payroll, and ChatGPT productivity.",
    "objective": "Upon completion of this course the participant will have a thorough knowledge in Microsoft Office suite and TallyPrime.",
    "overview": "This course provides the participant the knowledge of MS-Office and Accounting which is the basic requirement of any organisation.",
    "outcomeHighlights": [
      "MS Office Suite",
      "TallyPrime Accounting",
      "GST & Payroll Computation",
      "ChatGPT for Office Work"
    ],
    "prerequisites": "No prior Computer knowledge is required.",
    "sections": [
      {
        "title": "End-User Application",
        "topics": [
          "Windows: Computer Fundamentals, Introduction to OS/GUI, Wordpad, Notepad, Paintbrush, Windows Explorer, Control Panel",
          "MS Word: Text and Documents, Indexes and Tables, Embedding Pictures, Table Manipulation, Mail Merge, Macros",
          "MS Excel: Formatting Cells, Charts, Pivot Table, Data Table, Forms, Scenarios, Goal Seek, Macros and Modules",
          "MS PowerPoint: Creating Presentations, OLE, Enhancing Presentations, Audio & Video, Special Effects",
          "Internet: Introduction to Internet, WWW, HTTP & E-mail, Creating E-mail ID, Receiving & Sending Emails, Chatting, Locating Information, Downloading"
        ]
      },
      {
        "title": "TallyPrime Core & Advanced Accounting",
        "topics": [
          "Principles of Accounting (5 Steps), Maintaining Company Data, F11 Features, F12 Configure",
          "Masters: Groups, Ledgers, Chart of Accounts, Stock Groups, Stock Categories, Units of Measurement, Godowns, Stock Items",
          "Tally Vouchers: Accounting and Inventory Vouchers",
          "Reports: Balance Sheet, Profit & Loss A/c, Ratio Analysis, Cash Flow & Fund Flow Statements, Ageing Analysis, Movement Analysis",
          "Advanced Accounting: Bill-wise Details, Cost Centres & Categories, Voucher Classes, Multiple Currencies, Bank Reconciliation, Interest Calculation, Budgets & Scenario, Job Costing"
        ]
      },
      {
        "title": "TallyPrime Inventory, Taxes, Payroll & Add-ons",
        "topics": [
          "Advanced Inventory: Order Processing, Reorder Levels, Tracking Numbers, Batch-wise Details, Additional Cost Details, Bill of Materials, Price Lists",
          "System Administration: Consolidation of Accounts, Tally Vault, Security Control, Tally Audit, Backup & Restore, Split Company Data, Export/Import, ODBC Compliance",
          "Point of Sales (POS): Multi-payment Modes, Small & Smart Bills, POS Sales Register",
          "Multi-Language Support: Translation, Transliteration, System & Phonetic Keyboards",
          "Goods & Services Tax (GST): Purchase/Sales Returns, Interstate Trade, Exempted Items, Unregistered Dealer Purchases, Input Tax Credit on Capital Goods, GST Computation & Forms",
          "TDS & TCS: Entries, Calculator, Reports, e-Returns",
          "Payroll: Configuring Payroll, Payroll Masters, Attendance Recording, Attendance-based Vouchers, Salary Disbursement, Payslips, Pay Sheets, Payroll Registers, PF Introduction",
          "Add-on Features: WhatsApp Connect, Import from Excel, Live Dashboard"
        ]
      },
      {
        "title": "AI Productivity Tool",
        "topics": [
          "ChatGPT: Free-to-use AI system for engaging conversations, insights, task automation and productivity"
        ]
      }
    ],
    "projects": [
      "Financial Accounting System and Inventory Control Project developed under expert faculty guidance"
    ]
  },
  {
    "id": "dca-programming",
    "code": "DCA",
    "title": "Diploma in Computer Application (Programming)",
    "category": "development",
    "audience": "School Final / Diploma / B.Sc. / M.Sc. / BCA / MCA / Engineering Student",
    "duration": "225 Hrs",
    "fee": "Rs.25,800/-",
    "description": "Foundational programming diploma combining Windows, Microsoft Office, Internet utilities, and intensive electives in C/C++ and Python with Advanced Python modules.",
    "objective": "Upon completion of this course the participant will have a thorough knowledge in Microsoft Office suite and can create application using object oriented concept.",
    "overview": "This course provides the participant the knowledge of programming which is the basic requirement of any student to enter into the world of computer.",
    "outcomeHighlights": [
      "MS Office Suite",
      "C & C++ Programming",
      "Python & GUI Development",
      "Object-Oriented Applications"
    ],
    "prerequisites": "No prior Computer knowledge is required.",
    "sections": [
      {
        "title": "End-User Application",
        "topics": [
          "Windows: Computer Fundamentals, Introduction to OS/GUI, Wordpad, Notepad, Paintbrush, Windows Explorer, Control Panel",
          "MS Word, Excel (Formulas, Charts, Pivot Tables, Macros) & PowerPoint (OLE, Audio/Video)",
          "Internet: Email ID Creation, Receiving & Sending Emails, Chatting, Searching and Locating Information, Downloading"
        ]
      },
      {
        "title": "Programming Tool: Elective - I (C & C++)",
        "topics": [
          "C Language: Data Types, Operators, Expressions, Conditional Compilation, Looping & Branching, Arrays, Functions, Storage Classes, Structures and Unions, Pointers, Memory Allocation, File Handling, Linked Lists, Circular Linked Lists, Bit Manipulation, Data Structures",
          "OOPS Using C++: Input & Output Streams, Classes & Objects, Member Functions, Overloading, Friend Functions & Classes, Operator Overloading, Constructor & Destructor, Inheritance, Polymorphism, Stream Classes, Templates"
        ]
      },
      {
        "title": "Programming Tool: Elective - II (Python & Advanced Python)",
        "topics": [
          "Python: History, Features, Basic Syntax, Variables, Data Types, Operators, Conditionals, Loops, Strings, Lists, Tuples, Dictionaries, Functions, Scope, Modules, Math & Random Modules, Packages, File I/O, Exceptions, OOPs Concepts, Data Structures",
          "Advanced Python Programming: MySQL Database Access, GUI Programming (Tkinter), Image Processing with Pillow & OpenCV, Web Scraping"
        ]
      },
      {
        "title": "AI Productivity Tool",
        "topics": [
          "ChatGPT: Free-to-use AI system for engaging conversations, insights, task automation and productivity"
        ]
      }
    ],
    "projects": [
      "Elective - I Project: Development of System / Graphical Utility",
      "Elective - II Project: Web development, data science, and desktop applications using Python"
    ]
  },
  {
    "id": "dcc",
    "code": "DCC",
    "title": "Diploma in Cloud Computing",
    "category": "cloud",
    "audience": "Individuals with a Bachelor’s Degree in IT or a related field",
    "duration": "150 Hrs",
    "fee": "Rs.45,000/-",
    "description": "Comprehensive cloud architecture and distributed data processing diploma covering cloud service models (IaaS, PaaS, SaaS), Hadoop ecosystem, Apache Spark, Apache Hive, and containerization with Docker & Kubernetes.",
    "objective": "This Course Provides a Comprehensive Understanding of Cloud Computing, Covering key Concepts, Benefits, Service Models (IaaS, PaaS, SaaS), and real-world Applications. Participants will gain hands-on experience in Data Processing, Storage, and Analytics, Preparing them for Practical Cloud-Based Solutions.",
    "overview": "Learners will explore fundamental cloud computing concepts, standard cloud services, clustering, storage, and deployment. By the end of the course, you’ll have a strong foundation for further cloud computing studies and to work with cloud-based solutions effectively.",
    "outcomeHighlights": [
      "Cloud Service Models (IaaS/PaaS/SaaS)",
      "Hadoop & Distributed Storage",
      "Apache Spark Big Data Engine",
      "Docker & Kubernetes Containers"
    ],
    "prerequisites": "Basic knowledge of Computer architecture, Networking, Programming, Operating systems, Databases, Security, and Privacy.",
    "sections": [
      {
        "title": "1. Introduction to Cloud Computing",
        "topics": [
          "Basics of Cloud Computing: Concepts, IaaS, PaaS, SaaS, Public, Private, Hybrid Clouds",
          "Benefits and Challenges: Scalability, Cost Efficiency, Flexibility, Security, Data Management"
        ]
      },
      {
        "title": "2. Hadoop Ecosystem",
        "topics": [
          "Hadoop Overview: History, Evolution, Components, Architecture (HDFS, YARN, MapReduce)",
          "HDFS: Architecture, HDFS Nodes, Block Storage, File Operations (Commands & Management)",
          "MapReduce: Programming Model, Mapper and Reducer, Job Configuration, Writing Jobs (Development & Testing)",
          "Hadoop Installation & Configuration: Setting up a Hadoop Cluster, Installation Steps, Basic Configuration, Daemon Management",
          "Data Ingestion: Flume (Setup & Usage), Sqoop (Data Import/Export Commands)",
          "Hadoop Ecosystem Tools: Apache Pig (Pig Latin Basics), Apache Oozie (Workflow Scheduling)"
        ]
      },
      {
        "title": "3. Apache Spark",
        "topics": [
          "Spark Overview: History, Components, Architecture, RDDs, DataFrames, Datasets",
          "Spark Installation & Configuration: Installation Process",
          "Core Spark Components: Spark SQL Basics, Spark Streaming (Real-time Processing), Spark MLlib (Machine Learning)",
          "Spark Programming: Writing Applications in Python, Scala, Java; Data Processing with DataFrames and RDDs",
          "Performance Tuning: Optimizing Jobs (Metrics & Tools), Resource Management Configuration"
        ]
      },
      {
        "title": "4. Apache Hive",
        "topics": [
          "Hive Overview: Architecture, Hive Metastore",
          "Hive Query Language: Basic Operations (DDL and DML Statements), Advanced Queries (Joins and Aggregations)",
          "Hive Configuration: Setup, Configuration and Integration with Hadoop",
          "Advanced Hive Features: UDFs (User-Defined Functions), Partitions and Bucketing (Optimization Techniques)"
        ]
      },
      {
        "title": "5. Open-Source Tools & Containerization",
        "topics": [
          "NoSQL Databases: HBase Overview (Architecture & Operations), Integration with Hadoop (Data Management)",
          "Containerization: Docker Basics (Container Management), Kubernetes Overview (Orchestration Basics)"
        ]
      }
    ],
    "projects": [
      "Distributed big-data pipeline setup using Hadoop cluster, Spark transformations, and Hive analytical reporting"
    ]
  },
  {
    "id": "adad",
    "code": "ADAD",
    "title": "Advanced Diploma in Artificial Intelligence & Data Science",
    "category": "data",
    "audience": "School Final / Diploma / B.Sc / B.C.A / M.Sc / M.C.A / Engineering Students",
    "duration": "150 Hrs",
    "fee": "Rs.43,200/-",
    "description": "Applied AI and data science diploma covering Python programming, MySQL, MongoDB, NumPy, Pandas, Matplotlib, Scikit-learn machine learning, TensorFlow & Keras deep learning, and Git.",
    "objective": "The objective of this course is to provide participants with comprehensive understanding of Artificial Intelligence (AI) and Data Science concepts, tools, and techniques. The course aims to empower learners to apply these skills to solve real-world problems and make data-driven decisions.",
    "overview": "Participants will gain hands-on experience with popular tools and frameworks such as TensorFlow and scikit-learn. Through a combination of theoretical knowledge and practical exercises, learners will develop the skills necessary to excel in the dynamic fields of AI and Data Science.",
    "outcomeHighlights": [
      "Python Data Science Stack",
      "Machine Learning with Scikit-learn",
      "Deep Learning (CNN/RNN/NLP)",
      "TensorFlow & Keras Implementation"
    ],
    "prerequisites": "Participants should have a very basic understanding of any of the programming languages is beneficial but not mandatory.",
    "sections": [
      {
        "title": "Language Skills: Python",
        "topics": [
          "Basic Syntax, Data Types, Control Flow, Functions and Modules",
          "File Handling, Exception Handling, List Comprehensions, Lambda Functions",
          "Object-Oriented Programming (OOP) Concepts"
        ]
      },
      {
        "title": "Data Management: MySQL & MongoDB",
        "topics": [
          "MySQL: Creating and Modifying Tables, Data Manipulation (INSERT, UPDATE, DELETE), Querying (SELECT, JOIN, GROUP BY), Aggregation Functions (SUM, AVG, COUNT), Subqueries",
          "MongoDB: NoSQL Databases, CRUD Operations, Data Indexing & Aggregation, Working with Unstructured Data"
        ]
      },
      {
        "title": "Data Wrangling: NumPy & Pandas",
        "topics": [
          "NumPy: Arrays and Array Operations, Indexing, Slicing, Mathematical Functions, Linear Algebra Operations, Random Module, Broadcasting",
          "Pandas: Series and DataFrame, Indexing and Selecting Data, Data Cleaning and Manipulation, Merging and Joining Data, Grouping and Aggregation, Handling Missing Data, Time Series Data"
        ]
      },
      {
        "title": "Data Visualization: Matplotlib",
        "topics": [
          "Basic Plotting (Line Plots, Scatter Plots, Bar Plots), Customizing Plots (Labels, Titles, Legends), Multiple Subplots, Histograms and Box Plots, 3D Plotting"
        ]
      },
      {
        "title": "Machine Learning: Scikit-learn",
        "topics": [
          "Data Preprocessing, Model Selection and Evaluation",
          "Supervised Learning Algorithms (Regression, Classification)",
          "Unsupervised Learning Algorithms (Clustering, Dimensionality Reduction), Pipelines"
        ]
      },
      {
        "title": "Deep Learning: TensorFlow & Keras",
        "topics": [
          "Basics of Neural Networks, CNN (Convolutional Neural Networks), RNN (Recurrent Neural Networks), NLP (Natural Language Processing)",
          "Building and Training Simple Models, Layers and Activation Functions, Loss Functions and Optimizers, Model Evaluation and Validation, Transfer Learning"
        ]
      },
      {
        "title": "Code Management: Git",
        "topics": [
          "Setting up a Git Repository, Version Control, Branching & Merging, Collaboration"
        ]
      }
    ],
    "projects": [
      "Supervised predictive modeling project with scikit-learn",
      "Computer vision image classification project using CNN with TensorFlow & Keras",
      "End-to-end data pipeline from raw data to model deployment and evaluation"
    ]
  },
  {
    "id": "adda",
    "code": "ADDA",
    "title": "Advanced Diploma in Data Analytics",
    "category": "data",
    "audience": "Diploma / Any Graduate",
    "duration": "150 Hrs",
    "fee": "Rs.43,200/-",
    "description": "Hands-on data analytics and visualization qualification covering Advanced Excel with VBA, MySQL, MongoDB, Matplotlib, Power BI dashboarding, Python data wrangling (NumPy, Pandas), and Git.",
    "objective": "The objective of this Data Analytics and Visualization course is to provide participants with a solid foundation in data analytics. The course aims to equip learners with the skills needed to efficiently analyze and visualize data for effective decision-making.",
    "overview": "Through hands-on exercises and practical examples, participants will develop a versatile skill set for data analytics and reporting.",
    "outcomeHighlights": [
      "Business Intelligence in Power BI",
      "Advanced Excel & VBA Macros",
      "SQL & NoSQL Querying",
      "Python Wrangling (Pandas/NumPy)"
    ],
    "prerequisites": "No prior coding experience is required.",
    "sections": [
      {
        "title": "Data Management: Excel",
        "topics": [
          "Formatting Worksheet, Conditional Formatting, Pivot Tables & Pivot Charts",
          "Formulas & Functions (VLOOKUP, INDEX-MATCH, SUMIF, etc.)",
          "Data Cleaning and Transformation, Data Validation and Sorting",
          "Macros, Excel VBA and User Forms, Connect with External Data, Creating an Automation Project"
        ]
      },
      {
        "title": "Data Management: MySQL & MongoDB",
        "topics": [
          "MySQL: Creating and Modifying Tables, Data Manipulation (INSERT, UPDATE, DELETE), Querying (SELECT, JOIN, GROUP BY), Aggregation Functions (SUM, AVG, COUNT), Subqueries",
          "MongoDB: Introduction to NoSQL Databases, CRUD Operations, Data Indexing & Aggregation, Working with Unstructured Data"
        ]
      },
      {
        "title": "Data Visualization: Matplotlib",
        "topics": [
          "Basic Plotting (Line, Scatter, Bar), Customizing Plots (Labels, Titles, Legends), Multiple Subplots, Histograms, Box Plots, 3D Plotting"
        ]
      },
      {
        "title": "Business Intelligence: Power BI",
        "topics": [
          "Connecting to Data Sources, Data Transformation and Cleaning",
          "Building Visualizations (Charts, Tables, Maps), Creating Dashboards",
          "Applying Filters and Slicers, Implementing Advanced Analytics in Power BI"
        ]
      },
      {
        "title": "Language Skills & Data Wrangling: Python, NumPy & Pandas",
        "topics": [
          "Python: Basic Syntax, Data Types, Control Flow, Functions, Modules, File Handling, Exception Handling, List Comprehensions, Lambda Functions, OOPs",
          "NumPy: Arrays, Indexing, Slicing, Math Functions, Linear Algebra, Random Module, Broadcasting",
          "Pandas: Series, DataFrame, Indexing, Data Cleaning, Merging, Joining, Grouping, Missing Data, Time Series"
        ]
      },
      {
        "title": "Code Management: Git",
        "topics": [
          "Setting up a Git Repository, Version Control, Branching & Merging, Collaboration"
        ]
      }
    ],
    "projects": [
      "Interactive executive Power BI business analytics dashboard",
      "Automated Excel financial and operational report using VBA macros",
      "Python data cleaning and exploratory analytics case study"
    ]
  },
  {
    "id": "dbda",
    "code": "DBDA",
    "title": "Diploma in Big Data Analytics",
    "category": "data",
    "audience": "Software Engineers, Professionals, Project Managers, Graduates, Undergraduates, and Career Changers Interested in Big Data",
    "duration": "150 Hrs",
    "fee": "Rs.45,000/-",
    "description": "Enterprise big data diploma covering large-scale data collection, data warehousing, Python analysis (NumPy, Pandas, Matplotlib), Hadoop (HDFS, MapReduce, YARN), Apache Spark, machine learning basics, and visualization tools.",
    "objective": "This Course Focuses on Acquiring Skills to Collect, Store, Process, and Analyze large Datasets, Using Specialized Tools to Extract Insights and Make Strategic Business Decisions.",
    "overview": "The course covers big data management and analysis, including data storage (Hadoop Distributed File System), processing frameworks (Apache Spark), data manipulation (SQL), and data visualization.",
    "outcomeHighlights": [
      "Big Data Architecture",
      "Hadoop & HDFS Cluster Storage",
      "Spark Distributed Computing",
      "Machine Learning & Visualization"
    ],
    "prerequisites": "Database Knowledge, Programming Skills, and Analytical Problem-Solving Abilities.",
    "sections": [
      {
        "title": "1. Big Data Analytics & Data Warehousing",
        "topics": [
          "What is Big Data? Characteristics (Volume, Velocity, Variety, Veracity, Value), Importance and Applications, Big Data Ecosystem and Tools",
          "Data Sources and Types: Structured, Semi-Structured, Unstructured",
          "Introduction to Data Warehousing, Tools and Techniques for Data Collection"
        ]
      },
      {
        "title": "2. Python for Data Analysis",
        "topics": [
          "Python Basics: Variables, Data Types, Loops, Functions, OOP",
          "NumPy: Arrays, Operations, Indexing, Slicing, Math Functions, Linear Algebra, Random Module, Broadcasting",
          "Pandas: Series, DataFrame, Indexing, Cleaning, Manipulation, Merging, Grouping, Missing Data, Time Series",
          "Matplotlib: Basic Plotting, Customizing Plots, Subplots, Histograms, Box Plots, 3D Plotting"
        ]
      },
      {
        "title": "3. Hadoop Distributed Storage & Processing",
        "topics": [
          "Overview of Hadoop and HDFS, Introduction to MapReduce",
          "Installing and Setting up Hadoop, Understanding YARN and its Role in Hadoop"
        ]
      },
      {
        "title": "4. Apache Spark & Distributed Analytics",
        "topics": [
          "Overview of Spark and Components (Spark Core, Spark SQL, Streaming, MLlib), Comparison of Spark and Hadoop",
          "Installing and Setting up Spark, Spark Cluster Architecture and Execution Model",
          "Data Loading and Processing with Spark, Data Transformations and Actions, Integrating Spark with Python, Working with Large-Scale Datasets"
        ]
      },
      {
        "title": "Machine Learning Basics & Big Data Visualization",
        "topics": [
          "Machine Learning: Supervised vs. Unsupervised Learning, Scikit-learn Overview, Simple Algorithms (Linear Regression, Classification)",
          "Big Data Visualization: Tools and Libraries (Matplotlib, Plotly, Seaborn), Creating Interactive Visualizations"
        ]
      }
    ],
    "projects": [
      "Large-scale dataset processing pipeline using Hadoop and Apache Spark with Python integration"
    ]
  },
  {
    "id": "adca",
    "code": "ADCA",
    "title": "Advanced Diploma in Computer Application",
    "category": "development",
    "audience": "Students, Career Changers, and Individuals looking to pursue a career in tech",
    "duration": "225 Hrs",
    "fee": "Rs.34,800/-",
    "description": "Comprehensive multi-paradigm programming qualification combining C, object-oriented C++, Core Java, Python, and Advanced Python programming with practical software projects.",
    "objective": "This course aims to provide a comprehensive understanding of programming by leveraging the strengths of both Java and Python. Students will gain proficiency in core programming principles, including object-oriented programming, data structures, and algorithms, equipping them with the skills needed for various tech careers.",
    "overview": "By learning both Java and Python, students can explore diverse career opportunities in Web Development, Data Science, Software Engineering and Mobile App Development.",
    "outcomeHighlights": [
      "C & C++ Foundations",
      "Java OOP & JDBC",
      "Python & GUI Applications",
      "Comprehensive Software Track"
    ],
    "prerequisites": "No prior coding experience is required. This course is designed for beginners and covers fundamental concepts from the ground up.",
    "sections": [
      {
        "title": "I. Programming Language: C Language",
        "topics": [
          "Data Types, Operators, Expressions, Conditional Compilation, Looping & Branching",
          "Arrays, Functions, Storage Classes, Structures and Unions, Pointers, Dynamic Memory Allocation",
          "File Handling, Linked Lists (Singly, Doubly, Circular), Bit Manipulation, Introduction to Data Structures"
        ]
      },
      {
        "title": "I. Programming Language: OOPS Using C++",
        "topics": [
          "Introduction to OOPS, Input & Output Streams, Classes & Objects, Member Functions, Function Overloading",
          "Friend Functions & Classes, Operator Overloading, Constructor & Destructor, Inheritance, Polymorphism",
          "File Handling using Stream Classes, Instances, Templates"
        ]
      },
      {
        "title": "I. Programming Language: Java",
        "topics": [
          "Data Types, Arrays, Functions, Classes, Methods, Inheritance, Polymorphism, Interfaces, Packages",
          "Garbage Collection, Exception Handling, Data Structures, Collection, Generics, File Streams, Serialization",
          "Multithreading, Networking, Socket Programming, JDBC, JFC / Swing"
        ]
      },
      {
        "title": "I. Programming Language: Python & Advanced Python",
        "topics": [
          "Python: History, Features, Basic Syntax, Variables, Data Types, Operators, Conditionals, Loops, Strings, Lists, Tuples, Dictionaries, Functions, Scope, Modules, Packages, File I/O, Exceptions, OOPs Concepts, Data Structures",
          "Advanced Python Programming: MySQL Database Access, GUI Programming (Tkinter), Image Processing with Pillow & OpenCV, Web Scraping"
        ]
      }
    ],
    "projects": [
      "Calculator App",
      "To-Do List Application",
      "Student Management System",
      "Number Guessing Game",
      "Chat Application",
      "Online Quiz System",
      "Expense Tracker"
    ]
  },
  {
    "id": "dmo",
    "code": "DMO",
    "title": "Diploma in MS-Office",
    "category": "office",
    "audience": "House Wife / Elders, Professionals, Executives, Secretaries and students",
    "duration": "75 Hrs",
    "fee": "Rs.14,400/-",
    "description": "Foundational office automation diploma covering Windows operating system, Microsoft Word, Excel, PowerPoint, and Internet tools with practical real-time workplace case studies.",
    "objective": "Upon completion of this course, the participant will be an expert in using all Windows products and surfing the internet.",
    "overview": "This course is a complete office suite preparing documentations, making graphs, displaying statistics, giving presentations using the MS-Office package and will enable the participants to handle any office work independently using computers.",
    "outcomeHighlights": [
      "Complete Office Suite",
      "Documentations & Presentations",
      "Data Sheets & Statistics",
      "Independent Computer Workplace Skills"
    ],
    "prerequisites": "No prior computer knowledge is required.",
    "sections": [
      {
        "title": "Windows Operating System",
        "topics": [
          "Computer Fundamentals, Introduction to OS/GUI",
          "Wordpad, Notepad, Paintbrush, Windows Explorer, Control Panel"
        ]
      },
      {
        "title": "MS Office Suite (Word, Excel & PowerPoint)",
        "topics": [
          "Word: Creating Text and Documents, Indexes & Tables, Embedding Pictures, Table Manipulation, Mail Merge, Macros",
          "Excel: Formatting Cells, Charts, Pivot Table, Data Table, Forms, Scenarios, Goal Seek, Macros and Modules",
          "PowerPoint: Creating Presentations, OLE, Enhancing Presentation, Adding Audio & Video, Special Effects"
        ]
      },
      {
        "title": "Internet & Real-Time Case Study",
        "topics": [
          "Internet: Creating E-mail ID, Receiving & Sending Emails, Chatting, Locating Information, Downloading",
          "Case Study: A case study reflecting a real-time workplace situation to give students confidence to manage any office work independently"
        ]
      }
    ],
    "projects": [
      "Comprehensive real-time office workflow case study spanning executive documentation, data reporting, and presentations"
    ]
  },
  {
    "id": "ccae",
    "code": "CCAE",
    "title": "Certificate Course in Advanced Excel",
    "category": "office",
    "audience": "BBA, MBA Students, Data Analyst, Auditor, BPOs, Call centres professionals, Data conversion technicians, Programmers",
    "duration": "75 Hrs",
    "fee": "Rs.19,800/-",
    "description": "Intensive advanced spreadsheet qualification covering complex formulas, database connections, PivotTables, charts, and complete Excel VBA macro programming and workflow automation.",
    "objective": "Upon completion of this course, the participant will be an expert in advanced Excel features including macro programming and functions.",
    "overview": "This course helps in promoting Excel professionals in advanced stage.",
    "outcomeHighlights": [
      "Advanced Formulas & Lookup",
      "Pivot Tables & Dynamic Dashboards",
      "VBA Macro Programming",
      "Spreadsheet Automation"
    ],
    "prerequisites": "Basic knowledge of MS Excel.",
    "sections": [
      {
        "title": "Advanced Excel Mastery",
        "topics": [
          "Introduction to MS Excel and Understanding Basic Working with it, Formatting Worksheet",
          "Working with Formulas/Functions: Lookup and Reference Functions (VLOOKUP, INDEX, MATCH), Logical Functions, Database Functions",
          "Date and Time Functions, Information Functions, Math and Trigonometry Functions, Statistical Functions, Text Functions",
          "Conditional Formatting, Connect to other Databases, Data Sorting and Filtering, Pivot Tables & Pivot Charts"
        ]
      },
      {
        "title": "VBA Programming & Automation",
        "topics": [
          "VBA Overview, VBA Programming Variables, Conditional Logic, String and String Functions",
          "Programming Loops, Programming Arrays, Subs and Functions",
          "Creating your first Macro, Excel VBA, Excel Objects, Excel Events, Excel VBA Error Handling",
          "Excel VBA and User Forms, Connect with external data, Work on automation project"
        ]
      }
    ],
    "projects": [
      "Automated spreadsheet tool with custom VBA macros, user forms, and external data extraction"
    ]
  },
  {
    "id": "adpp",
    "code": "ADPP",
    "title": "Advanced Diploma in Python Programming",
    "category": "development",
    "audience": "Diploma / Graduates / Engineering Students",
    "duration": "150 Hrs",
    "fee": "Rs.25,800/-",
    "description": "Specialized programming diploma covering C, C++, Core Python, OOPs, database access, Tkinter desktop GUI development, OpenCV image processing, and web scraping.",
    "objective": "Upon completion of this course, the participant will be in a position to create components for the net and integrate them.",
    "overview": "This course enables you with skills to do effective programming for internet applications. It teaches you advanced programming techniques for the internet.",
    "outcomeHighlights": [
      "C & C++ Architecture",
      "Core & Object-Oriented Python",
      "Tkinter GUI Applications",
      "Computer Vision & Web Scraping"
    ],
    "prerequisites": "Basic knowledge of Computing.",
    "sections": [
      {
        "title": "“C” Language",
        "topics": [
          "Data Types, Operators, Expressions, Conditional Compilation, Looping & Branching",
          "Arrays, Functions, Storage Classes, Structures and Unions, Pointers, Dynamic Memory Allocation",
          "File Handling, Linked Lists, Double Linked List, Circular Linked List, Bit Manipulation, Introduction to Data Structure"
        ]
      },
      {
        "title": "OOPS Using C++",
        "topics": [
          "Introduction to OOPS, Input & Output Streams, Classes & Objects, Member Functions, Function Overloading",
          "Friend Functions & Classes, Operator Overloading, Constructor & Destructor, Inheritance, Polymorphism",
          "File handling using Stream Classes, Instances, Templates"
        ]
      },
      {
        "title": "Python Core Programming",
        "topics": [
          "Introduction to Python, History, Features, Working with Python, Basic Syntax, Variables, Data Types, Operators, Expressions",
          "Conditional Statements (If, If-else, Nested if-else), Looping (For, While, Nested loops), Control Statements (Break, Continue, Pass)",
          "String Manipulation, Basic Operations, String slices, Lists, Tuples, Dictionaries, Functions, Arguments, Anonymous functions, Scope",
          "Modules, Math module, Random module, Packages, Input-Output, File Handling, Exception Handling",
          "OOPs Concepts: Class and Object, Attributes, Inheritance, Overloading, Overriding, Data Hiding, Polymorphism, Data Structures"
        ]
      },
      {
        "title": "Advanced Python Programming",
        "topics": [
          "MySQL Database Access",
          "GUI Programming (Tkinter)",
          "Image Processing in Python with Pillow & OPENCV",
          "Web Scraping"
        ]
      }
    ],
    "projects": [
      "Desktop GUI application using Tkinter with MySQL database connectivity",
      "Image processing utility using Pillow and OpenCV",
      "Automated web scraper extracting and parsing structured web data"
    ]
  },
  {
    "id": "adjp",
    "code": "ADJP",
    "title": "Advanced Diploma in Java Programming",
    "category": "development",
    "audience": "Diploma / Graduates / Engineering Students",
    "duration": "150 Hrs",
    "fee": "Rs.25,800/-",
    "description": "Focused software diploma covering C, C++, HTML, CSS3, Core Java, multithreading, socket networking, JDBC, and internet-ready Java components.",
    "objective": "Upon completion of this course, the participant will be in a position to create components for the net and integrate them.",
    "overview": "This course enables you with skills to do effective programming for internet applications. It teaches you advanced programming techniques for the internet.",
    "outcomeHighlights": [
      "C & C++ Foundations",
      "Web Basics (HTML/CSS3)",
      "Core Java & Multi-threading",
      "Socket Programming & JDBC"
    ],
    "prerequisites": "Basic knowledge of Computing.",
    "sections": [
      {
        "title": "“C” Language & OOPS Using C++",
        "topics": [
          "C Language: Data Types, Operators, Expressions, Conditional Compilation, Looping & Branching, Arrays, Functions, Storage Classes, Structures, Unions, Pointers, Memory Allocation, File Handling, Linked Lists, Circular Linked Lists, Bit Manipulation, Data Structures",
          "OOPS Using C++: Input & Output Streams, Classes & Objects, Member Functions, Overloading, Friend Classes, Operator Overloading, Constructors, Inheritance, Polymorphism, Stream Classes, Templates"
        ]
      },
      {
        "title": "Web Basics: HTML & CSS3",
        "topics": [
          "HTML: Tags, Links, Anchors, Adding Pictures, Lists, Tables, Frames, Forms, Menu Controls",
          "CSS3: Syntax, Id, Class, Tag Styling, Text, Fonts, Links, Lists, Tables, Box Model, Text Effects, Transitions, Animations"
        ]
      },
      {
        "title": "Java Programming",
        "topics": [
          "Data Types, Arrays, Functions, Classes, Methods, Inheritance, Polymorphism, Interfaces, Packages",
          "Garbage Collection, Exception Handling, Data Structures, Collection, Generics, File Streams, Serialization",
          "Multi Threading, Networking, Socket Programming, JDBC, JFC / Swing"
        ]
      }
    ],
    "projects": [
      "Web-based applications like online reservation system, online share trading, or live website",
      "Interactive client-server Java components for internet applications"
    ]
  },
  {
    "id": "tally-prime",
    "code": "CCA",
    "title": "TallyPrime - Certified Computer Accountant (CCA)",
    "category": "office",
    "audience": "B.Com., M.Com., BCA., BCS., ICWA, CA, ACS, CFA, MBA, Accounting professional and +2 Students",
    "duration": "115 Hrs",
    "fee": "Rs.23,400/-",
    "description": "Gold-standard TallyPrime accounting credential covering complete financial accounting, inventory, GST compliance, TDS/TCS, payroll, WhatsApp Connect, and live simulated industrial projects.",
    "objective": "Upon completion of this course the candidate will get exposed to all features of TallyPrime and to cater financial needs of any business organization.",
    "overview": "This course extensively covers TallyPrime with Live examples based on industrial verticals.",
    "outcomeHighlights": [
      "Tally Certified Qualification",
      "GST E-Invoicing & E-Way Bills",
      "TDS/TCS & Payroll Compliance",
      "Live Simulated Industrial Projects"
    ],
    "prerequisites": "Basic knowledge in Accounting.",
    "sections": [
      {
        "title": "Introduction to TallyPrime & Masters",
        "topics": [
          "Principles of Accounting – 5 Steps, Maintaining Company Data, F11 Features, F12 Configure",
          "Masters: Group, Ledger, Chart of Accounts, Stock Group, Stock Category, Unit of Measurement, Godown, Stock Item",
          "Tally Vouchers: Accounting Vouchers, Inventory Vouchers"
        ]
      },
      {
        "title": "Reports & Advanced Accounting",
        "topics": [
          "Reports: Balance Sheet, P & L A/c, Ratio Analysis, Cash Flow & Fund Flow Statements, Ageing Analysis, Movement Analysis",
          "Advanced Accounting: Billwise Details, Cost Centres and Cost Categories, Voucher Classes, Multiple Currencies, Bank Reconciliation, Interest Calculation, Budgets & Scenario, Job Costing"
        ]
      },
      {
        "title": "Advanced Inventory & System Administration",
        "topics": [
          "Advanced Inventory: Order Processing, Reorder Levels, Tracking Numbers, Batch-wise Details, Additional Cost Details, Bill of Materials, Price List",
          "System Administration: Consolidation of Accounts, Tally Vault, Security Control, Tally Audit, Backup and Restore, Split Company Data, Export and Import of Data, ODBC Compliance",
          "Point of Sales (POS): Multi-payment Modes, Small & Smart Bills, POS Sales Register",
          "Multi Language: Supporting OS, Translation or Transliteration, System & Phonetic Keyboards"
        ]
      },
      {
        "title": "Goods & Services Tax (GST), TDS, TCS & Payroll",
        "topics": [
          "GST: Purchase/Sales Returns, Interstate Trade, Exempted Items, Purchases from Unregistered Dealers, Input Tax Credit (ITC) on Capital Goods, GST Computation & Forms",
          "TDS & TCS: Entry, Calculator, Reports, e-Returns",
          "Payroll: Configuring Tally for Payroll, Payroll Masters, Attendance Recording, Salary Disbursement Vouchers, Payslips, Pay Sheets, Payroll Statements, Payroll Registers, Attendance Registers, Provident Fund Introduction"
        ]
      },
      {
        "title": "Add-On Features & Live Projects",
        "topics": [
          "Add-on Features: WhatsApp Connect, Import from Excel, Live Interactive Dashboard",
          "Live simulated accounting management projects based on real commercial verticals"
        ]
      }
    ],
    "projects": [
      "Live simulated Accounting Management Project covering end-to-end trading, manufacturing, and service business accounts"
    ]
  }
];
