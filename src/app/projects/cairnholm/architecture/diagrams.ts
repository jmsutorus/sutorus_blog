export const overviewDiagram = `flowchart TB
  Browser["Browser / PWA<br/>signed-in user"]

  subgraph fe["homepage — Next.js, Firebase App Hosting"]
    UI["App Router UI<br/>components/widgets/*"]
    Proxy["app/api/* proxy routes<br/>earthboundFetch()"]
    ImgSvc["lib/services/image-processor.ts"]
  end

  subgraph api["earthbound_api — Hono on Deno, Cloud Run"]
    REST["REST endpoints<br/>endpoints/*.ts (54 domains)"]
    Chat["/chat<br/>Gemini-backed assistant"]
    MCP["/mcp<br/>Model Context Protocol server"]
    AuthMw["middleware/auth.ts"]
  end

  subgraph bgsvc["notification-service — Cloud Functions"]
    Sched["Scheduled jobs<br/>nudges · insights · chronicle"]
    Notif["manageNotificationTask<br/>sendNotification"]
  end

  subgraph mediasvc["image_processing — FastAPI, Cloud Run"]
    Conv["POST /convert-to-webp"]
  end

  Neon[("Neon Postgres")]
  Storage[("Firebase Storage / Firestore")]
  FAuth["Firebase Auth"]
  Gemini["Google Gemini API"]
  FCM["Firebase Cloud Messaging"]
  MCPClient["External MCP client<br/>e.g. Claude Desktop"]
  Shared["shared types package<br/>Zod schemas via JSR"]

  Browser -- HTTPS --> UI
  Browser -. sign-in .-> FAuth
  UI --> Proxy
  UI --> Storage
  Proxy -- "OIDC token + Firebase ID token" --> REST
  Proxy --> ImgSvc
  ImgSvc -- OIDC token --> Conv
  REST --> AuthMw
  REST --> Neon
  Chat --> Neon
  Chat --> Gemini
  MCP --> AuthMw
  MCPClient -- Firebase ID token --> MCP
  Sched --> Neon
  Sched --> Gemini
  Sched --> Notif
  Notif --> FCM
  FCM -. push .-> Browser
  Shared -. types .-> UI
  Shared -. types .-> REST`;

export const authDiagram = `sequenceDiagram
  actor U as User
  participant FB as Firebase Auth<br/>client SDK
  participant NA as /api/auth/firebase-session
  participant Sess as Session cookie
  participant SC as Server component<br/>/ server action
  participant EF as earthboundFetch()
  participant API as earthbound_api<br/>middleware/auth.ts
  participant MCPc as External MCP client

  U->>FB: Sign in (Google / email)
  FB-->>U: Firebase ID token
  U->>NA: POST id token
  NA->>Sess: create session (stores idToken)
  Sess-->>U: session cookie

  SC->>EF: request data
  EF->>EF: attach Google OIDC token (Cloud Run IAM)
  EF->>EF: attach Firebase ID token (Authorization header)
  EF->>API: HTTPS request
  API->>API: verify Firebase token, match ?userId=
  API-->>EF: response

  MCPc->>API: POST /mcp + Firebase ID token
  API->>API: mcp/auth.ts authenticateRequest()
  API-->>MCPc: tool result, scoped to userId`;

export const onboardingDiagram = `flowchart LR
  Start(["Sign up"]) --> Welcome["Trailhead<br/>branded welcome"]
  Welcome --> Trails["Trails<br/>pick nav items"]
  Trails -- "updateOnboardingData()<br/>nav_preferences" --> UserRow[("user table")]
  Trails --> Basecamp["Basecamp<br/>birthday, units, photo (optional)"]
  Basecamp -- "updateOnboardingData()" --> UserRow
  Basecamp --> Ranger["Ranger<br/>scripted chat preview"]
  Ranger --> Summit["Summit<br/>cairn capstone"]
  Summit -- "completeOnboarding()<br/>onboarded = true" --> UserRow
  Summit --> Transition["AscentTransition wipe"] --> Home["/home"]`;

