// Hier die echte, freigegebene Kontaktadresse des Schulprojekts eintragen.
const contactEmail = '';
const form = document.getElementById('contactForm');
const contactStatus = document.getElementById('contactStatus');

// Kontaktadresse auch in der Seitenleiste anzeigen.
if (contactEmail) {
    const link = document.getElementById('contactMailLink');
    link.href = 'mailto:' + contactEmail;
    link.textContent = contactEmail;
    link.hidden = false;
    document.getElementById('contactAddress').hidden = true;
}

// HTML prüft Pflichtfelder; JavaScript bereitet eine E-Mail vor.
form.addEventListener('submit', event => {
    event.preventDefault();
    if (!contactEmail) {
        contactStatus.textContent = 'Die Kontaktadresse wurde noch nicht eingerichtet.';
        return;
    }
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('contactSubject').value.trim();
    const message = document.getElementById('contactMessage').value.trim();
    const body = `Name: ${name}\nE-Mail: ${email}\n\n${message}`;

    // Sonderzeichen kodieren, damit der E-Mail-Link korrekt bleibt.
    const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    contactStatus.textContent = 'Bitte sende die Nachricht in deinem E-Mail-Programm selbst ab.';
    window.location.href = mailto;
});
