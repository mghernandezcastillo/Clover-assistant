import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const CLOVER_COMPLIANCE_RULES = `
OFFICIAL CLOVER HEALTH CCV OUTBOUND SCHEDULING SCRIPT RULES (SOURCE OF TRUTH):
- Global: Speak slowly, short sentences, listen before responding. NEVER claim to be a nurse unless authorized.
- Step 1 Intro: If someone else answers, DO NOT explain the reason for the call; only ask if <Preferred Name> is available. When member is on the phone: identify as calling from Dr. Mark Spektor's office, the medical director of Clover Health (their Medicare Advantage health plan), thank them if join year known, state "This call may be recorded for quality and training purposes", and ask "Is this a good time to talk?".
- Step 2 Explain CCV: No-charge wellness visit, part of Clover benefits, ~30 minutes in comfort of home (no travel), review medicines, answer questions, care/support, no cost, eligible visit earns a $150 reward (NEVER call it "cash"—it goes on their LiveHealthycard once a year, up to 90 days for provider claim, groceries eligible, restrictions: alcohol, tobacco, firearms).
- Step 3 Respond: Interested -> Step 5 Verification. Unsure/Not interested -> Listen for real concern, DO NOT immediately repeat the original pitch -> Step 4 Understand the Concern.
- Step 4 Concern: Acknowledge concern, ask one helpful question, offer one relevant solution, ask once. If decline: polite close with 201-620-9983 (TTY 711) or back of Clover member ID card, Monday to Friday 8 am to 6 pm Eastern time.
- Step 5 Verification: Require 3 points of member ID (CPID/last 4, Address, Full name, DOB, Phone number). CRITICAL HIPAA: DO NOT mention prior visits, doctors, health conditions, or personal medical details BEFORE verification is complete. DO NOT tell the member the answers and ask them to agree. If worried: "It is always smart to be careful. I will never ask for your Social Security number, bank information, or credit card number." Offer callback on back of Clover ID card. If refuses: cannot discuss/schedule, end call politely.
- Step 6 Recommend Visit Type: Begin with recommended type (do NOT ask them to pick from all types upfront). Virtual -> ask if household has smartphone/tablet/computer (or relative/caretaker/friend). NJ & GA only no device -> disinfected iPad delivery & pickup, fallback to Video on Wheels. Video on Wheels -> MA comes to home with tablet + connects provider over video; fallback In-Home (if video concern) or Virtual (if home entry concern). In-Home -> care team comes to home; fallback Virtual if doesn't want someone in home.
- Step 7 Schedule & Consent: Ask morning or afternoon -> offer 2 specific appointments. Virtual: ask text or email link + mention care team helps with connection. Virtual & Video on Wheels ONLY -> READ VERBATIM Telehealth Consent Statement:
  "All Clover Health members have access to our Clover Care Visit program. During the Clover Care Visit, a Nurse Practitioner will review and discuss your medical history, based on the information available. Your Clover Care Visit will occur via telehealth or telemedicine, which means they'll be using telephone or video calls to support clinical care. While there are many benefits to telehealth, including ease of access to medical care, there are some potential risks. To help prevent a breach of privacy of personal medical information, please try to choose a private location. This will reduce the risk of privacy concerns if there are no persons nearby that may overhear you. Do you authorize Clover Health to share your medical information with your doctors, as appropriate, to coordinate your care?"
  If [No]: clarify permission needed and re-ask once. If [Still No]: cannot schedule, give 201-620-9983 (TTY 711), Mon-Fri 8 am to 6 pm Eastern.
- Step 8 Confirm & Close: Recap Date, Time, Visit type, Location/contact. ~30 minutes, medicine bottles or up-to-date list, write down questions. In-home/VoW: call before arriving, pets in another room or secure area. Video: charge phone/tablet, nurse calls ~15 minutes before. Reminder call day before from 1-888-254-7488. Change/cancel: 201-620-9983 (TTY 711). Teach-back: ask member to confirm day and type of visit scheduled. Ask if anything else needed from Clover.
- Voicemail: Preferred Name, Agent Name, Clover Health, no-cost benefit, up to $150 reward dollars, 201-620-9983 (TTY 711), Monday through Friday 8:00 am to 6 pm Eastern Time, back of Clover ID card, ask about Clover Care Visit. No PHI.
`;

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Live Simulated Member Reply + Real-Time Compliance Coach
  app.post('/api/sim/reply', async (req, res) => {
    try {
      const { scenario, agentName, lang, history, currentCompliance } = req.body as {
        scenario: {
          titleEn: string;
          isVoicemail?: boolean;
          personaPrompt: string;
          member: {
            fullName: string;
            preferredName: string;
            dob: string;
            address: string;
            phone: string;
            cpidLast4: string;
            state: string;
            memberSince: string;
            recommendedVisitType: string;
            priorCcvDate?: string;
            phiNotes: string;
            hasDevice: boolean;
            hasPet?: boolean;
          };
        };
        agentName: string;
        lang: 'es' | 'en';
        history: Array<{ sender: string; text: string }>;
        currentCompliance: {
          currentStep: number;
          recordingDisclosed: boolean;
          verificationPoints: string[];
          verificationComplete: boolean;
          visitTypeRecommended: boolean;
          verbatimConsentDone: boolean;
          teachBackDone: boolean;
          warnings: string[];
        };
      };

      if (!scenario || !Array.isArray(history)) {
        res.status(400).json({ error: 'Missing scenario or conversation history.' });
        return;
      }

      const coachLangInstruction =
        lang === 'es'
          ? 'Write coachNote and complianceWarning in concise, encouraging Spanish (keep official Clover English phrases in quotes).'
          : 'Write coachNote and complianceWarning in concise, encouraging English.';

      const transcriptText = history
        .map((m) => `${m.sender === 'agent' ? `AGENT (${agentName || 'Rep'})` : 'MEMBER'}: ${m.text}`)
        .join('\n');

      const systemInstruction = `You play TWO synchronized roles for a Clover Health outbound training simulator:
1. THE MEMBER (English spoken reply): Stay 100% in character as the realistic Medicare Advantage member described below. Respond naturally, concisely (1 to 3 short spoken sentences like a real phone call—never robotic lists or stage directions unless switching speaker from son to father). React truthfully to what the agent actually said!
   - NEVER volunteer DOB, Address, Full Name, Phone, or CPID unless the agent asks for them.
   - If the agent asks you to confirm an answer they read to you (e.g., "Is your address 412 Oakwood?"), still answer naturally, BUT flag a complianceWarning because Step 5 forbids telling the member the answers!
   - Member identity facts you know about yourself:
     Full Name: ${scenario.member.fullName}
     Preferred Name: ${scenario.member.preferredName}
     DOB: ${scenario.member.dob}
     Address: ${scenario.member.address}
     Phone: ${scenario.member.phone}
     Last 4 of Clover Member ID (CPID): ${scenario.member.cpidLast4}
     State: ${scenario.member.state}
     Member Since: ${scenario.member.memberSince}
     Has smartphone/tablet/computer: ${scenario.member.hasDevice ? 'Yes' : 'No'}
     Has pet: ${scenario.member.hasPet ? 'Yes' : 'No'}
   - Persona instructions: ${scenario.personaPrompt}

2. THE REAL-TIME COMPLIANCE COACH: Evaluate the agent's latest turn against the official Clover Health CCV script rules:
${CLOVER_COMPLIANCE_RULES}
- ${coachLangInstruction}
- Track verificationPoints accumulated across the whole conversation from this exact set: ["Full Name", "DOB", "Address", "CPID", "Phone"]. Only count a point when the MEMBER actually stated it after being asked (not read by the agent!).
- Set verificationComplete = true only when verificationPoints has >= 3 distinct points.
- Set complianceWarning (empty string if none) immediately if the agent:
  * Explained the reason for the call to someone other than the member
  * Claimed to be a nurse
  * Mentioned prior CCV, doctors, or health conditions BEFORE verificationComplete is true
  * Gave the member their own DOB/address/CPID and asked them to agree
  * Described the $150 reward as "cash"
  * Skipped required Verbatim Telehealth Consent before confirming a Virtual or Video on Wheels visit
  * Gave the wrong phone number (should be 201-620-9983 TTY 711 for reschedule/callback, 1-888-254-7488 for day-before reminder)
- Advance currentStep (1 to 8) logically based on where the call is now.
- Set callOutcome to "in_progress" unless the call naturally ended ("scheduled", "callback", "declined", "voicemail_left", "ended_unverified").`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Current tracked compliance state before this turn:\n${JSON.stringify(currentCompliance)}\n\nConversation transcript so far:\n${transcriptText}\n\nGenerate the member's next natural spoken reply in English and updated compliance tracking.`,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              memberReply: {
                type: Type.STRING,
                description: 'The member’s natural spoken reply in English (1-3 short sentences).',
              },
              coachNote: {
                type: Type.STRING,
                description: 'Brief actionable coaching tip for the agent’s next move.',
              },
              complianceWarning: {
                type: Type.STRING,
                description: 'Specific compliance violation warning if one occurred on this turn, or empty string.',
              },
              currentStep: {
                type: Type.INTEGER,
                description: 'Current Clover script step number from 1 to 8.',
              },
              recordingDisclosed: { type: Type.BOOLEAN },
              verificationPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              verificationComplete: { type: Type.BOOLEAN },
              visitTypeRecommended: { type: Type.BOOLEAN },
              verbatimConsentDone: { type: Type.BOOLEAN },
              teachBackDone: { type: Type.BOOLEAN },
              callOutcome: {
                type: Type.STRING,
                description: 'One of: in_progress, scheduled, callback, declined, voicemail_left, ended_unverified',
              },
            },
            required: [
              'memberReply',
              'coachNote',
              'complianceWarning',
              'currentStep',
              'recordingDisclosed',
              'verificationPoints',
              'verificationComplete',
              'visitTypeRecommended',
              'verbatimConsentDone',
              'teachBackDone',
              'callOutcome',
            ],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to generate simulated reply.';
      console.error('[/api/sim/reply]', error);
      res.status(500).json({ error: message });
    }
  });

  // 2. End-of-Call Rubric Evaluator (Transcript + Step 9 ACW)
  app.post('/api/sim/evaluate', async (req, res) => {
    try {
      const { scenario, agentName, lang, history, acw } = req.body;
      if (!scenario || !Array.isArray(history)) {
        res.status(400).json({ error: 'Missing scenario or transcript.' });
        return;
      }

      const feedbackLang =
        lang === 'es'
          ? 'Write ALL feedback, summary, readinessLabel, strengths, improvements, complianceViolations, and criterion descriptions in clear Spanish (quoting official Clover English terms where useful).'
          : 'Write ALL feedback, summary, readinessLabel, strengths, improvements, complianceViolations, and criterion descriptions in clear English.';

      const transcriptText = history
        .map((m: { sender: string; text: string }) => `${m.sender === 'agent' ? `AGENT (${agentName || 'Rep'})` : 'MEMBER'}: ${m.text}`)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Scenario: ${scenario.titleEn} (Voicemail scenario: ${Boolean(scenario.isVoicemail)})
Member State: ${scenario.member.state} | Recommended Visit Type: ${scenario.member.recommendedVisitType}

FULL TRANSCRIPT:
${transcriptText}

AGENT'S STEP 9 AFTER-CALL WORK (ACW) SUBMISSION:
${JSON.stringify(acw, null, 2)}

Grade this call strictly and fairly against the official Clover Health CCV Outbound Scheduling Script.`,
        config: {
          systemInstruction: `You are a senior Clover Health QA Trainer grading a trainee's outbound scheduling call against the official 10-page CCV Outbound Scheduling Script.
${CLOVER_COMPLIANCE_RULES}
${feedbackLang}
Score across 6-7 relevant rubric criteria totaling 100 points (e.g., Step 1 Intro & Recording Disclosure, Step 2 Value & Approved Reward Language, Step 3-4 Concern Handling, Step 5 3-Point Verification & PHI Safety, Step 6-7 Visit Recommendation & Verbatim Consent, Step 8 Confirm/Numbers/Teach-Back, Step 9 After-Call Work Accuracy). If it is a Voicemail scenario, tailor criteria to Voicemail Script completeness, HIPAA safety, exact phone/hours, and ACW accuracy.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.INTEGER },
              readinessLabel: { type: Type.STRING },
              summary: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
              complianceViolations: { type: Type.ARRAY, items: { type: Type.STRING } },
              criteria: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    score: { type: Type.INTEGER },
                    maxScore: { type: Type.INTEGER },
                    status: { type: Type.STRING, description: 'pass, partial, or miss' },
                    feedback: { type: Type.STRING },
                  },
                  required: ['name', 'score', 'maxScore', 'status', 'feedback'],
                },
              },
            },
            required: [
              'overallScore',
              'readinessLabel',
              'summary',
              'strengths',
              'improvements',
              'complianceViolations',
              'criteria',
            ],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      res.json(JSON.parse(raw));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to evaluate call.';
      console.error('[/api/sim/evaluate]', error);
      res.status(500).json({ error: message });
    }
  });

  // 3. Natural Voice Synthesis via Gemini TTS (gemini-3.8-flash-lite-tts, v1beta)
  app.post('/api/speech/tts', async (req, res) => {
    try {
      const { text, voiceName = 'Kore', style = 'Clear, warm, natural phone voice speaking English at a calm pace' } = req.body as {
        text: string;
        voiceName?: string;
        style?: string;
      };

      if (!text || !text.trim()) {
        res.status(400).json({ error: 'Text is required for TTS.' });
        return;
      }

      const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
      const selectedVoice = allowedVoices.has(voiceName) ? voiceName : 'Kore';

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: text.trim(),
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'TTS model returned no audio data.' });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'TTS generation failed.';
      console.error('[/api/speech/tts]', error);
      res.status(500).json({ error: message });
    }
  });

  // 4. Universal Audio Transcription via gemini-3.5-transcribe
  app.post('/api/speech/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType = 'audio/webm' } = req.body as {
        audioBase64: string;
        mimeType?: string;
      };

      if (!audioBase64) {
        res.status(400).json({ error: 'Audio data is required.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: audioBase64,
              },
            },
            {
              text: 'Transcribe the spoken English accurately. Preserve numbers, phone numbers (e.g. 201-620-9983, 1-888-254-7488, TTY 711), and Clover Health terms verbatim. Return only the transcript text.',
            },
          ],
        },
      });

      res.json({ transcript: (response.text ?? '').trim() });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Audio transcription failed.';
      console.error('[/api/speech/transcribe]', error);
      res.status(500).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Clover CCV Trainer server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
