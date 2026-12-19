/** Question forms that appear in the Cito reading test. */
export type ReadingForm = 'tekst' | 'open' | 'voorspel' | 'opzoek' | 'vergelijk' | 'evaluatie'

export interface ReadingQuestion {
  form: ReadingForm
  prompt: string
  /** The first option is the right one; options are shuffled when shown. */
  options: [string, string, string, string]
  hint: string
  explanation: string
}

export interface ReadingText {
  id: string
  title: string
  kind: string
  /** Paragraphs. [1], [2] … mark open places. */
  parts: string[]
  second?: { title: string; kind: string; parts: string[] }
  questions: ReadingQuestion[]
}

export const TEXTS: ReadingText[] = [
  {
    id: 'want',
    title: 'De verdwenen want',
    kind: 'Verhaal',
    parts: [
      'Het heeft de hele nacht gesneeuwd. Noor wil een sneeuwpop maken, maar ze kan maar één van haar rode wanten vinden. ‘Zonder want krijg ik ijskoude vingers’, moppert ze.',
      'Ze zoekt onder haar bed en achter de kapstok. Nergens ligt de want. Haar broer Sem helpt mee. Dan ziet hij iets geks. In de sneeuw lopen kleine pootafdrukken naar het schuurtje.',
      'Noor en Sem sluipen ernaartoe. Achter een stapel hout ligt poes Pluis, opgerold op iets roods. Tegen haar buik liggen drie piepkleine katjes.',
      '‘Nu snap ik het!’ fluistert Noor. Ze laat de want liggen. Binnen pakt ze een dikke sok en trekt die over haar hand. ‘Zo kan het ook’, lacht ze.',
    ],
    questions: [
      {
        form: 'tekst', prompt: 'Waarom heeft Pluis de want meegenomen?',
        options: ['Om er een warm plekje voor haar katjes van te maken', 'Omdat ze met de want wilde spelen', 'Omdat ze Noor wilde plagen', 'Om de want aan Sem te geven'],
        hint: 'Lees alinea 3 nog eens. Wie liggen er bij Pluis?',
        explanation: 'Pluis ligt met haar piepkleine katjes op de want. Het staat er niet letterlijk, maar je kunt bedenken dat ze een warm plekje zocht.',
      },
      {
        form: 'tekst', prompt: 'In alinea 3 staat: ‘Noor en Sem sluipen ernaartoe.’ Waar sluipen ze naartoe?',
        options: ['Naar het schuurtje', 'Naar de sneeuwpop', 'Naar het bed van Noor', 'Naar de kapstok'],
        hint: 'Kijk naar de laatste zin van alinea 2.',
        explanation: 'De zin ervoor gaat over pootafdrukken naar het schuurtje. ‘Ernaartoe’ betekent dus: naar het schuurtje.',
      },
      {
        form: 'tekst', prompt: 'Hoe komt het dat Noor en Sem de want vinden?',
        options: ['Sem ziet pootafdrukken in de sneeuw', 'Ze horen Pluis miauwen', 'Noor ziet iets roods onder haar bed', 'Pluis loopt met de want door het huis'],
        hint: 'Wat ziet Sem in alinea 2?',
        explanation: 'Sem ziet kleine pootafdrukken. Die volgen ze naar het schuurtje.',
      },
      {
        form: 'tekst', prompt: 'Waarom laat Noor de want liggen?',
        options: ['Ze vindt dat de katjes hem harder nodig hebben', 'Ze vindt de want niet mooi meer', 'De want is nat en vies', 'Ze wil geen sneeuwpop meer maken'],
        hint: 'Wat begrijpt Noor als ze zegt: ‘Nu snap ik het!’?',
        explanation: 'Noor begrijpt dat de katjes warm moeten blijven. Daarom gebruikt ze zelf een sok.',
      },
      {
        form: 'evaluatie', prompt: 'Welke titel past ook goed bij dit verhaal?',
        options: ['Een warm bedje', 'De grootste sneeuwpop', 'Ruzie met Sem', 'Pluis is weggelopen'],
        hint: 'Waar draait het hele verhaal om? Let niet op één klein stukje.',
        explanation: 'Het verhaal gaat over de want die een warm bedje voor de katjes wordt.',
      },
    ],
  },
  {
    id: 'ijslampje',
    title: 'Maak een lampje van ijs',
    kind: 'Instructie',
    parts: [
      'Gaat het vannacht hard vriezen? Dan kun je een lampje van ijs maken. Doe dit samen met een volwassene. Je hebt nodig: een emmertje, een plastic bekertje, steentjes, water en een waxinelichtje.',
      'Stap 1. Zet het bekertje midden in het emmertje. Leg de steentjes in het bekertje. [1] gaat het bekertje straks niet drijven.',
      'Stap 2. Giet water in het emmertje, tot net onder de rand van het bekertje. In het bekertje mag geen water komen.',
      'Stap 3. Zet het emmertje een hele nacht buiten.',
      'Stap 4. Houd het emmertje de volgende dag even in lauw water. Het ijs glijdt er dan makkelijk uit. Haal de steentjes en het bekertje weg.',
      'Stap 5. Zet het lichtje in het gat. Een volwassene steekt het aan. Wat een mooi gezicht!',
    ],
    questions: [
      {
        form: 'open', prompt: 'Welk woord past op plek 1?',
        options: ['Zo', 'Toch', 'Maar', 'Want'],
        hint: 'Lees de zin ervoor en de zin zelf. De steentjes zorgen ergens voor.',
        explanation: 'Door de steentjes blijft het bekertje staan. ‘Zo gaat het bekertje straks niet drijven’ past het best.',
      },
      {
        form: 'tekst', prompt: 'Waarvoor is het bekertje nodig?',
        options: ['Om een gat te maken waar het lichtje in past', 'Om het water af te meten', 'Om de steentjes schoon te maken', 'Om het ijs sneller te laten smelten'],
        hint: 'Waar zet je in stap 5 het lichtje neer?',
        explanation: 'Waar het bekertje staat, komt geen ijs. Daardoor blijft er een gat over voor het lichtje.',
      },
      {
        form: 'tekst', prompt: 'Waarom houd je het emmertje in lauw water?',
        options: ['Dan laat het ijs los van het emmertje', 'Dan wordt het ijs harder', 'Dan gaat het lichtje branden', 'Dan blijven de steentjes liggen'],
        hint: 'Lees in stap 4 ook de zin die erna komt.',
        explanation: 'Er staat: ‘Het ijs glijdt er dan makkelijk uit.’ Door het lauwe water laat het ijs los.',
      },
      {
        form: 'opzoek', prompt: 'In welke stap lees je hoelang het emmertje buiten moet staan?',
        options: ['Stap 3', 'Stap 1', 'Stap 2', 'Stap 5'],
        hint: 'Je hoeft niet alles opnieuw te lezen. Zoek het woord ‘buiten’.',
        explanation: 'In stap 3 staat: een hele nacht buiten.',
      },
      {
        form: 'evaluatie', prompt: 'Wat wil de schrijver met deze tekst?',
        options: ['Uitleggen hoe je iets kunt maken', 'Een spannend verhaal vertellen', 'Vertellen waarom het vriest', 'Ervoor zorgen dat je een lampje koopt'],
        hint: 'De tekst heeft stappen. Waarvoor gebruik je zo’n tekst?',
        explanation: 'Een tekst met stappen legt uit hoe je iets doet of maakt.',
      },
    ],
  },
  {
    id: 'ruimteslapen',
    title: 'Slapen in de ruimte',
    kind: 'Informatieve tekst',
    parts: [
      'Hoog boven de aarde vliegt een ruimtestation. Daar wonen en werken astronauten. Alles zweeft er: de pennen, het eten en ook de mensen zelf.',
      'In een gewoon bed slapen gaat daar niet. Een astronaut zou zo wegzweven en ergens tegenaan botsen. [1] kruipen astronauten in een slaapzak die vastzit aan de muur.',
      'Op aarde komt de zon één keer per dag op. Het ruimtestation vliegt zo snel dat de astronauten de zon wel zestien keer per dag zien opkomen! Daarom maken ze hun slaaphokje donker.',
      'Stil is het er ook niet. Dag en nacht zoemen er machines die zorgen voor frisse lucht. Veel astronauten slapen daarom met oordopjes in.',
    ],
    questions: [
      {
        form: 'open', prompt: 'Welk woord past op plek 1?',
        options: ['Daarom', 'Toch', 'Maar', 'Eerst'],
        hint: 'In de zin ervoor staat een probleem. In deze zin staat de oplossing.',
        explanation: 'Astronauten zouden wegzweven. Dat is de reden voor de slaapzak aan de muur, dus past ‘Daarom’.',
      },
      {
        form: 'tekst', prompt: 'Waarom zit de slaapzak vast aan de muur?',
        options: ['Anders zweven de astronauten weg', 'Anders wordt de slaapzak vies', 'Omdat er geen vloer is', 'Omdat het bij de muur stiller is'],
        hint: 'Lees in alinea 2 wat er in een gewoon bed zou gebeuren.',
        explanation: 'Zonder vaste slaapzak zou een astronaut wegzweven en ergens tegenaan botsen.',
      },
      {
        form: 'tekst', prompt: 'Hoe komt het dat de astronauten de zon zo vaak zien opkomen?',
        options: ['Het ruimtestation vliegt heel snel', 'De zon draait in de ruimte sneller', 'Ze slapen maar heel kort', 'Ze wonen veel dichter bij de zon'],
        hint: 'Zoek in alinea 3 de zin met ‘zestien keer’.',
        explanation: 'Er staat dat het ruimtestation zo snel vliegt dat ze de zon zestien keer per dag zien opkomen.',
      },
      {
        form: 'opzoek', prompt: 'In welke alinea lees je over geluid in het ruimtestation?',
        options: ['Alinea 4', 'Alinea 1', 'Alinea 2', 'Alinea 3'],
        hint: 'Zoek woorden die met geluid te maken hebben, zoals ‘stil’.',
        explanation: 'In alinea 4 staat dat er dag en nacht machines zoemen.',
      },
      {
        form: 'tekst', prompt: 'Waar gaat deze tekst vooral over?',
        options: ['Hoe astronauten slapen', 'Hoe een ruimtestation wordt gebouwd', 'Waarom machines lawaai maken', 'Hoe je astronaut kunt worden'],
        hint: 'Waar gaan bijna alle alinea’s over?',
        explanation: 'De slaapzak, het donkere hokje en de oordopjes gaan allemaal over slapen.',
      },
    ],
  },
  {
    id: 'nachttrein',
    title: 'Met de nachttrein',
    kind: 'Verhaal met open plekken',
    parts: [
      'Milan gaat met zijn moeder naar de bergen. Ze gaan niet met de auto, [1] met de nachttrein. Milan heeft er wekenlang naar uitgekeken.',
      'In de trein staan stapelbedden. Milan wil heel graag boven slapen. Zijn moeder vindt dat goed, want [2].',
      'Als het donker is, kijkt Milan uit het raam. Eerst ziet hij de lichtjes van de stad. [3] ziet hij alleen nog donkere velden. Het schommelen van de trein maakt hem slaperig.',
      'Plotseling wordt hij wakker. De trein staat stil! Milan schrikt. Is er iets [4]? Zijn moeder wijst lachend naar buiten. Daar staan de hoogste bergen die Milan ooit heeft gezien.',
      '‘We zijn er al’, zegt ze. ‘[5].’ Milan wrijft in zijn ogen. Hij heeft bijna de hele reis gemist!',
    ],
    questions: [
      {
        form: 'open', prompt: 'Wat past op plek 1?',
        options: ['maar', 'want', 'omdat', 'dus'],
        hint: 'De auto en de trein worden tegenover elkaar gezet.',
        explanation: 'Niet met de auto, maar met de trein. ‘Maar’ laat een tegenstelling zien.',
      },
      {
        form: 'open', prompt: 'Wat past op plek 2?',
        options: ['zij slaapt liever beneden', 'zij wil zelf ook boven slapen', 'er zijn geen bedden in de trein', 'zij is bang dat Milan valt'],
        hint: 'Na ‘want’ komt een reden. Waarom vindt moeder het góéd?',
        explanation: 'Moeder vindt het goed. Daar past bij dat ze zelf liever beneden slaapt.',
      },
      {
        form: 'open', prompt: 'Wat past op plek 3?',
        options: ['Daarna', 'Omdat', 'Daarvoor', 'Gisteren'],
        hint: 'In de zin ervoor staat ‘Eerst’. Wat komt er na eerst?',
        explanation: 'Eerst ziet hij de stad, daarna de velden.',
      },
      {
        form: 'open', prompt: 'Wat past op plek 4?',
        options: ['mis', 'leuks', 'lekkers', 'te eten'],
        hint: 'Milan schrikt, omdat de trein stilstaat. Wat denkt hij?',
        explanation: 'Milan schrikt en denkt dat er iets mis is.',
      },
      {
        form: 'open', prompt: 'Wat past op plek 5?',
        options: ['Je hebt de hele nacht geslapen', 'We moeten nog een dag rijden', 'Je hebt geen oog dichtgedaan', 'We gaan weer naar huis'],
        hint: 'Lees ook de laatste zin. Waarom heeft Milan bijna niets van de reis gezien?',
        explanation: 'Milan heeft bijna niets van de reis gezien, omdat hij de hele nacht sliep.',
      },
    ],
  },
  {
    id: 'sterrenbad',
    title: 'Kom naar het Sterrenbad!',
    kind: 'Reclame',
    parts: [
      'Het leukste zwembad van het land is weer open! Het Sterrenbad heeft nu een gloednieuwe glijbaan van 60 meter lang. Jij durft er toch ook vanaf?',
      'Voor kleine broertjes en zusjes is er een warm peuterbad. Ouders kunnen uitrusten in het café, met uitzicht op het water.',
      'Elke woensdagmiddag is er discozwemmen. Dan gaan de lampen uit en de gekleurde lichten aan. Niets is gezelliger!',
      'Let op: kinderen zonder zwemdiploma mogen alleen naar binnen met een volwassene. Neem ook een muntje van 1 euro mee voor het kluisje. Je krijgt het na afloop terug.',
    ],
    questions: [
      {
        form: 'voorspel', prompt: 'Je ziet alleen de titel en het begin. Wat voor tekst zal dit zijn?',
        options: ['Een reclame', 'Een sprookje', 'Een recept', 'Een brief aan opa'],
        hint: 'De schrijver wil dat je ergens naartoe komt.',
        explanation: '‘Kom naar …’ en ‘het leukste zwembad’ passen bij reclame.',
      },
      {
        form: 'evaluatie', prompt: 'Welke zin is een mening en geen feit?',
        options: ['Niets is gezelliger!', 'De glijbaan is 60 meter lang.', 'Elke woensdagmiddag is er discozwemmen.', 'Er is een peuterbad.'],
        hint: 'Een feit kun je controleren. Een mening is wat iemand ergens van vindt.',
        explanation: 'Of iets gezellig is, vindt iedereen zelf. De andere zinnen kun je controleren.',
      },
      {
        form: 'tekst', prompt: 'Yara heeft geen zwemdiploma. Hoe mag ze toch naar binnen?',
        options: ['Samen met een volwassene', 'Alleen op woensdagmiddag', 'Alleen in het café', 'Als ze 1 euro extra betaalt'],
        hint: 'Zoek in alinea 4 het woord ‘zwemdiploma’.',
        explanation: 'Zonder diploma mag je alleen naar binnen met een volwassene.',
      },
      {
        form: 'tekst', prompt: 'In alinea 4 staat: ‘Je krijgt het na afloop terug.’ Wat krijg je terug?',
        options: ['Het muntje', 'Het kluisje', 'Het kaartje', 'Het zwemdiploma'],
        hint: 'Waar gaat de zin ervoor over?',
        explanation: '‘Het’ verwijst naar het muntje van 1 euro uit de zin ervoor.',
      },
      {
        form: 'evaluatie', prompt: 'Waarom staat er in de tekst: ‘Jij durft er toch ook vanaf?’',
        options: ['Om je zin te geven in het zwembad', 'Om te waarschuwen dat het gevaarlijk is', 'Om te weten wie er bang is', 'Om uit te leggen hoe de glijbaan werkt'],
        hint: 'Denk aan het doel van deze tekst.',
        explanation: 'Reclame wil je overhalen. Met deze vraag daagt de schrijver je uit om te komen.',
      },
    ],
  },
  {
    id: 'sneeuw',
    title: 'Witte stilte',
    kind: 'Tekst 1: gedicht',
    parts: [
      'Vannacht heeft iemand wit gestrooid\nop straat, op dak en heg.\nMijn fiets heeft nu een witte jas,\nde stoep is zomaar weg.',
      'Geen auto bromt, geen deur slaat dicht,\nde wereld houdt zich stil.\nIk zet de allereerste stap\nomdat ik spelen wil.',
    ],
    second: {
      title: 'Hoe ontstaat sneeuw?',
      kind: 'Tekst 2: informatieve tekst',
      parts: [
        'In een wolk zitten heel kleine druppeltjes water. Als het koud genoeg is, ontstaan er ijskristallen. Die plakken aan elkaar en vormen een sneeuwvlok. Wordt de vlok te zwaar, dan valt hij naar beneden.',
        'Na een sneeuwbui is het buiten vaak opvallend stil. Dat komt doordat er lucht tussen de vlokken zit. Verse sneeuw dempt daardoor het geluid, net als een dik kussen.',
      ],
    },
    questions: [
      {
        form: 'tekst', prompt: 'In het gedicht staat: ‘Mijn fiets heeft nu een witte jas.’ Wat betekent dat?',
        options: ['Er ligt sneeuw op de fiets', 'Er hangt een jas over de fiets', 'De fiets is wit geverfd', 'De fiets is gestolen'],
        hint: 'De dichter bedoelt het niet letterlijk. Wat is er vannacht gebeurd?',
        explanation: 'Het heeft gesneeuwd. De laag sneeuw lijkt op een witte jas.',
      },
      {
        form: 'vergelijk', prompt: 'Wat lees je in allebei de teksten?',
        options: ['Dat het stil is als er sneeuw ligt', 'Hoe een sneeuwvlok ontstaat', 'Dat sneeuw op een kussen lijkt', 'Dat de stoep niet te zien is'],
        hint: 'Zoek in allebei de teksten naar het woord ‘stil’.',
        explanation: 'In het gedicht houdt de wereld zich stil. In tekst 2 staat dat het na een sneeuwbui opvallend stil is.',
      },
      {
        form: 'tekst', prompt: 'Waardoor is het stil na een sneeuwbui?',
        options: ['De lucht tussen de vlokken dempt het geluid', 'Alle mensen slapen dan nog', 'Auto’s mogen dan niet rijden', 'Sneeuwvlokken zijn te zwaar'],
        hint: 'Zoek in tekst 2 het woord ‘doordat’.',
        explanation: 'Er staat dat er lucht tussen de vlokken zit. Daardoor dempt de sneeuw het geluid.',
      },
      {
        form: 'tekst', prompt: 'Waardoor valt een sneeuwvlok uit de wolk?',
        options: ['De vlok wordt te zwaar', 'De vlok smelt', 'De wolk verdwijnt', 'De wind blaast te hard'],
        hint: 'Lees de laatste zin van alinea 1 in tekst 2.',
        explanation: 'Er staat: ‘Wordt de vlok te zwaar, dan valt hij naar beneden.’',
      },
      {
        form: 'vergelijk', prompt: 'Wat is het grootste verschil tussen de teksten?',
        options: ['Tekst 1 geeft een gevoel, tekst 2 geeft uitleg', 'Tekst 1 gaat over regen, tekst 2 over sneeuw', 'Tekst 1 is een brief, tekst 2 is een gedicht', 'Tekst 1 geeft uitleg, tekst 2 is een verhaal'],
        hint: 'Wat wil de schrijver van het gedicht? En wat wil de schrijver van tekst 2?',
        explanation: 'Het gedicht laat je voelen hoe het is. Tekst 2 legt uit hoe het werkt.',
      },
    ],
  },
  {
    id: 'schoolplein',
    title: 'Ons plein kan groener!',
    kind: 'Brief',
    parts: [
      'Beste directeur,\nWij zijn Lina en Omar uit groep 5. Wij willen graag iets vertellen over ons schoolplein.',
      'Op het plein liggen bijna alleen maar tegels. In de zomer wordt het daar veel te heet. Vorig jaar mochten we zelfs een keer niet naar buiten. Bomen geven schaduw. [1] wordt het plein koeler.',
      'Ook voor dieren is groen belangrijk. In struiken kunnen vogels een nest bouwen. En op bloemen komen vlinders en bijen af. Daar kunnen we in de klas weer veel van leren.',
      'Wij begrijpen dat planten geld kosten. Daarom willen we met groep 5 lege flessen inzamelen. Een paar ouders willen helpen met graven. Mogen wij ons plan komen vertellen?',
      'Groetjes van Lina en Omar',
    ],
    questions: [
      {
        form: 'voorspel', prompt: 'Je ziet alleen de titel en het begin. Waar zal de brief over gaan?',
        options: ['Meer planten en bomen op het plein', 'Groene verf voor de school', 'Een nieuwe directeur', 'Een feest op het schoolplein'],
        hint: 'Wat betekent ‘groener’ als het over een plein gaat?',
        explanation: 'Een groener plein is een plein met meer planten en bomen.',
      },
      {
        form: 'open', prompt: 'Welk woord past op plek 1?',
        options: ['Daardoor', 'Toch', 'Maar', 'Eerst'],
        hint: 'Bomen geven schaduw. Wat is het gevolg?',
        explanation: 'Het plein wordt koeler door de schaduw, dus past ‘Daardoor’.',
      },
      {
        form: 'opzoek', prompt: 'In welke alinea staat hoe de kinderen aan geld willen komen?',
        options: ['Alinea 4', 'Alinea 1', 'Alinea 2', 'Alinea 3'],
        hint: 'Zoek het woord ‘geld’.',
        explanation: 'In alinea 4 staat dat ze lege flessen willen inzamelen.',
      },
      {
        form: 'tekst', prompt: 'Waarom mochten de kinderen vorig jaar een keer niet naar buiten?',
        options: ['Het was te heet op het plein', 'Het regende te hard', 'Er waren te veel bijen', 'Er werd gegraven op het plein'],
        hint: 'Lees in alinea 2 ook de zin ervoor.',
        explanation: 'In de zin ervoor staat dat het in de zomer veel te heet wordt. Daarom mochten ze niet naar buiten.',
      },
      {
        form: 'evaluatie', prompt: 'Wat willen Lina en Omar met deze brief bereiken?',
        options: ['Dat de directeur hun plan goed vindt', 'Dat de directeur flessen inzamelt', 'Dat groep 5 een langere pauze krijgt', 'Dat de ouders een brief schrijven'],
        hint: 'Voor wie is de brief? En wat vragen ze aan het eind?',
        explanation: 'Ze geven redenen en vragen of ze hun plan mogen vertellen. Ze willen de directeur overtuigen.',
      },
    ],
  },
]