export const chatDiagram = `sequenceDiagram
  actor U as User
  participant UI as Chat UI<br/>page-client.tsx
  participant Proxy as /api/chat/session
  participant Svc as chat/service.ts
  participant Router as chat/router.ts
  participant Gemini as Gemini<br/>chat/genai.ts
  participant Tools as chat/tools.ts
  participant DB as Neon Postgres

  U->>UI: Ask a question
  UI->>Proxy: POST message + Firebase ID token
  Proxy->>Svc: forward with userId
  Svc->>Router: classify complexity
  Router-->>Svc: simple or analytical
  Svc->>Gemini: generateContent(system prompt, tool set, history)
  Gemini-->>Svc: requests a tool call, e.g. get_habits
  Svc->>Tools: execute tool
  Tools->>DB: query
  DB-->>Tools: rows
  Tools-->>Svc: tool result
  Svc->>Gemini: resume with tool result
  Gemini-->>Svc: final answer (+ structured data)
  Svc->>DB: save turn (chat/history.ts)
  Svc-->>Proxy: streamed response
  Proxy-->>UI: chunks
  UI-->>U: text reply or rich card`;

export const notificationsDiagram = `flowchart LR
  Scheduler["Cloud Scheduler<br/>onSchedule triggers"] --> Jobs

  subgraph Jobs["Scheduled functions"]
    direction TB
    J1["generateProactiveNudges"]
    J2["checkinNudges"]
    J3["generateWellbeingInsights"]
    J4["generateWeeklyChronicle"]
    J5["exerciseStreakReminder"]
  end

  Jobs -- "read user context" --> Neon[("Neon Postgres")]
  Jobs -- "draft copy" --> Gemini["Google Gemini API"]
  Jobs --> Manage["manageNotificationTask.ts<br/>respects quiet hours"]
  Manage --> Held["processHeldNotifications<br/>scheduled flush"]
  Manage --> Send["sendNotification.ts"]
  Held --> Send
  Send --> FCM["Firebase Cloud Messaging"]
  FCM --> Device["User's device"]
  Device -. tap opens .-> Deep["homepage deep link"]`;

export const uploadDiagram = `sequenceDiagram
  actor U as User
  participant UI as Upload UI<br/>e.g. event photo
  participant Route as app/api/.../upload
  participant Conv as lib/services/<br/>image-processor.ts
  participant IP as image_processing<br/>FastAPI, Cloud Run
  participant Storage as Firebase Storage
  participant API as earthbound_api
  participant DB as Neon Postgres

  U->>UI: Select photo (HEIC / DNG / JPG)
  UI->>Route: POST formData(file)
  Route->>Route: requireAuthApi()
  Route->>Conv: convertToWebP(file)
  alt already jpg / png / webp
    Conv-->>Route: pass through unchanged
  else needs conversion
    Conv->>IP: POST /convert-to-webp (OIDC token)
    IP->>IP: validate + Pillow/pyheif/rawpy convert
    IP-->>Conv: WebP bytes, EXIF preserved
  end
  Route->>Storage: upload buffer (Admin SDK)
  Storage-->>Route: download URL
  Route->>API: earthboundFetch() create photo record
  API->>DB: INSERT photo row
  Route-->>UI: { photoUrl, photo }
  UI-->>U: gallery updates`;

export const deployDiagram = `flowchart TB
  Repo["GitHub<br/>Cairnholm monorepo"]
  CI["GitHub Actions<br/>notification-service"]

  subgraph GCP["Google Cloud / Firebase project"]
    direction TB
    AppHosting["Firebase App Hosting<br/>homepage (apphosting.yaml)"]
    Functions["Firebase Cloud Functions<br/>notification-service"]
    CloudRunAPI["Cloud Run<br/>earthbound_api"]
    CloudRunImg["Cloud Run<br/>image-processing-backend"]
    SecretMgr[("Secret Manager")]
    Firestore[("Firestore")]
    FStorage[("Cloud Storage")]
    FCM["Cloud Messaging"]
    FAuth["Firebase Auth"]
  end

  Neon[("Neon Postgres<br/>external")]
  JSR[("JSR registry<br/>shared types")]
  Gemini["Google Gemini API"]

  Repo --> CI
  Repo -- deploy --> AppHosting
  Repo -- deploy --> Functions
  Repo -- deploy --> CloudRunAPI
  Repo -- deploy --> CloudRunImg
  Repo -- "npx jsr publish" --> JSR

  AppHosting -- "fetch-secrets.ts at build" --> SecretMgr
  AppHosting --> CloudRunAPI
  AppHosting --> CloudRunImg
  AppHosting --> FAuth
  AppHosting --> FStorage

  Functions --> Firestore
  Functions --> FCM
  Functions --> Gemini
  Functions --> Neon

  CloudRunAPI --> Neon
  CloudRunAPI --> Gemini

  AppHosting -. types .-> JSR
  CloudRunAPI -. types .-> JSR`;
