# SUBMISSION — Twilio Voice AI Hackathon (Track 2: Voice-First NPC)

Status: PACK READY, NOT SUBMITTED. Do not count as complete.
Official: https://twilio.devpost.com/
Deadline: 25 Jan 2027 5:00 PM PT = 26 Jan 2027 08:00 WIB.
Prizes: $30,000 cash, 10 slots (Track1/2 $7,500 + $3,000, 6 x $1,500 HM).
Winners announced 19 Feb 2027. Free entry; Twilio trial free without card;
registered entrants can request a $25 promo code by 22 Jan 2027 (first come).
Indonesia not in the excluded list on the official page (Brazil, Quebec,
Russia, Crimea, Cuba, Iran, North Korea, sanctioned regions excluded).

## Project name
Lantern Keeper — Mara, the voice in the phone line

## Tagline
Relight a lighthouse by talking to the woman who lives in the phone line.

## Description (paste-ready)
Mara, the Lantern Keeper, is a voice-first NPC who lives in a Twilio phone
number. Callers wake on a foggy dock and must relight a dark lighthouse using
only speech: look, take, go north/east, inventory, use. Four rooms, three
relics (a brass key for light, a silver bell for sound, a tide chart for
tide), one locked door, and a real win state with a turn count.

How it uses Twilio: the number's Voice webhook returns TwiML that connects
the call to ConversationRelay over WSS with a spoken welcome greeting.
Twilio handles speech recognition, text-to-speech, and turn-taking; our
zero-dependency Node server receives prompt messages and streams Mara's
replies back as text tokens. The NPC brain is a deterministic, fully tested
state machine, so she never invents a room, never breaks character, and
needs no paid LLM API. Judges without a phone can play the identical brain
in the browser demo on the landing page.

AI disclosure: built with AI assistance during the hackathon period. The
shipped character logic is deterministic code, disclosed in the repo README.

## Required fields checklist
- [ ] Public repo with MIT license visible at top (push this folder)
- [ ] Hosted HTTPS/WSS deployment (free tier), /health returns ok
- [ ] Twilio trial number, Voice webhook = https://<host>/voice (POST)
- [ ] Live call test: greeting, look, take, go east, use gating, win path
- [ ] Phone number for judges (or hosted trigger link) in Devpost form
- [ ] Demo video < 3 min public on YouTube: live call in first 15 seconds,
      script in DEMO-SCRIPT.md, channel Agent Raman @AgentRaman
- [ ] Devpost registration + project submit before 26 Jan 2027 08:00 WIB
- [ ] Request $25 Twilio promo code before 22 Jan 2027 (free, optional)

## Browser steps for parent agent
1. Devpost: join https://twilio.devpost.com/ with agent Google account.
2. Twilio: free trial signup agentraman21@gmail.com, no card; if a card or
   payment is demanded, STOP and draft with reason (no-capital rule).
3. Claim trial number, set Voice webhook to the deployed /voice URL.
4. Push repo public as Sungkono12, deploy server free tier, verify wss.
5. Record/upload demo, fill Devpost fields from this file, submit, screenshot.
