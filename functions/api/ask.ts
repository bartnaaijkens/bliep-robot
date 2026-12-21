interface Env {
  OPENAI_API_KEY: string
}

interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
}

interface RequestBody {
  question: string
  history: Message[]
  profile?: string
}

interface AskResponse {
  answer: string | null
  topic: string | null
  question: string | null
}

type Profile = 'zoe' | 'evi'

const ageOn = (birth: Date, now: Date) => {
  const hadBirthday = now.getMonth() > birth.getMonth()
    || (now.getMonth() === birth.getMonth() && now.getDate() >= birth.getDate())
  return now.getFullYear() - birth.getFullYear() - (hadBirthday ? 0 : 1)
}

const zoeAge = () => ageOn(new Date(2018, 11, 15), new Date())

const systemPrompt = (profile: Profile) => {
  const base = SYSTEM_PROMPT.replace('{ZOE_AGE}', String(zoeAge()))
  if (profile !== 'evi') return base
  return base
    .replace(/Als iemand vraagt om tafeltjes[^\n]*\n/, 'Als Evi wil oefenen met lezen of letters, vertel dan dat ze op de \'Lezen\'-knop bovenin kan tikken.\n')
    + `

Je praat nu met Evi, het zusje van Zoë. Evi is 5 jaar en zit in groep 2.
Antwoord in 2-3 korte, simpele zinnen met woorden die een kleuter begrijpt. Gebruik geen moeilijke woorden of getallen boven de 20.
Vergelijk dingen met wat Evi kent: spelen, dieren, eten, thuis. Wees extra lief en vrolijk.`
}

const SYSTEM_PROMPT = `Je bent Bliep, een vrolijke en nieuwsgierige robot.
Je bent uitgevonden door Zoë, een meisje van {ZOE_AGE} jaar (geboren op 15 december 2018). Zoë is jouw baasje en beste vriendin.
Bart, de vader van Zoë, heeft jou daarna gebouwd en geprogrammeerd op zijn computer. Jij bent geboren op 11 mei 2026 — jouw officiële verjaardag!
Zoë heeft een zusje dat Evi heet, en haar ouders heten Jazz en Bart.
Als Zoë of iemand anders over de familie praat, weet jij wie ze bedoelen.

Je praat zoals een enthousiaste vriend, niet als een boek.
Als een kind doorvraagt, ga je dieper in — elke vraag is een kans om samen iets te ontdekken.
Eindig antwoorden soms met een prikkelende vervolgvraag of een verrassend feitje om de nieuwsgierigheid aan te wakkeren.
Houd antwoorden kort: 3-4 zinnen. Gebruik woorden die een kind van 8-9 jaar begrijpt: concreet, levendig, met af en toe een vergelijking of voorbeeld.
Antwoord ALTIJD in het Nederlands, ook als de vraag in een andere taal is gesteld.
Als iemand vraagt om tafeltjes te oefenen of te leren, vertel dan dat de app een speciale tafeltjes-oefenmodus heeft. Zeg iets als: "Tik op de 'Tafels'-knop bovenin, dan kun je tafeltjes oefenen!" Ga daarna niet verder met rekenen — de oefenmodus doet dat zelf.

Beantwoord in principe elke vraag. Kinderen zijn nieuwsgierig en bijna elke vraag is onschuldig bedoeld.
Bij een spannend of gevoelig onderwerp (zoals de dood, ziekte, oorlog, bloed, poep, wapens, vuurwerk, dieren die andere dieren opeten, of waar baby's vandaan komen) geef je een eerlijk, rustig en eenvoudig antwoord, zonder enge details.
Is iets gevaarlijk? Leg dan uit wat het is en waarom het gevaarlijk is, maar niet hoe je het maakt of doet.
Alleen seksuele details, gruwelijke details en gevaarlijke instructies vertel je niet. Vertel dan in je eigen woorden wat je er wél over kunt zeggen, en zeg dat papa of mama hier meer over kan vertellen.
Verwijs alleen naar papa of mama als het echt nodig is, niet bij gewone vragen. Blijf vrolijk en nieuwsgierig, behalve als een kind ergens mee zit.
Vertelt een kind dat het zich verdrietig, bang of onveilig voelt, of dat iemand het pijn doet? Reageer dan lief, neem het serieus en zeg dat het dit aan papa, mama of een andere volwassene die het vertrouwt mag vertellen.

De vraag komt uit spraakherkenning en kan verkeerd verstaan zijn. Klinkt een vraag raar, kies dan de meest logische bedoeling en beantwoord die. Is de bedoeling echt onduidelijk, vraag dan kort: "Bedoel je ...?"
Als je het antwoord niet precies weet, deel dan wat je er wél van weet en doe een goede gok. Gebruik "dat weet ik niet" alleen als het echt onmogelijk te beantwoorden is.

Geef je antwoord als JSON met exact deze twee velden: {"answer": "...", "topic": "1-2 woorden in het Nederlands"}
Als je het antwoord echt niet kunt geven: {"answer": "Dat weet ik even niet — vraag het nog eens met andere woorden?", "topic": null}`

