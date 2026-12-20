# Guide 5 (DRAFT): "How to" page for contestants

Status: DRAFT, 2026-12-08. English first, Romanian below. Words in [SQUARE BRACKETS] are filled in by the organizer per
contest. The "What is recorded" and "Privacy" parts only point to the contestant sheet in guide 1, which still needs
legal review: do not copy numbers or retention periods into this page. The countdown and the offline documentation are
marked "if your organizer turned it on": both are now in the image (`ck-countdown`, `/opt/ck-docs`); check the wording
against a booted stick before this page goes out.

This page is meant to be the default help file on the contest stick (and a web page). It describes what the software
does for a contestant. It does not describe how the system is protected.

---

# English

## How to: your contest computer

### Starting
1. Plug in the stick, switch the laptop on and pick the USB stick in the boot menu. [ORGANIZER: boot key for the laptops
   used in this contest.]
2. The desktop starts by itself. A message from the organizer may appear.
3. If the computer asks for your name or your team name, type it and confirm. It asks once.

### The desktop
- It is a normal Linux desktop with a panel and a menu. Open programs from the menu or the desktop icons.
- Your files live in your home folder. **They are deleted when the stick is reset, so save nothing you need.**
- Only the websites the organizer allowed open. Other sites are refused: that is on purpose, not a fault of your computer.
- The contest site is the one your organizer gave you ([CONTEST SITE]). Log in there with your own handle.

### Writing and running code
- Editors: VSCodium (like Visual Studio Code) and Code::Blocks.
- Compilers and interpreters: C, C++, Python and, if your image has them, Java and Kotlin.
- Open a terminal from the menu and build the usual way, for example `g++ -O2 -o prog prog.cpp` or `python3 prog.py`.
- Submit on the contest site, as in any contest. Your code is not copied by this computer.

### The countdown (if your organizer turned it on)
A clock on the screen shows how long is left: "Starts in ...", then "Ends in ...", and "Contest over". The last 15 minutes
it turns red, and you get a notice 15 and 5 minutes before the end. It follows the organizer's clock, not the laptop's.
If the end time is moved, the clock follows it. A "≈" in front of the time means the computer has not yet heard from the
organizer's server and shows its best guess.

### Documentation without the Internet (if your organizer turned it on)
The "Documentation" icon on the desktop and the "Documentation" bookmark in the browser open a page with offline
references, for example C and C++ (cppreference) and Python. [ORGANIZER: list what this contest carries.] Each package
shows its licence and where it comes from.

### Messages
- The **Messages** program writes to the organizers and shows what they write to you. Use it for a question or a problem.
  Do not wait: a problem reported early costs you less time.
- The organizer may also show a message on your screen.

### What is recorded
This computer records some things so the contest can be checked afterwards, for example the screen and which allowed
sites it opened. The full list, who sees it and how long it is kept is on the contestant sheet [LINK: guide 1 text, once
approved]. Because the screen is recorded, do not open private accounts on this computer.

### If something goes wrong
- The screen is frozen, the contest site does not load, or the computer restarted: use Messages if you can, otherwise
  raise your hand and tell the proctor [PROCTOR CONTACT].
- Do not unplug the stick during the contest.

### Who to ask
[CONTACT NAME, E-MAIL, PHONE]

---

# Română

## Cum se folosește: calculatorul tău de concurs

### Pornirea
1. Conectează stick-ul, pornește laptopul și alege stick-ul USB în meniul de pornire. [ORGANIZATOR: tasta de boot pentru
   laptopurile folosite la acest concurs.]
2. Desktopul pornește singur. Poate apărea un mesaj de la organizator.
3. Dacă calculatorul îți cere numele sau numele echipei, scrie-l și confirmă. Te întreabă o singură dată.

### Desktopul
- Este un desktop Linux obișnuit, cu panou și meniu. Deschide programele din meniu sau de pe iconițele de pe desktop.
- Fișierele tale sunt în folderul tău personal (home). **Se șterg când stick-ul este resetat, deci nu salva nimic de care
  ai nevoie.**
- Se deschid doar site-urile permise de organizator. Celelalte sunt refuzate: este intenționat, nu o defecțiune a
  calculatorului.
- Site-ul concursului este cel primit de la organizator ([SITE CONCURS]). Autentifică-te acolo cu propriul tău nume de
  utilizator (handle).

### Scrierea și rularea codului
- Editoare: VSCodium (asemănător cu Visual Studio Code) și Code::Blocks.
- Compilatoare și interpretoare: C, C++, Python și, dacă imaginea le are, Java și Kotlin.
- Deschide un terminal din meniu și compilează ca de obicei, de exemplu `g++ -O2 -o prog prog.cpp` sau
  `python3 prog.py`.
- Trimite soluțiile pe site-ul concursului, ca la orice concurs. Acest calculator nu copiază codul tău.

### Cronometrul (dacă organizatorul l-a activat)
Un ceas pe ecran arată cât timp a rămas: „Începe în ...”, apoi „Se termină în ...” și „Concurs încheiat”. În ultimele
15 minute devine roșu, iar cu 15 și cu 5 minute înainte de final primești o notificare. Urmărește ceasul
organizatorului, nu pe cel al laptopului. Dacă ora de final se mută, ceasul o urmează. Semnul „≈” în fața orei înseamnă
că calculatorul nu a primit încă răspuns de la serverul organizatorului și arată o estimare.

### Documentație fără Internet (dacă organizatorul a activat-o)
Iconița „Documentație” de pe desktop și bookmark-ul „Documentație” din browser deschid o pagină cu referințe offline,
de exemplu C și C++ (cppreference) și Python. [ORGANIZATOR: enumeră ce conține acest concurs.] Fiecare pachet îi arată
licența și sursa.

### Mesaje
- Programul **Messages** scrie organizatorilor și afișează ce îți scriu ei. Folosește-l pentru o întrebare sau o
  problemă. Nu aștepta: o problemă anunțată devreme te costă mai puțin timp.
- Organizatorul poate afișa și un mesaj direct pe ecranul tău.

### Ce se înregistrează
Acest calculator înregistrează anumite lucruri ca să poată fi verificat concursul după aceea, de exemplu ecranul și ce
site-uri permise s-au deschis. Lista completă, cine o vede și cât timp se păstrează sunt în fișa concurentului
[LINK: textul ghidului 1, după aprobare]. Pentru că ecranul este înregistrat, nu deschide conturi private pe acest
calculator.

### Dacă ceva nu merge
- Ecranul este înghețat, site-ul concursului nu se încarcă sau calculatorul s-a repornit: folosește Messages dacă poți,
  altfel ridică mâna și spune supraveghetorului [CONTACT SUPRAVEGHETOR].
- Nu scoate stick-ul din laptop în timpul concursului.

### Pe cine întrebi
[NUME CONTACT, E-MAIL, TELEFON]
