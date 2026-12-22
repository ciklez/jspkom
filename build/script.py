# Muthusamy voiceover script v3: id -> caption text (eleven_v4 audio tags in brackets).
# spoken() turns it into what ElevenLabs reads (acronyms, brand names).
import re
S = [
("a0","[coughs] [coughs loudly] Ahem! Hey Jaya... stop right there."),
("a1","[excited] Hello, Triangle Worldwide fam! I'm Muthusamy, Mr. Jaya's personal A.I. genie. Jaya talks too slowly, so I'm taking over. Same slides. A hundred times better. [mischievously] And to keep me honest... let me put a timer."),
("b0","[unimpressed] Hmm. Nice charts, Jaya. Very... chart-y. [to the audience] But look closer. Seventy-four posts. Forty-three thousand impressions. Next year? One thousand LinkedIn followers. And if you're not following us yet... [whispers] I will personally haunt your phone."),
("b1","[exhausted sigh] Now, do you know what this man did to me this year? Every single day! 'Muthusamy, make a poster.' 'Muthusamy, build a portal.' 'Muthusamy, it's two a.m., one more change!' [frustrated] Two hundred and ninety-five projects! Birthday posters. Raya. Deepavali. Christmas. A calendar. A handbook. Truck stickers! I'm a genie, not a printing shop!"),
("b2","[sighs] But okay. I forgive him. Because 2027 comes with three big wishes. Safety. Fr8labs. And something called APEX. [excited] Hold on to your chairs. Let's go!"),
("c1","Wish number one: SSHE. Safety, Security, Health and Environment. In June, Jaya built a committee from scratch. HQ, KLIA and Penang, on one call, every month. And since then? Seven meetings. Seven! Not one skipped."),
("c2","And look what came out of it. A signed SSHE Policy. A Drug and Alcohol Policy. Daily checklists for every driver and every truck. An Incident Reporting Portal: any phone, English or Malay, three minutes. SpeakUp, to raise a concern. Even anonymously. Plus safety inductions, driver medical checks, and a safety kit checklist for every truck."),
("c2b","[warmly] To every committee member who turned up, month after month: thank you. Safety is not one man's job. Even if that man is Jaya."),
("c3","Now, the big three. HIRARC: Hazard Identification, Risk Assessment and Risk Control. ERP: our Emergency Response Plan. And iCOP: the code of practice for every commercial vehicle we run. Across all five branches, we're seventy to eighty percent there. [frustrated] Seventy! My lamp is cleaner than that."),
("c4","[excited] So, the 2027 wish? One hundred percent compliant. Digital first. No more chasing paper. Every checklist, every inspection, every incident: on your phone, tracked and closed. And when the auditors come knocking? We smile. Because the evidence is one tap away."),
("d1","[excited] Wish number two: Fr8labs! Our new freight system, chosen after a full year of review. Faster search. Smarter tools. A.I. built in. [annoyed] Excuse me? I am the A.I. around here. [sighs] Fine. Right now, we're fifty to sixty percent there."),
("d2","So January is the deciding month. Everyone gets trained, familiar and comfortable. Jobs, quotes, shipments, all in one place. Ask every question in January. Because on the first of February, it's one hundred percent Fr8labs. No turning back. Not even if you rub my lamp."),
("d3","Sales. Operations. Customer service. Finance. From February, Fr8labs is your desk. [whispers] And if you're still on the old system on February second... I will know."),
("e0","[whispers] And now, wish number three. The main event. Dim the lights."),
("e1","This year, Jaya built portals. So many portals. Room booking. Visitors. Onboarding. Incidents. SpeakUp. Meetings. Truck booking. [exhausted] And every portal has its own link. Who remembers all that? Not you. Barely me."),
("e2","So we took everything... and put it into one. [shouts excitedly] Introducing... APEX!"),
("e2b","Why APEX? Look at our logo. A triangle! And the highest point of a triangle is called... the apex. The very top. [proudly] That's where Triangle Worldwide is going."),
("e3","One app for everyone. Step one: log in and update your profile. Photo. Full name. Contact details. Emergency contact. Licence. Blood group. Why blood group? Because in an emergency, seconds matter. Do it once. Done."),
("e4","Then the magic starts. You walk in and clock in, right there in APEX. Attendance? Recorded. Your on-time streak? Counting. And yes... your HOD can see it."),
("e5","Got a meeting? Create it in APEX, and it syncs straight to your Outlook calendar. Need the conference room? Booked. Same app."),
("e6","In that meeting, you become the champion of an action item. Boom! It lands on your Kanban board. To do. In progress. Review. Done."),
("e7","HR has an announcement? It's on your phone and in your email. Need your team? APEX has its own messaging. No more 'did you see the email?' You saw it."),
("e8","And there's more. Onboarding. Grievances. Strength test. Medical claims. Staff directory. Even points and ranks, from Novice to Legend. One login. One app."),
("e9","So, when? Android first. In the first half of the year, we build and pilot. In Q3, we test and finalise. And the launch? [excited] Right here, at the next Annual Dinner! [laughs] I'm already picking my outfit."),
("f1","So let's count the 2027 wishes. One thousand LinkedIn followers. One hundred percent SSHE compliance. One hundred percent Fr8labs by February. And APEX, live at the Annual Dinner. [sighs] That's four wishes. Normally I only grant three. You're welcome."),
("f2","[tired] And Jaya, please. No more two a.m. prompts. A genie needs his sleep. [softly] But honestly? This team made 2026 work. [excited] Now let's make 2027... legendary!"),
("g1","Hey Mr. Jaya, you've got about ten seconds. You want to say anything?"),
("g2","[laughs hysterically] Hahahahahaha! [laughing] See you all!"),
]
REUSE = {'a0', 'g1', 'g2'}          # kept from the first recording
SAY = [('SSHE', 'S.S.H.E.'), ('HIRARC', 'High-Rack'), ('ERP', 'E.R.P.'), ('iCOP', 'eye-cop'), ('KLIA', 'K.L.I.A.'),
       ('Fr8labs', 'Freight Labs'), ('HOD', 'H.O.D.'), ('Q3', 'Q-three'), ('live at the', 'lyve at the'), ('A.I. genie', 'A.I. genie')]
def spoken(t):
    for a, b in SAY: t = re.sub(r'\b' + re.escape(a) + r'\b', b, t)
    return t
if __name__ == "__main__":
    new = [(k, spoken(t)) for k, t in S if k not in REUSE]
    print("new chars", sum(len(t) for _, t in new), "clips", len(new))
    words = sum(len(re.sub(r'\[.*?\]', '', t).split()) for _, t in S); print("words", words, "≈", round(words / 2.55), "s")
