# Critical Build Constraints

This is a hackathon application, not a production-scale platform.

Optimize for:

1. Strong problem-statement alignment
2. Working end-to-end demo flow
3. Interactive frontend quality
4. GenAI-driven personalization
5. Clean modular code
6. Security
7. Fast deployment
8. Reliability

Do not overengineer.

## Mandatory simplicity rules

Do not add:

* User authentication
* External database
* Separate backend service
* Microservices
* Message queues
* Background workers
* Real social networking
* Real peer invitations
* Mobile application integrations
* Device-level screen-time control
* Browser extensions
* Push-notification infrastructure
* Payment systems
* Complex admin panels
* Multi-agent architecture
* Complex workflow engines

Use:

* Next.js App Router
* TypeScript
* Tailwind CSS
* Recharts
* Framer Motion only for lightweight transitions
* Official `@google/genai` SDK
* Zod
* localStorage
* Vercel deployment

Use only one or two server API routes for Gemini.

## No fake static application

Do not build a dashboard that only displays hardcoded AI messages.

The main intervention, rival message, daily nudge, and personalized insight must come from Gemini when the API key is available.

Static content is allowed only for:

* Safe fallback responses
* Demo history
* UI labels
* Deterministic rival scoring
* Test data

Fallback responses must be used only when Gemini is unavailable, times out, or returns invalid output.

## GenAI must be central

Gemini must use the following user context:

* Selected addiction
* Current trigger
* Urge strength
* Current situation
* Previous interventions
* Previous successes and failures
* Most effective intervention type
* Rival personality
* Competition intensity
* Primary motivation
* Time available

Gemini must generate:

* Addiction-pattern callout
* Sarcastic rival response
* Immediate intervention
* Easier alternative
* Different alternative
* Daily addiction-resistance challenge
* Weekly personalized insight
* Reclaimed-time explanation

Use structured JSON output and validate every response with Zod.

## Interactive rival requirements

Better You is the central product experience.

The rival must be:

* Competitive
* Clever
* Sarcastic
* Confident
* Reactive
* Personalized
* Slightly provocative
* Safe

The rival must respond differently based on the user’s actions.

Examples:

### User gives in

“You called it a five-minute break. The algorithm called it a long-term lease.”

### User delays the urge

“Good. You finally made the addiction wait for you.”

### User completes an intervention

“You closed the gap. Try not to celebrate by reopening the app.”

### User fails repeatedly

“You have used the same excuse three times. At least update the script.”

### User overtakes the rival

“You are ahead. Enjoy the temporary administrative error.”

Mock the behaviour and excuses, never the person.

Do not use:

* Personal abuse
* Humiliation
* Insults about intelligence
* Attacks on appearance or identity
* Threats
* Harmful mental-health language

## Keep the application addiction-focused

The main purpose is reducing harmful digital habits.

Every major feature must support:

* Recognizing an urge
* Delaying the urge
* Interrupting the urge
* Shortening harmful use
* Replacing harmful behaviour
* Tracking triggers
* Tracking relapses
* Returning after relapse
* Sustained reduction over time

Money, career, physical activity, focus, and skills are secondary motivational outcomes.

Do not turn the product into:

* A productivity tracker
* A learning platform
* A fitness app
* A finance app
* A task manager

## Required simple user flow

The entire demo should work through this flow:

1. Select the harmful habit.
2. Select trigger and difficulty.
3. Create Better You.
4. Open dashboard.
5. Press “The Urge Is Here.”
6. Select urge context.
7. Receive Gemini-generated rival response.
8. Receive a short intervention.
9. Choose Start, Make Easier, or Try Another.
10. Complete a short timer.
11. Update control score and reclaimed time.
12. Update user-versus-rival comparison.
13. Update the projection chart.
14. Show a personalized AI insight.

Do not add workflow steps that are not needed for this demonstration.

## Minimum pages

Use only:

* Landing page
* Onboarding
* Dashboard
* Insights

Use overlays or modals for the urge intervention.

## Data consistency

Store application data in one versioned localStorage object.

Do not use random values for persistent user data.

Rival scoring must be deterministic.

Rival daily progress must occur only once per calendar day.

Refreshing the page must not create:

* New rival points
* New history
* New achievements
* Changed charts
* Duplicate interventions

## Reliability

The app must work without a Gemini API key.

Required behaviour:

1. Validate the request.
2. Call Gemini with a timeout.
3. Validate the AI response.
4. Retry once if invalid.
5. Use a deterministic fallback.
6. Never leave the user in an infinite loading state.
7. Never show raw provider errors.

## Code-quality requirements

Use:

* Typed models
* Small reusable components
* Centralized Gemini client
* Centralized prompt definitions
* Centralized schemas
* Centralized localStorage logic
* Pure calculation functions
* Clear separation between UI, AI, state, and calculations

Avoid:

* Large monolithic components
* Duplicate logic
* `any`
* Unvalidated AI output
* LocalStorage calls scattered across components
* Calculations inside JSX
* Unnecessary dependencies
* Dead code
* Placeholder TODO flows
* Broken buttons

## Security requirements

* Gemini API key must remain server-side.
* Do not expose secrets in frontend code.
* Validate all incoming data with Zod.
* Validate all AI output with Zod.
* Limit optional user text to 300 characters.
* Do not render AI output as HTML.
* Do not log private user context.
* Add a clear-data option.
* Hide internal errors.
* Include `.env.example`.
* Do not commit real credentials.

## Efficiency requirements

* One main Gemini call per urge intervention
* Cache the daily nudge
* Do not call Gemini on every render
* Keep prompt context concise
* Send aggregated history, not full raw history
* Avoid heavy animation
* Avoid large image assets
* Avoid unnecessary client re-renders
* Avoid localStorage writes on every timer tick

## Evaluation-priority alignment

### High priority

Code quality:

* Clean TypeScript
* Modular components
* Validated inputs and outputs
* No broken states
* Reliable fallback behaviour

Problem-statement alignment:

* Addiction interruption is the core flow
* Gemini drives nudges and interventions
* Tracking is personalized
* Coaching adapts based on outcomes
* The app encourages sustained behaviour change

### Medium priority

Security:

* Server-side API key
* Input validation
* Output validation
* Safe error handling
* Local data control

Efficiency:

* Minimal API calls
* Small architecture
* Deterministic calculations
* Fast frontend
* Simple Vercel deployment

### Low priority but still required

Testing:

* One API test
* One calculation test
* One user-interaction test

Accessibility:

* Keyboard-accessible controls
* Visible focus states
* Proper labels
* Sufficient contrast
* Chart text summaries

## Final build rule

A smaller fully working application is better than a larger partially working application.

Do not sacrifice the working addiction-interruption flow for optional features.