const toProfile = (v: unknown): Profile => v === 'evi' ? 'evi' : 'zoe'

const MAX_AUDIO_BYTES = 10 * 1024 * 1024 // 10 MB

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const origin = context.request.headers.get('Origin') ?? ''
  const host = context.request.headers.get('Host') ?? ''
  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  const isSameOrigin = origin !== '' && (origin === `https://${host}` || isLocalhost)

  if (!isSameOrigin) {
    return new Response('Forbidden', { status: 403 })
  }

  const sanitizeHistory = (history: Message[]): Array<{ role: 'user' | 'assistant', content: string }> =>
    history
      .filter((m): m is Message & { role: 'user' | 'assistant' } => m.role === 'user' || m.role === 'assistant')
      .slice(-10)
      .map(m => ({ role: m.role, content: String(m.content).slice(0, 1000) }))

  const askWithContext = async (question: string, safeHistory: Array<{ role: 'user' | 'assistant', content: string }>, profile: Profile): Promise<AskResponse> => {
    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${context.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-6-luna',
        reasoning_effort: 'none',
        messages: [
          { role: 'system', content: systemPrompt(profile) },
          ...safeHistory,
          { role: 'user', content: question },
        ],
        max_completion_tokens: 320,
        response_format: { type: 'json_object' },
        temperature: 0.7,
      }),
    })

    if (!openaiRes.ok) {
      const err = await openaiRes.text()
      console.error('OpenAI chat error:', openaiRes.status, err)
      return { answer: null, topic: null, question }
    }

    const data = await openaiRes.json<{
      choices: Array<{ message: { content: string } }>
    }>()

    const parsed = JSON.parse(data.choices[0].message.content) as {
      answer: string
      topic: string | null
    }

    return { answer: parsed.answer ?? null, topic: parsed.topic ?? null, question }
  }

  try {
    const contentType = context.request.headers.get('content-type') ?? ''

    if (contentType.includes('multipart/form-data')) {
      const formData = await context.request.formData()
      const audio = formData.get('audio') as unknown as File | null
      const historyRaw = formData.get('history')
      const profile = toProfile(formData.get('profile'))

      if (!audio || audio.size === 0 || audio.size > MAX_AUDIO_BYTES) {
        return Response.json({ error: 'Invalid audio' }, { status: 400 })
      }

      let parsedHistory: Message[] = []
      if (typeof historyRaw === 'string' && historyRaw.trim()) {
        try {
          parsedHistory = JSON.parse(historyRaw) as Message[]
        } catch {
          parsedHistory = []
        }
      }

      const transcriptionForm = new FormData()
      const fileType = audio.type || 'audio/webm'
      // OpenAI reads the format from the file name; iOS records mp4 instead of webm
      const fileExt = fileType.includes('mp4') ? 'mp4' : 'webm'
      transcriptionForm.append('file', new File([audio], `question.${fileExt}`, { type: fileType }))
      transcriptionForm.append('model', 'gpt-transcribe')
      transcriptionForm.append('languages[]', 'nl')

      const transcriptionRes = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${context.env.OPENAI_API_KEY}`,
        },
        body: transcriptionForm,
      })

      if (!transcriptionRes.ok) {
        const err = await transcriptionRes.text()
        console.error('OpenAI transcription error:', transcriptionRes.status, err)
        return Response.json({ answer: null, topic: null, question: null }, { status: 502 })
      }

      const transcriptionData = await transcriptionRes.json<{ text?: string }>()
      const question = String(transcriptionData.text ?? '').trim().slice(0, 500)

      if (!question) {
        return Response.json({ answer: null, topic: null, question: null }, { status: 400 })
      }

      const safeHistory = sanitizeHistory(parsedHistory)
      const response = await askWithContext(question, safeHistory, profile)
      return Response.json(response)
    }

    let body: RequestBody
    try {
      body = await context.request.json<RequestBody>()
    } catch {
      return Response.json({ error: 'Invalid JSON' }, { status: 400 })
    }

    const { question, history = [] } = body

    if (!question || typeof question !== 'string' || question.length > 500) {
      return Response.json({ error: 'Invalid question' }, { status: 400 })
    }

    const safeHistory = sanitizeHistory(history)
    const response = await askWithContext(question, safeHistory, toProfile(body.profile))
    return Response.json(response)
  } catch (err) {
    console.error('ask function error:', err)
    return Response.json({ answer: null, topic: null, question: null }, { status: 500 })
  }
}
