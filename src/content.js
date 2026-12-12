// D385 Software Security and Testing — course content
// Step types:
//   learn : { title, text, code? }
//   mcq   : { q, code?, options[], answer (index), explain }
//   fill  : { q, code (use ___ for the blank), options[], answer (string), explain }
//   order : { q, items[] (in correct order), explain }
//   tf    : { q, answer (true/false), explain }

window.COURSE = {
  title: "SecureTest",
  subtitle: "D385 Software Security and Testing",
  units: [
    // ───────────────────────────── UNIT 1
    {
      id: "u1",
      title: "Web App Vulnerabilities",
      icon: "🕷️",
      color: "#ef4444",
      lessons: [
        {
          id: "u1l1",
          title: "Threats, CWE and OWASP",
          steps: [
            { type: "learn", title: "Why software security?",
              text: "A vulnerability is a weakness in code that an attacker can exploit. Secure coding means writing software that keeps working correctly even when someone sends it bad input on purpose. In D385 you practice this in Python: you find the weakness, fix it, and write tests that prove the fix works." },
            { type: "learn", title: "CWE and CVE",
              text: "CWE, the Common Weakness Enumeration, is a list of TYPES of coding mistakes. For example, CWE-89 is SQL injection and CWE-79 is cross-site scripting. CVE, Common Vulnerabilities and Exposures, is a list of SPECIFIC bugs found in real products. Remember it this way: CWE is the kind of mistake, CVE is one real case of it." },
            { type: "learn", title: "OWASP Top 10",
              text: "OWASP, the Open Worldwide Application Security Project, publishes the Top 10 web application risks. Key items are: Broken Access Control, Cryptographic Failures, Injection, Insecure Design, Security Misconfiguration, Vulnerable and Outdated Components, Identification and Authentication Failures, Software and Data Integrity Failures, Security Logging and Monitoring Failures, and Server-Side Request Forgery." },
            { type: "mcq", q: "What is the difference between CWE and CVE?",
              options: ["CWE lists weakness types; CVE lists specific vulnerabilities in real products", "CWE lists real bugs; CVE lists weakness types", "They are the same list", "CWE is only for Python"],
              answer: 0, explain: "CWE is a category of mistake, like SQL injection. CVE is a specific, numbered vulnerability in a real product." },
            { type: "mcq", q: "Which OWASP Top 10 category was ranked number one in the 2021 list?",
              options: ["Injection", "Broken Access Control", "Cryptographic Failures", "Insecure Design"],
              answer: 1, explain: "Broken Access Control moved to number one in 2021. It covers users doing things they should not be allowed to do." },
            { type: "tf", q: "True or false: CWE-89 is the weakness ID for SQL injection.",
              answer: true, explain: "Correct. CWE-89 is Improper Neutralization of Special Elements used in an SQL Command, which is SQL injection." }
          ]
        },
        {
          id: "u1l2",
          title: "SQL Injection",
          steps: [
            { type: "learn", title: "How SQL injection works",
              text: "SQL injection happens when user input is glued directly into a SQL query string. The attacker types SQL code instead of normal data, and the database runs it. The classic input is: quote, OR one equals one, dash dash. That makes the WHERE clause always true and comments out the rest.",
              code: "# VULNERABLE\nquery = \"SELECT * FROM users WHERE name = '\" + name + \"'\"\ncursor.execute(query)\n\n# name = \"' OR 1=1 --\"\n# SELECT * FROM users WHERE name = '' OR 1=1 --'" },
            { type: "learn", title: "The fix: parameterized queries",
              text: "Use parameterized queries, also called prepared statements. You write placeholders in the SQL, and pass the values separately. The database driver treats the values as data only, never as code. In Python's sqlite3 the placeholder is a question mark.",
              code: "# SAFE\ncursor.execute(\n    \"SELECT * FROM users WHERE name = ?\",\n    (name,)\n)" },
            { type: "fill", q: "Complete the safe query.",
              code: "cursor.execute(\"SELECT * FROM items WHERE id = ___\", (item_id,))",
              options: ["?", "' + item_id + '", "%s' % item_id", "{item_id}"], answer: "?",
              explain: "sqlite3 uses a question mark as the placeholder, and the value goes in the tuple." },
            { type: "mcq", q: "Which line is vulnerable to SQL injection?",
              options: ["cursor.execute(\"SELECT * FROM t WHERE id = ?\", (uid,))", "cursor.execute(f\"SELECT * FROM t WHERE id = {uid}\")", "cursor.execute(\"SELECT * FROM t WHERE id = :id\", {\"id\": uid})", "cursor.execute(\"SELECT * FROM t\")"],
              answer: 1, explain: "An f-string puts the user's value straight into the SQL text, so it can change the query. The others use placeholders or take no input." },
            { type: "tf", q: "True or false: escaping quotes by hand is as safe as using parameterized queries.",
              answer: false, explain: "Hand escaping is easy to get wrong. Parameterized queries are the recommended primary defense." },
            { type: "order", q: "Put the steps to fix an injection bug in order.",
              items: ["Find where input reaches the query", "Replace string building with placeholders", "Pass the values as a separate tuple", "Write a test that sends ' OR 1=1 --"],
              explain: "Locate the sink, parameterize it, pass values separately, then prove it with a malicious-input test." }
          ]
        },
        {
          id: "u1l3",
          title: "XSS and CSRF",
          steps: [
            { type: "learn", title: "Cross-site scripting (XSS)",
              text: "XSS happens when a web page shows user input without encoding it, so the browser runs the attacker's script. Stored XSS is saved in the database and shown to every visitor. Reflected XSS comes back right away from a request, like a search term. DOM-based XSS happens fully in the browser's JavaScript. The fix is output encoding, also called escaping, plus input validation and a Content Security Policy." },
            { type: "learn", title: "Escaping in Python",
              text: "Python's html.escape turns special characters into safe HTML entities. Flask templates using Jinja2 escape automatically, unless you mark text as safe with the safe filter or Markup.",
              code: "import html\nsafe = html.escape(\"<script>alert(1)</script>\")\n# &lt;script&gt;alert(1)&lt;/script&gt;" },
            { type: "learn", title: "Cross-site request forgery (CSRF)",
              text: "CSRF tricks a logged-in user's browser into sending a request they did not mean to send, like changing their password. The browser sends the cookie automatically. Defenses are anti-CSRF tokens in forms, the SameSite cookie attribute, and checking the Origin header." },
            { type: "mcq", q: "A comment field saves a script tag to the database and it runs for every visitor. What type of XSS is this?",
              options: ["Reflected XSS", "Stored XSS", "DOM-based XSS", "CSRF"], answer: 1,
              explain: "It is stored on the server and served to everyone, so it is stored, or persistent, XSS." },
            { type: "fill", q: "Escape user text before putting it into HTML.",
              code: "import html\noutput = html.___(user_comment)",
              options: ["escape", "encode", "strip", "quote"], answer: "escape",
              explain: "html.escape converts less-than, greater-than, ampersand and quotes into HTML entities." },
            { type: "mcq", q: "What is the main defense against CSRF?",
              options: ["Parameterized queries", "A unique anti-CSRF token checked on each state-changing request", "Hashing passwords", "Using HTTP GET for everything"],
              answer: 1, explain: "A secret token the attacker's site cannot read proves the request came from your own form." }
          ]
        },
        {
          id: "u1l4",
          title: "More Input Attacks",
          steps: [
            { type: "learn", title: "Command injection",
              text: "Command injection happens when input is passed to a shell. Never use os.system or subprocess with shell equals True on user input. Pass arguments as a list so no shell is involved.",
              code: "# VULNERABLE\nos.system(\"ping \" + host)\n\n# SAFE\nsubprocess.run([\"ping\", \"-c\", \"1\", host], check=True)" },
            { type: "learn", title: "Path traversal",
              text: "Path traversal uses dot dot slash to escape a folder and read files like etc slash passwd. Fix it by resolving the full path and checking it is still inside the allowed folder.",
              code: "base = os.path.realpath(\"uploads\")\npath = os.path.realpath(os.path.join(base, name))\nif not path.startswith(base + os.sep):\n    raise ValueError(\"bad path\")" },
            { type: "learn", title: "Unsafe deserialization and eval",
              text: "Python's pickle can run code while loading, so never unpickle data from an untrusted source. Use json instead. Never call eval or exec on user input. Use ast.literal_eval if you only need to parse simple Python values." },
            { type: "mcq", q: "Which call is safe for running ping on a user-supplied host?",
              options: ["os.system('ping ' + host)", "subprocess.run('ping ' + host, shell=True)", "subprocess.run(['ping', '-c', '1', host])", "eval('ping ' + host)"],
              answer: 2, explain: "A list of arguments with no shell means characters like a semicolon cannot start a second command." },
            { type: "tf", q: "True or false: pickle.loads is safe to use on data uploaded by users.",
              answer: false, explain: "Unpickling can run arbitrary code. Use json for untrusted data." },
            { type: "mcq", q: "A user requests the file ../../etc/passwd. What attack is this?",
              options: ["SQL injection", "Path traversal", "XSS", "Buffer overflow"], answer: 1,
              explain: "Dot dot slash sequences climb out of the intended folder. That is path, or directory, traversal." }
          ]
        }
      ]
    },

    // ───────────────────────────── UNIT 2
    {
      id: "u2",
      title: "REST & API Authentication",
      icon: "🔑",
      color: "#f59e0b",
      lessons: [
        {
          id: "u2l1",
          title: "REST Basics",
          steps: [
            { type: "learn", title: "What is a REST API?",
              text: "A REST API lets programs talk over HTTP. Each resource has a URL, and the HTTP method says what to do. GET reads, POST creates, PUT replaces, PATCH updates part of it, and DELETE removes. REST is stateless, which means each request must carry everything the server needs, including proof of who you are." },
            { type: "learn", title: "Status codes to know",
              text: "200 OK means success. 201 Created means a new resource was made. 400 Bad Request means the input was invalid. 401 Unauthorized really means not authenticated: the server does not know who you are. 403 Forbidden means it knows who you are, but you are not allowed. 404 Not Found. 429 Too Many Requests means you hit a rate limit. 500 is a server error." },
            { type: "mcq", q: "A logged-in normal user tries to call an admin-only endpoint. Which status code fits best?",
              options: ["401 Unauthorized", "403 Forbidden", "404 Not Found", "200 OK"], answer: 1,
              explain: "The user is authenticated but not authorized for this action, so 403 Forbidden." },
            { type: "mcq", q: "Which HTTP method should be used to create a new record?",
              options: ["GET", "POST", "DELETE", "HEAD"], answer: 1,
              explain: "POST creates a new resource. GET should never change data." },
            { type: "tf", q: "True or false: REST APIs are stateless, so every request must include its credentials.",
              answer: true, explain: "Correct. The server does not keep session state between requests, so each one carries a token or key." }
          ]
        },
        {
          id: "u2l2",
          title: "Authentication Methods",
          steps: [
            { type: "learn", title: "Authentication vs authorization",
              text: "Authentication answers: who are you? Authorization answers: what are you allowed to do? You always authenticate first, then authorize." },
            { type: "learn", title: "Common API auth methods",
              text: "Basic authentication sends username and password Base64 encoded in the Authorization header. Base64 is NOT encryption, so Basic auth must only be used over HTTPS. API keys are long secret strings sent in a header. Bearer tokens are sent as Authorization: Bearer, then the token. OAuth 2.0 is a framework that lets an app get a limited access token without seeing the user's password. OpenID Connect adds identity on top of OAuth 2.0.",
              code: "Authorization: Basic dXNlcjpwYXNz\nAuthorization: Bearer eyJhbGciOiJIUzI1NiJ9...\nX-API-Key: 9f8a7c..." },
            { type: "mcq", q: "Why must HTTP Basic authentication run over HTTPS?",
              options: ["Base64 is easily decoded, so credentials would be exposed", "Basic auth only works on port 443", "HTTPS makes the password longer", "It does not need HTTPS"],
              answer: 0, explain: "Base64 is just an encoding. Anyone who sees the traffic can decode the username and password." },
            { type: "mcq", q: "Which statement best describes OAuth 2.0?",
              options: ["A password hashing algorithm", "An authorization framework that issues limited access tokens to apps", "A type of SQL injection", "A logging library"],
              answer: 1, explain: "OAuth 2.0 delegates access using tokens with scopes, so the app never needs the user's password." },
            { type: "fill", q: "Complete the header that sends a token.",
              code: "headers = {\"Authorization\": \"___ \" + token}",
              options: ["Bearer", "Basic", "Token=", "Secret"], answer: "Bearer",
              explain: "Bearer tokens are sent as Authorization: Bearer followed by the token." },
            { type: "order", q: "Order the OAuth 2.0 authorization code flow.",
              items: ["App sends user to the authorization server", "User logs in and approves the scopes", "Server returns an authorization code", "App exchanges the code for an access token", "App calls the API with the access token"],
              explain: "Redirect, consent, code, token exchange, then API call." }
          ]
        },
        {
          id: "u2l3",
          title: "Tokens, JWTs and Passwords",
          steps: [
            { type: "learn", title: "JSON Web Tokens",
              text: "A JWT has three Base64URL parts separated by dots: header, payload, and signature. The payload is readable by anyone, so never put secrets in it. The signature proves the token was not changed. Always verify the signature, set an expiry with the exp claim, and reject the algorithm none.",
              code: "import jwt  # PyJWT\ndata = jwt.decode(token, SECRET, algorithms=[\"HS256\"])" },
            { type: "learn", title: "Storing passwords",
              text: "Never store passwords in plain text, and never use fast hashes like MD5 or SHA-1 for them. Use a slow, salted password hashing function such as bcrypt, scrypt, Argon2, or PBKDF2. A salt is random data added to each password so identical passwords get different hashes. Compare secrets with hmac.compare_digest to avoid timing attacks.",
              code: "import bcrypt\nhashed = bcrypt.hashpw(pw.encode(), bcrypt.gensalt())\nok = bcrypt.checkpw(pw.encode(), hashed)" },
            { type: "learn", title: "Other API protections",
              text: "Rate limiting stops brute-force and abuse. Account lockout or delays slow down password guessing. Multi-factor authentication adds something you have or are. Keep secrets like API keys out of source code: load them from environment variables or a secrets manager." },
            { type: "mcq", q: "Which is the best choice for storing user passwords?",
              options: ["MD5", "SHA-1", "bcrypt with a salt", "Base64"], answer: 2,
              explain: "bcrypt is slow on purpose and salted, which makes cracking much harder." },
            { type: "tf", q: "True or false: anyone holding a JWT can read its payload without the secret key.",
              answer: true, explain: "The payload is only Base64URL encoded. The key protects integrity, not confidentiality." },
            { type: "fill", q: "Load the API key safely.",
              code: "import os\nAPI_KEY = os.___(\"API_KEY\")",
              options: ["getenv", "system", "open", "eval"], answer: "getenv",
              explain: "os.getenv reads from an environment variable so the secret is not hardcoded." },
            { type: "mcq", q: "Why use hmac.compare_digest instead of == to compare tokens?",
              options: ["It is faster", "It takes the same time no matter where the strings differ, preventing timing attacks", "It hashes the token", "It works with integers"],
              answer: 1, explain: "A normal compare stops at the first different character, which leaks timing information." }
          ]
        }
      ]
    },

    // ───────────────────────────── UNIT 3
    {
      id: "u3",
      title: "Permissions & Identity",
      icon: "🛡️",
      color: "#8b5cf6",
      lessons: [
        {
          id: "u3l1",
          title: "Access Control Models",
          steps: [
            { type: "learn", title: "Least privilege",
              text: "The principle of least privilege says every user, process and service gets only the permissions it needs, and nothing more. Separation of duties splits critical tasks between people. Deny by default means access is refused unless a rule allows it." },
            { type: "learn", title: "Access control models",
              text: "DAC, Discretionary Access Control: the owner decides who gets access, like Linux file permissions. MAC, Mandatory Access Control: the system enforces labels like Secret and Top Secret. RBAC, Role-Based Access Control: permissions attach to roles like admin or editor, and users get roles. ABAC, Attribute-Based Access Control: rules use attributes like department, time, or location." },
            { type: "mcq", q: "Users get permissions by being assigned roles like 'editor' or 'admin'. Which model is this?",
              options: ["DAC", "MAC", "RBAC", "ABAC"], answer: 2,
              explain: "Role-Based Access Control ties permissions to roles." },
            { type: "mcq", q: "A rule allows access only during business hours from the HR department. Which model is this?",
              options: ["RBAC", "ABAC", "MAC", "DAC"], answer: 1,
              explain: "Time and department are attributes, so this is Attribute-Based Access Control." },
            { type: "tf", q: "True or false: deny by default means access is allowed unless a rule blocks it.",
              answer: false, explain: "It is the opposite. Everything is denied unless a rule explicitly allows it." }
          ]
        },
        {
          id: "u3l2",
          title: "Checking Permissions in Code",
          steps: [
            { type: "learn", title: "A permission decorator",
              text: "In Python web apps, a decorator can check the user's role before the view function runs. The check must happen on the server for every request. Hiding a button in the page is not security.",
              code: "from functools import wraps\n\ndef require_role(role):\n    def deco(fn):\n        @wraps(fn)\n        def wrapper(*args, **kwargs):\n            if role not in current_user.roles:\n                abort(403)\n            return fn(*args, **kwargs)\n        return wrapper\n    return deco\n\n@app.route(\"/admin\")\n@require_role(\"admin\")\ndef admin_panel(): ..." },
            { type: "learn", title: "IDOR",
              text: "Insecure Direct Object Reference, or IDOR, happens when the app trusts an ID from the request without checking ownership. For example, changing slash invoices slash 101 to 102 shows someone else's invoice. Fix it by checking that the record belongs to the current user.",
              code: "inv = Invoice.get(invoice_id)\nif inv.owner_id != current_user.id:\n    abort(403)" },
            { type: "mcq", q: "A user changes /orders/5001 to /orders/5002 in the URL and sees another customer's order. What is this?",
              options: ["XSS", "IDOR / broken access control", "SQL injection", "CSRF"], answer: 1,
              explain: "The app did not check ownership of the object, so it is an Insecure Direct Object Reference." },
            { type: "fill", q: "Return the right status when the role check fails.",
              code: "if \"admin\" not in current_user.roles:\n    abort(___)",
              options: ["403", "200", "301", "500"], answer: "403",
              explain: "403 Forbidden: known user, not allowed." },
            { type: "tf", q: "True or false: hiding the admin button in the HTML is enough to protect the admin page.",
              answer: false, explain: "An attacker can call the URL directly. Authorization must be checked on the server." }
          ]
        },
        {
          id: "u3l3",
          title: "Identity & Sessions",
          steps: [
            { type: "learn", title: "Identity and access management",
              text: "IAM covers identification, which is claiming who you are, authentication, which is proving it, authorization, which is what you may do, and accounting, which is logging what you did. Authentication factors are something you know, something you have, and something you are. Single sign-on lets one login work across many apps, often using SAML or OpenID Connect." },
            { type: "learn", title: "Secure sessions",
              text: "Session IDs must be long and random. Regenerate the session ID after login to stop session fixation. Set cookie flags: Secure sends the cookie only over HTTPS, HttpOnly blocks JavaScript from reading it, and SameSite limits cross-site sending. Expire sessions after inactivity and on logout.",
              code: "app.config.update(\n    SESSION_COOKIE_SECURE=True,\n    SESSION_COOKIE_HTTPONLY=True,\n    SESSION_COOKIE_SAMESITE=\"Lax\",\n)" },
            { type: "mcq", q: "Which cookie flag stops JavaScript from reading the session cookie, reducing XSS damage?",
              options: ["Secure", "HttpOnly", "SameSite", "Path"], answer: 1,
              explain: "HttpOnly hides the cookie from document.cookie." },
            { type: "mcq", q: "A password plus a code from a phone app is an example of what?",
              options: ["Single sign-on", "Multi-factor authentication", "RBAC", "Session fixation"], answer: 1,
              explain: "Something you know plus something you have is two factors." },
            { type: "fill", q: "Generate a secure random token in Python.",
              code: "import secrets\ntoken = secrets.___(32)",
              options: ["token_urlsafe", "randint", "random", "choice"], answer: "token_urlsafe",
              explain: "The secrets module is for security tokens. The random module is NOT secure for this." }
          ]
        }
      ]
    },

    // ───────────────────────────── UNIT 4
    {
      id: "u4",
      title: "Debugging & Log Analysis",
      icon: "🔍",
      color: "#06b6d4",
      lessons: [
        {
          id: "u4l1",
          title: "Debugging Python",
          steps: [
            { type: "learn", title: "Reading a traceback",
              text: "When Python crashes it prints a traceback. Read it from the bottom up. The last line names the exception type and message. The lines above show the call chain, with file names and line numbers, ending at the line that failed." },
            { type: "learn", title: "Using pdb",
              text: "pdb is Python's built-in debugger. Call breakpoint() to pause the program. Then use n for next line, s to step into a function, c to continue, p to print a variable, l to list code, and q to quit. Remove breakpoints before shipping code.",
              code: "def total(items):\n    breakpoint()   # pauses here\n    return sum(i.price for i in items)" },
            { type: "learn", title: "Exceptions done safely",
              text: "Catch specific exceptions, not a bare except. Do not show stack traces to users, because they leak file paths and code details. Log the details on the server and show a generic message instead. Fail securely: if something goes wrong, deny access rather than allow it.",
              code: "try:\n    value = int(user_input)\nexcept ValueError:\n    log.warning(\"bad number input\")\n    return \"Please enter a number\", 400" },
            { type: "mcq", q: "Where do you start reading a Python traceback?",
              options: ["The first line", "The last line, which names the exception", "The middle", "Only the file names"], answer: 1,
              explain: "The bottom line shows the exception type and message. The frames above lead up to it." },
            { type: "fill", q: "Pause execution in the debugger.",
              code: "def login(user):\n    ___()\n    check(user)",
              options: ["breakpoint", "pause", "debug", "stop"], answer: "breakpoint",
              explain: "breakpoint() starts pdb at that line." },
            { type: "mcq", q: "In pdb, which command steps INTO a function call?",
              options: ["n", "s", "c", "q"], answer: 1,
              explain: "s steps into. n runs the next line without going inside the call." },
            { type: "tf", q: "True or false: showing full stack traces to users in production helps security.",
              answer: false, explain: "It leaks internal details. Show a generic error and log the details privately." }
          ]
        },
        {
          id: "u4l2",
          title: "Python Logging",
          steps: [
            { type: "learn", title: "The logging module",
              text: "Use the logging module instead of print. The levels, from lowest to highest, are DEBUG, INFO, WARNING, ERROR, and CRITICAL. The default level is WARNING, so DEBUG and INFO messages are hidden unless you lower it.",
              code: "import logging\nlogging.basicConfig(\n    filename=\"app.log\",\n    level=logging.INFO,\n    format=\"%(asctime)s %(levelname)s %(message)s\",\n)\nlog = logging.getLogger(__name__)\nlog.info(\"user %s logged in\", user_id)" },
            { type: "learn", title: "What to log, and what not to",
              text: "Log security events: logins, failed logins, permission denials, input validation failures, and admin actions, with time, user, source IP, and result. NEVER log passwords, session tokens, API keys, or full card numbers. Watch for log injection: strip newline characters from user input so attackers cannot fake log lines." },
            { type: "order", q: "Order the logging levels from lowest to highest severity.",
              items: ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"],
              explain: "DEBUG, INFO, WARNING, ERROR, CRITICAL." },
            { type: "mcq", q: "What is the default logging level in Python?",
              options: ["DEBUG", "INFO", "WARNING", "ERROR"], answer: 2,
              explain: "WARNING. Lower messages are ignored unless you change the level." },
            { type: "mcq", q: "Which should NEVER be written to a log?",
              options: ["Failed login username", "Timestamp", "The user's password", "Source IP address"], answer: 2,
              explain: "Passwords and tokens must never be logged." },
            { type: "fill", q: "Log a failed login at the right level.",
              code: "log.___(\"failed login for %s from %s\", user, ip)",
              options: ["warning", "debug", "print", "critical"], answer: "warning",
              explain: "A single failed login is worth a WARNING. A flood of them might trigger an alert." }
          ]
        },
        {
          id: "u4l3",
          title: "Analyzing Logs",
          steps: [
            { type: "learn", title: "Spotting attacks in logs",
              text: "Look for patterns. Many failed logins for one user means brute force. Failed logins across many users from one IP means password spraying. Requests with quote OR 1 equals 1, or UNION SELECT, mean SQL injection attempts. Requests with dot dot slash mean path traversal. A burst of 404s can mean someone is scanning for hidden pages.",
              code: "10:01 WARNING failed login user=admin ip=203.0.113.9\n10:01 WARNING failed login user=admin ip=203.0.113.9\n10:01 WARNING failed login user=admin ip=203.0.113.9\n10:02 INFO    login ok   user=admin ip=203.0.113.9" },
            { type: "mcq", q: "Look at the log above. What most likely happened?",
              options: ["Normal user typo", "A brute-force attack that succeeded", "SQL injection", "XSS"], answer: 1,
              explain: "Rapid repeated failures from one IP, then a success, is a likely successful brute force." },
            { type: "mcq", q: "A log shows: GET /item?id=1 UNION SELECT username,password FROM users. What is this?",
              options: ["Path traversal", "SQL injection attempt", "CSRF", "Normal traffic"], answer: 1,
              explain: "UNION SELECT is a classic SQL injection payload." },
            { type: "mcq", q: "One IP tries the password 'Spring2027!' against 500 different usernames. What is this?",
              options: ["Brute force", "Password spraying", "Phishing", "IDOR"], answer: 1,
              explain: "One common password across many accounts is password spraying." },
            { type: "fill", q: "Count failed logins in a log file.",
              code: "fails = sum(1 for line in open(\"app.log\") if \"failed ___\" in line)",
              options: ["login", "select", "token", "debug"], answer: "login",
              explain: "A simple scan for the failed login message counts attempts." }
          ]
        }
      ]
    },

    // ───────────────────────────── UNIT 5
    {
      id: "u5",
      title: "Mitigations & Testing",
      icon: "🧪",
      color: "#22c55e",
      lessons: [
        {
          id: "u5l1",
          title: "Input Validation",
          steps: [
            { type: "learn", title: "Validate on the server",
              text: "Treat all input as untrusted. Validate on the server, because client-side checks can be skipped. Prefer an allow list, which says exactly what is allowed, over a deny list, which tries to block known bad things. Check type, length, format, and range. Then encode output for where it goes: HTML, SQL, or shell.",
              code: "import re\nUSERNAME = re.compile(r\"^[A-Za-z0-9_]{3,20}$\")\n\ndef valid_username(name):\n    return bool(USERNAME.fullmatch(name))" },
            { type: "mcq", q: "Which validation approach is stronger?",
              options: ["Deny list of bad characters", "Allow list of accepted patterns", "No validation, just escaping", "Client-side JavaScript only"], answer: 1,
              explain: "Allow lists accept only known-good input. Deny lists always miss something." },
            { type: "fill", q: "Make the regex match the WHOLE string.",
              code: "if pattern.___(value):\n    accept(value)",
              options: ["fullmatch", "search", "findall", "sub"], answer: "fullmatch",
              explain: "fullmatch requires the entire string to fit the pattern. search would accept bad text around a good part." },
            { type: "tf", q: "True or false: if the HTML form has maxlength=20, the server does not need to check length.",
              answer: false, explain: "Attackers can send requests directly. Always re-check on the server." }
          ]
        },
        {
          id: "u5l2",
          title: "Unit Testing with unittest",
          steps: [
            { type: "learn", title: "unittest basics",
              text: "Python's unittest module groups tests in a class that inherits from unittest.TestCase. Each test method name must start with test. Use assert methods like assertEqual, assertTrue, assertFalse, assertIn, and assertRaises. setUp runs before each test, tearDown after each test.",
              code: "import unittest\n\nclass TestLogin(unittest.TestCase):\n    def setUp(self):\n        self.db = make_test_db()\n\n    def test_rejects_injection(self):\n        self.assertFalse(login(self.db, \"' OR 1=1 --\", \"x\"))\n\n    def test_bad_input_raises(self):\n        with self.assertRaises(ValueError):\n            parse_age(\"abc\")\n\nif __name__ == \"__main__\":\n    unittest.main()" },
            { type: "fill", q: "Complete the test class.",
              code: "class TestAuth(unittest.___):\n    def test_hash(self): ...",
              options: ["TestCase", "Test", "Suite", "Runner"], answer: "TestCase",
              explain: "Test classes inherit from unittest.TestCase." },
            { type: "mcq", q: "Which method checks that code raises an exception?",
              options: ["assertEqual", "assertRaises", "assertTrue", "assertIsNone"], answer: 1,
              explain: "assertRaises, often used as a with block, passes only if the exception is raised." },
            { type: "mcq", q: "When does setUp run?",
              options: ["Once for the whole file", "Before each test method", "After all tests", "Only when a test fails"], answer: 1,
              explain: "setUp runs before every test method. setUpClass runs once per class." },
            { type: "tf", q: "True or false: unittest only runs methods whose names start with 'test'.",
              answer: true, explain: "The test loader looks for methods named test_something." }
          ]
        },
        {
          id: "u5l3",
          title: "pytest and Security Tests",
          steps: [
            { type: "learn", title: "pytest",
              text: "pytest uses plain functions and the plain assert statement. Fixtures supply test data. parametrize runs one test with many inputs, which is perfect for feeding a list of attack strings.",
              code: "import pytest\n\nATTACKS = [\"' OR 1=1 --\", \"<script>\", \"../../etc/passwd\"]\n\n@pytest.mark.parametrize(\"bad\", ATTACKS)\ndef test_rejects_attacks(bad):\n    assert not valid_username(bad)\n\ndef test_raises():\n    with pytest.raises(ValueError):\n        parse_age(\"-5\")" },
            { type: "learn", title: "Kinds of testing",
              text: "Unit tests check one function. Integration tests check parts working together. Regression tests make sure a fixed bug stays fixed. SAST, static analysis, scans source code without running it, like Bandit for Python. DAST, dynamic analysis, attacks the running app, like OWASP ZAP. Fuzzing sends huge amounts of random or malformed input. Penetration testing is a human simulating a real attacker." },
            { type: "fill", q: "Run one test with many inputs.",
              code: "@pytest.mark.___(\"payload\", ATTACKS)\ndef test_block(payload): ...",
              options: ["parametrize", "fixture", "skip", "repeat"], answer: "parametrize",
              explain: "pytest.mark.parametrize repeats the test for each value." },
            { type: "mcq", q: "Bandit scans Python source code for security issues without running it. What kind of testing is this?",
              options: ["DAST", "SAST", "Fuzzing", "Penetration testing"], answer: 1,
              explain: "Static Application Security Testing reads the code without executing it." },
            { type: "mcq", q: "After fixing an XSS bug, you add a test that sends the original payload. What is this test called?",
              options: ["Regression test", "Load test", "Smoke test", "Usability test"], answer: 0,
              explain: "A regression test keeps an old bug from coming back." },
            { type: "mcq", q: "Sending thousands of random, malformed inputs to find crashes is called?",
              options: ["Fuzzing", "Linting", "Mocking", "Refactoring"], answer: 0,
              explain: "Fuzz testing looks for crashes and unexpected behavior with bad input." }
          ]
        },
        {
          id: "u5l4",
          title: "Secure Development Lifecycle",
          steps: [
            { type: "learn", title: "Building security in",
              text: "A secure software development lifecycle adds security at every phase: security requirements, threat modeling during design, secure coding, code review and testing, then monitoring in production. Fixing a flaw early is much cheaper than fixing it after release. This is called shifting left." },
            { type: "learn", title: "Threat modeling with STRIDE",
              text: "STRIDE names six threat types. Spoofing identity, Tampering with data, Repudiation, which is denying an action, Information disclosure, Denial of service, and Elevation of privilege. Each one maps to a defense: authentication, integrity, logging, encryption, availability, and authorization." },
            { type: "learn", title: "Dependencies and config",
              text: "Keep third-party packages updated and scan them for known CVEs with tools like pip-audit. Pin versions in requirements.txt. Turn off debug mode in production: in Flask, never run with debug True on a live server, because the debugger can run code." },
            { type: "order", q: "Order the secure development lifecycle phases.",
              items: ["Requirements", "Design and threat modeling", "Implementation", "Testing", "Deployment and monitoring"],
              explain: "Requirements, design, code, test, deploy and monitor." },
            { type: "mcq", q: "In STRIDE, a user denies placing an order and there are no logs to prove it. Which threat is this?",
              options: ["Spoofing", "Tampering", "Repudiation", "Denial of service"], answer: 2,
              explain: "Repudiation is denying an action. Good audit logs counter it." },
            { type: "mcq", q: "Which tool checks your installed Python packages for known vulnerabilities?",
              options: ["pip-audit", "pdb", "black", "venv"], answer: 0,
              explain: "pip-audit compares your dependencies with vulnerability databases." },
            { type: "tf", q: "True or false: running Flask with debug=True in production is a security risk.",
              answer: true, explain: "The interactive debugger can let an attacker run code on the server." }
          ]
        }
      ]
    }
  ],

  glossary: [
    ["ABAC", "Attribute-Based Access Control: rules use attributes like role, department, time."],
    ["Allow list", "Accept only input that matches known-good patterns."],
    ["Authentication", "Proving who you are."],
    ["Authorization", "Deciding what an authenticated user may do."],
    ["Bandit", "SAST tool that scans Python code for security issues."],
    ["bcrypt", "Slow, salted password hashing function."],
    ["breakpoint()", "Built-in that pauses the program in pdb."],
    ["CSRF", "Cross-Site Request Forgery: tricks a logged-in browser into sending a request."],
    ["CVE", "A specific, numbered vulnerability in a real product."],
    ["CWE", "A category of software weakness, like CWE-89 SQL injection."],
    ["DAST", "Dynamic testing: attacking the running application."],
    ["Fuzzing", "Sending random or malformed input to find crashes."],
    ["HttpOnly", "Cookie flag that blocks JavaScript access."],
    ["IDOR", "Insecure Direct Object Reference: accessing objects by ID without ownership checks."],
    ["JWT", "JSON Web Token: header.payload.signature."],
    ["Least privilege", "Grant only the permissions needed."],
    ["OAuth 2.0", "Authorization framework issuing scoped access tokens."],
    ["OWASP Top 10", "List of the most critical web application risks."],
    ["Parameterized query", "SQL with placeholders; values passed separately."],
    ["pdb", "Python's built-in debugger."],
    ["pytest", "Python test framework using plain assert and fixtures."],
    ["RBAC", "Role-Based Access Control."],
    ["Regression test", "Test that keeps a fixed bug from returning."],
    ["Salt", "Random value added to each password before hashing."],
    ["SameSite", "Cookie flag that limits cross-site sending."],
    ["SAST", "Static analysis of source code without running it."],
    ["STRIDE", "Spoofing, Tampering, Repudiation, Information disclosure, DoS, Elevation of privilege."],
    ["unittest", "Python's built-in test framework based on TestCase classes."],
    ["XSS", "Cross-Site Scripting: injected script runs in a victim's browser."]
  ]
};
