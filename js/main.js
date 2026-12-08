/**
 * ============================================================================
 * HAUPTSKRIPT (js/main.js)
 * Hydriert Inhalte aus window.SITE_CONFIG, steuert mobiles Menü & validiert
 * das Eltern-Kontaktformular (mailto:-Modus & vorbereiteter Web3Forms-Modus).
 * ============================================================================
 */

(function () {
  'use strict';

  /**
   * Ersetzt einfache Platzhalter wie {{vorname}}, {{alter}}, {{rolle}}, {{ort}}.
   */
  function interpolateTemplate(template, config) {
    if (typeof template !== 'string') return '';
    const person = (config && config.person) || {};
    return template
      .replace(/\{\{vorname\}\}/g, String(person.vorname || '[VORNAME]'))
      .replace(/\{\{alter\}\}/g, String(person.alter || 14))
      .replace(/\{\{rolle\}\}/g, String(person.rolle || 'Babysitterin'))
      .replace(/\{\{ort\}\}/g, String(person.ort || 'Oschersleben (Bode)'));
  }

  /**
   * Wählt abhängig von person.anrede ('sie' | 'du') den passenden Text.
   */
  function resolveToneText(config, sieText, duText) {
    const anrede =
      config && config.person && typeof config.person.anrede === 'string'
        ? config.person.anrede.trim().toLowerCase()
        : 'sie';
    return anrede === 'du' && duText ? duText : sieText;
  }

  /**
   * Gibt die darzustellende Vergütung zurück (Richtwert oder Absprache-Text).
   */
  function getDisplayHourlyRate(config) {
    const avail = (config && config.availability) || {};
    const rate = typeof avail.hourlyRate === 'string' ? avail.hourlyRate.trim() : '';
    if (rate.length > 0) {
      return rate;
    }
    return avail.hourlyRateFallback || 'Nach gemeinsamer Absprache';
  }

  /**
   * Filtert nur explizit bestätigte Erfahrungen / Nachweise.
   */
  function getConfirmedCredentials(config) {
    const list =
      config && config.about && Array.isArray(config.about.credentials)
        ? config.about.credentials
        : [];
    return list.filter(function (item) {
      return Boolean(item && item.enabled === true);
    });
  }

  /**
   * Prüft, ob ein Kontaktwert eine plausible E-Mail oder Rückruf-Telefonnummer ist.
   */
  function isValidContactValue(value) {
    const trimmed = String(value || '').trim();
    if (!trimmed) return false;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (emailPattern.test(trimmed)) {
      return true;
    }
    const digitsOnly = trimmed.replace(/\D/g, '');
    const phoneCharsOnly = /^[+\d\s()/-]+$/.test(trimmed);
    return phoneCharsOnly && digitsOnly.length >= 6 && digitsOnly.length <= 20;
  }

  /**
   * Validiert das Eltern-Kontaktformular inkl. Honeypot-Spamschutz.
   */
  function validateContactForm(values) {
    const data = values || {};
    const honeypot = String(data.website_url || '').trim();

    if (honeypot.length > 0) {
      return {
        isBot: true,
        isValid: false,
        errors: {},
      };
    }

    const errors = {};
    const parentName = String(data.parentName || '').trim();
    const parentContact = String(data.parentContact || '').trim();
    const childrenInfo = String(data.childrenInfo || '').trim();
    const message = String(data.message || '').trim();
    const consent = Boolean(data.consent);

    if (parentName.length < 2) {
      errors.parentName = 'Bitte geben Sie Ihren Namen an (mind. 2 Zeichen).';
    }

    if (!isValidContactValue(parentContact)) {
      errors.parentContact =
        'Bitte geben Sie eine gültige E-Mail-Adresse oder Telefonnummer für den Rückruf an.';
    }

    if (childrenInfo.length < 2) {
      errors.childrenInfo =
        'Bitte nennen Sie kurz Anzahl und ungefähres Alter der Kinder (ohne Namen oder Gesundheitsdaten).';
    }

    if (message.length < 10) {
      errors.message =
        'Bitte schreiben Sie eine kurze Nachricht (mind. 10 Zeichen), damit wir Ihr Anliegen verstehen.';
    }

    if (!consent) {
      errors.consent =
        'Bitte bestätigen Sie den Datenschutzhinweis, damit wir Ihre Anfrage bearbeiten dürfen.';
    }

    return {
      isBot: false,
      isValid: Object.keys(errors).length === 0,
      errors: errors,
    };
  }

  /**
   * Prüft, ob der Web3Forms Access Key tatsächlich konfiguriert wurde.
   */
  function isWeb3FormsConfigured(config) {
    const key =
      config && config.contact && typeof config.contact.web3formsAccessKey === 'string'
        ? config.contact.web3formsAccessKey.trim()
        : '';
    if (!key) return false;
    if (key.indexOf('[') !== -1 || key.indexOf(']') !== -1) return false;
    if (/EINTRAGEN|BEISPIEL|PLACEHOLDER/i.test(key)) return false;
    return key.length >= 8;
  }

  /**
   * Erstellt einen sauber kodierten mailto:-Link samt strukturiertem Nachrichtentext.
   */
  function buildMailtoInquiry(values, config) {
    const contact = (config && config.contact) || {};
    const to = String(contact.parentEmail || 'eltern-kontakt@beispiel.de').trim();
    const prefix = String(contact.subjectPrefix || 'Babysitting-Anfrage Oschersleben').trim();
    const parentName = String((values && values.parentName) || '').trim();
    const parentContact = String((values && values.parentContact) || '').trim();
    const childrenInfo = String((values && values.childrenInfo) || '').trim();
    const preferredTime = String((values && values.preferredTime) || '').trim();
    const message = String((values && values.message) || '').trim();

    const subject = prefix + (parentName ? ' – ' + parentName : '');
    const lines = [
      'Guten Tag,',
      '',
      'über die Website wurde folgende unverbindliche Anfrage zum Kennenlernen erstellt:',
      '',
      'Name (Elternteil): ' + parentName,
      'Kontakt (E-Mail / Rückruf): ' + parentContact,
      'Anzahl & ungefähres Alter der Kinder: ' + childrenInfo,
      'Wunschzeitraum / Dauer: ' + (preferredTime || 'Noch offen / nach Absprache'),
      '',
      'Nachricht:',
      message,
      '',
      'Hinweis: Einwilligung zur Verarbeitung der Anfrage gemäß Datenschutzerklärung wurde im Formular bestätigt.',
    ];
    const body = lines.join('\n');
    const href =
      'mailto:' +
      encodeURIComponent(to) +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(body);

    return {
      to: to,
      subject: subject,
      body: body,
      href: href,
    };
  }

  /**
   * Erstellt das JSON-Payload für den vorbereiteten Web3Forms-Modus.
   */
  function buildWeb3FormsPayload(values, config) {
    const contact = (config && config.contact) || {};
    const parentName = String((values && values.parentName) || '').trim();
    const prefix = String(contact.subjectPrefix || 'Babysitting-Anfrage Oschersleben').trim();
    return {
      access_key: String(contact.web3formsAccessKey || '').trim(),
      subject: prefix + (parentName ? ' – ' + parentName : ''),
      from_name: parentName,
      kontakt: String((values && values.parentContact) || '').trim(),
      kinder_alter_anzahl: String((values && values.childrenInfo) || '').trim(),
      wunschzeitraum: String((values && values.preferredTime) || '').trim() || 'Nach Absprache',
      nachricht: String((values && values.message) || '').trim(),
      botcheck: '',
    };
  }

  // Export der reinen Logik für Unit-Tests
  const pureLogic = {
    interpolateTemplate: interpolateTemplate,
    resolveToneText: resolveToneText,
    getDisplayHourlyRate: getDisplayHourlyRate,
    getConfirmedCredentials: getConfirmedCredentials,
    isValidContactValue: isValidContactValue,
    validateContactForm: validateContactForm,
    isWeb3FormsConfigured: isWeb3FormsConfigured,
    buildMailtoInquiry: buildMailtoInquiry,
    buildWeb3FormsPayload: buildWeb3FormsPayload,
  };

  if (typeof globalThis !== 'undefined') {
    globalThis.__BabysitterSiteLogic = pureLogic;
  }

  // Ab hier reine Browser-DOM-Initialisierung
  if (typeof document === 'undefined') {
    return;
  }

  function hydratePage(config) {
    const brandWordmark = interpolateTemplate(
      (config.brand && config.brand.wordmark) || '{{vorname}} babysittet',
      config
    );
    const brandFullTitle = interpolateTemplate(
      (config.brand && config.brand.fullTitle) || '{{vorname}} babysittet · Oschersleben (Bode)',
      config
    );
    const heroTitle = interpolateTemplate(
      resolveToneText(
        config,
        config.brand && config.brand.heroTitleSie,
        config.brand && config.brand.heroTitleDu
      ),
      config
    );
    const heroLead = interpolateTemplate(
      resolveToneText(
        config,
        config.brand && config.brand.heroLeadSie,
        config.brand && config.brand.heroLeadDu
      ),
      config
    );
    const aboutIntro = interpolateTemplate(
      resolveToneText(
        config,
        config.about && config.about.intro,
        config.about && config.about.introDu
      ),
      config
    );

    const parentEmail =
      (config.contact && config.contact.parentEmail) || 'eltern-kontakt@beispiel.de';
    const hourlyRate = getDisplayHourlyRate(config);
    const areasText =
      config.availability && Array.isArray(config.availability.areas)
        ? config.availability.areas.join(' · ')
        : 'Oschersleben (Bode)';

    const valueMap = {
      wordmark: brandWordmark,
      fullTitle: brandFullTitle,
      vorname: String((config.person && config.person.vorname) || '[VORNAME]'),
      alter: String((config.person && config.person.alter) || 14),
      rolle: String((config.person && config.person.rolle) || 'Babysitterin'),
      ort: String((config.person && config.person.ort) || 'Oschersleben (Bode)'),
      locationLabel: String(
        (config.brand && config.brand.locationLabel) || 'Oschersleben (Bode) & Umgebung'
      ),
      heroTitle: heroTitle,
      heroLead: heroLead,
      aboutIntro: aboutIntro,
      ageGroup: String((config.care && config.care.ageGroup) || 'Kinder von 3 bis 10 Jahren'),
      boundariesNote: String((config.care && config.care.boundariesNote) || ''),
      timeWindow: String((config.availability && config.availability.timeWindow) || ''),
      maxDuration: String((config.availability && config.availability.maxDuration) || ''),
      availabilityNote: String((config.availability && config.availability.note) || ''),
      areasText: areasText,
      wayHomeNote: String((config.availability && config.availability.wayHomeNote) || ''),
      hourlyRate: hourlyRate,
      hourlyRateNote: String((config.availability && config.availability.hourlyRateNote) || ''),
      parentEmail: parentEmail,
      guardianName: String(
        (config.legal && config.legal.guardianName) || '[VOR- UND NACHNAME ERZIEHUNGSBERECHTIGTER]'
      ),
      streetAddress: String(
        (config.legal && config.legal.streetAddress) ||
          '[STRASSE UND HAUSNUMMER – LADUNGSFÄHIGE ANSCHRIFT]'
      ),
      cityZip: String((config.legal && config.legal.cityZip) || '39387 Oschersleben (Bode)'),
      country: String((config.legal && config.legal.country) || 'Deutschland'),
      legalPhone: String((config.legal && config.legal.phone) || ''),
      hostingProvider: String(
        (config.legal && config.legal.hostingProvider) || '[HOSTING-ANBIETER]'
      ),
      lastUpdated: String((config.legal && config.legal.lastUpdated) || 'Stand: 2026'),
      websiteUrl: String((config.flyer && config.flyer.websiteUrl) || '[IHRE-WEBSITE-URL.DE]'),
    };

    // Alle data-config-Textknoten aktualisieren
    document.querySelectorAll('[data-config]').forEach(function (el) {
      const key = el.getAttribute('data-config');
      if (key && Object.prototype.hasOwnProperty.call(valueMap, key)) {
        el.textContent = valueMap[key];
      }
    });

    // Direkte Eltern-E-Mail-Links aktualisieren
    document.querySelectorAll('[data-config-mailto]').forEach(function (el) {
      el.setAttribute('href', 'mailto:' + parentEmail);
      el.textContent = parentEmail;
    });

    // Persönlichkeits-Liste befüllen
    const personalityList = document.getElementById('personality-list');
    if (personalityList && config.about && Array.isArray(config.about.personality)) {
      personalityList.innerHTML = '';
      config.about.personality.forEach(function (point) {
        const li = document.createElement('li');
        li.innerHTML =
          '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>';
        const span = document.createElement('span');
        span.textContent = point;
        li.appendChild(span);
        personalityList.appendChild(li);
      });
    }

    // Bestätigte Erfahrungen & Nachweise (unbestätigte bleiben verborgen)
    const credentialsContainer = document.getElementById('credentials-list');
    const credentialsEmptyNote = document.getElementById('credentials-empty-note');
    if (credentialsContainer) {
      const confirmed = getConfirmedCredentials(config);
      credentialsContainer.innerHTML = '';
      if (confirmed.length === 0) {
        if (credentialsEmptyNote) {
          credentialsEmptyNote.hidden = false;
        }
      } else {
        if (credentialsEmptyNote) {
          credentialsEmptyNote.hidden = true;
        }
        confirmed.forEach(function (cred) {
          const item = document.createElement('div');
          item.className = 'credential-item';

          const title = document.createElement('div');
          title.className = 'credential-title';
          title.textContent = cred.title;

          const detail = document.createElement('p');
          detail.className = 'credential-detail';
          detail.textContent = cred.detail;

          item.appendChild(title);
          item.appendChild(detail);
          credentialsContainer.appendChild(item);
        });
      }
    }

    // Optionaler Hero-Foto-Slot
    const heroPhotoFigure = document.getElementById('hero-photo-figure');
    const heroPhotoImg = document.getElementById('hero-photo-img');
    const heroPhotoCaption = document.getElementById('hero-photo-caption');
    const stationeryCard = document.getElementById('hero-stationery-card');
    if (
      heroPhotoFigure &&
      heroPhotoImg &&
      stationeryCard &&
      config.heroPhoto &&
      config.heroPhoto.enabled === true &&
      config.heroPhoto.src
    ) {
      heroPhotoImg.setAttribute('src', config.heroPhoto.src);
      heroPhotoImg.setAttribute('alt', config.heroPhoto.alt || brandFullTitle);
      if (heroPhotoCaption) {
        heroPhotoCaption.textContent = config.heroPhoto.caption || '';
      }
      heroPhotoFigure.hidden = false;
      stationeryCard.hidden = true;
    }

    // Optionaler QR-Code auf flyer-a5.html
    const qrImg = document.getElementById('flyer-qr-img');
    const qrPlaceholder = document.getElementById('flyer-qr-placeholder');
    if (
      qrImg &&
      qrPlaceholder &&
      config.flyer &&
      typeof config.flyer.qrCodeSrc === 'string' &&
      config.flyer.qrCodeSrc.trim().length > 0
    ) {
      qrImg.setAttribute('src', config.flyer.qrCodeSrc.trim());
      qrImg.hidden = false;
      qrPlaceholder.hidden = true;
    }

    // Seitentitel aktualisieren (nur auf Startseite ersetzen, Rechtsseiten behalten Prefix)
    const pageType = document.body.getAttribute('data-page');
    if (pageType === 'home') {
      document.title = brandFullTitle;
    } else if (pageType === 'impressum') {
      document.title = 'Impressum · ' + brandFullTitle;
    } else if (pageType === 'datenschutz') {
      document.title = 'Datenschutzerklärung · ' + brandFullTitle;
    } else if (pageType === '404') {
      document.title = 'Seite nicht gefunden · ' + brandFullTitle;
    } else if (pageType === 'flyer') {
      document.title = 'A5-Flyer · ' + brandFullTitle;
    }
  }

  function setupMobileMenu() {
    const toggleBtn = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    if (!toggleBtn || !mobileNav) return;

    function setOpen(open) {
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggleBtn.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
      mobileNav.hidden = !open;
    }

    toggleBtn.addEventListener('click', function () {
      const isCurrentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!isCurrentlyOpen);
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggleBtn.focus();
      }
    });
  }

  function setupContactForm(config) {
    const form = document.getElementById('parent-contact-form');
    const statusBox = document.getElementById('form-status');
    const submitBtn = document.getElementById('form-submit-btn');
    if (!form || !statusBox) return;

    const fieldMap = {
      parentName: document.getElementById('field-parent-name'),
      parentContact: document.getElementById('field-parent-contact'),
      childrenInfo: document.getElementById('field-children-info'),
      preferredTime: document.getElementById('field-preferred-time'),
      message: document.getElementById('field-message'),
      consent: document.getElementById('field-consent'),
      website_url: document.getElementById('field-website-url'),
    };

    function clearErrors() {
      Object.keys(fieldMap).forEach(function (key) {
        const input = fieldMap[key];
        if (input) {
          input.removeAttribute('aria-invalid');
        }
        const errEl = document.getElementById('error-' + key);
        if (errEl) {
          errEl.textContent = '';
        }
      });
    }

    function showErrors(errors) {
      let firstInvalid = null;
      Object.keys(errors).forEach(function (key) {
        const input = fieldMap[key];
        const errEl = document.getElementById('error-' + key);
        if (input) {
          input.setAttribute('aria-invalid', 'true');
          if (!firstInvalid) firstInvalid = input;
        }
        if (errEl) {
          errEl.textContent = errors[key];
        }
      });

      statusBox.className = 'form-status form-status--error';
      statusBox.hidden = false;
      statusBox.innerHTML =
        '<span class="form-status-title">Bitte prüfen Sie Ihre Eingaben</span>' +
        'Einige Pflichtfelder sind noch unvollständig oder fehlerhaft. Die entsprechenden Felder sind oben markiert.';

      if (firstInvalid) {
        firstInvalid.focus();
      }
    }

    function renderMailtoReady(inquiry) {
      statusBox.className = 'form-status form-status--success';
      statusBox.hidden = false;
      statusBox.innerHTML = '';

      const title = document.createElement('span');
      title.className = 'form-status-title';
      title.textContent = 'Anfrage bereit zum Absenden per E-Mail';

      const desc = document.createElement('p');
      desc.textContent =
        'Ihre Angaben wurden geprüft. Es wurde noch nichts automatisch über einen Server übertragen. Klicken Sie auf „E-Mail-Programm öffnen“, um die fertige Nachricht direkt an ' +
        inquiry.to +
        ' zu senden – oder kopieren Sie den Text in Ihr Webmail-Postfach.';

      const actions = document.createElement('div');
      actions.className = 'mailto-actions';

      const mailtoBtn = document.createElement('a');
      mailtoBtn.className = 'btn btn-primary btn-sm';
      mailtoBtn.href = inquiry.href;
      mailtoBtn.textContent = 'E-Mail-Programm öffnen';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-secondary btn-sm';
      copyBtn.textContent = 'Nachrichtentext kopieren';
      copyBtn.addEventListener('click', function () {
        const fullText = 'An: ' + inquiry.to + '\nBetreff: ' + inquiry.subject + '\n\n' + inquiry.body;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(fullText)
            .then(function () {
              copyBtn.textContent = 'In Zwischenablage kopiert';
            })
            .catch(function () {
              copyBtn.textContent = 'Kopieren nicht verfügbar – bitte unten markieren';
            });
        } else {
          copyBtn.textContent = 'Bitte Text unten manuell kopieren';
        }
      });

      actions.appendChild(mailtoBtn);
      actions.appendChild(copyBtn);

      const preview = document.createElement('pre');
      preview.className = 'mailto-preview';
      preview.textContent = 'An: ' + inquiry.to + '\nBetreff: ' + inquiry.subject + '\n\n' + inquiry.body;

      statusBox.appendChild(title);
      statusBox.appendChild(desc);
      statusBox.appendChild(actions);
      statusBox.appendChild(preview);
      statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearErrors();
      statusBox.hidden = true;

      const values = {
        parentName: fieldMap.parentName ? fieldMap.parentName.value : '',
        parentContact: fieldMap.parentContact ? fieldMap.parentContact.value : '',
        childrenInfo: fieldMap.childrenInfo ? fieldMap.childrenInfo.value : '',
        preferredTime: fieldMap.preferredTime ? fieldMap.preferredTime.value : '',
        message: fieldMap.message ? fieldMap.message.value : '',
        consent: fieldMap.consent ? fieldMap.consent.checked : false,
        website_url: fieldMap.website_url ? fieldMap.website_url.value : '',
      };

      const validation = validateContactForm(values);

      if (validation.isBot) {
        // Stiller Abbruch bei ausgelöstem Honeypot – kein Versand
        form.reset();
        return;
      }

      if (!validation.isValid) {
        showErrors(validation.errors);
        return;
      }

      const mode =
        config.contact && typeof config.contact.formMode === 'string'
          ? config.contact.formMode.trim().toLowerCase()
          : 'mailto';

      if (mode === 'web3forms') {
        if (!isWeb3FormsConfigured(config)) {
          const fallbackInquiry = buildMailtoInquiry(values, config);
          statusBox.className = 'form-status form-status--error';
          statusBox.hidden = false;
          statusBox.innerHTML = '';

          const title = document.createElement('span');
          title.className = 'form-status-title';
          title.textContent = 'Formular-Dienst ist noch nicht eingerichtet';

          const info = document.createElement('p');
          info.textContent =
            'Der Modus „web3forms“ ist aktiviert, aber es wurde noch kein echter Access Key in js/site-config.js hinterlegt. Ihre Nachricht wurde daher nicht versendet. Sie können sie alternativ direkt per E-Mail senden:';

          const actions = document.createElement('div');
          actions.className = 'mailto-actions';

          const fallbackLink = document.createElement('a');
          fallbackLink.className = 'btn btn-primary btn-sm';
          fallbackLink.href = fallbackInquiry.href;
          fallbackLink.textContent = 'Stattdessen per E-Mail senden';
          actions.appendChild(fallbackLink);

          statusBox.appendChild(title);
          statusBox.appendChild(info);
          statusBox.appendChild(actions);
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Wird gesendet …';
        }

        const payload = buildWeb3FormsPayload(values, config);
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        })
          .then(function (response) {
            return response.json().then(function (json) {
              return { ok: response.ok, json: json };
            });
          })
          .then(function (result) {
            if (result.ok && result.json && result.json.success) {
              statusBox.className = 'form-status form-status--success';
              statusBox.hidden = false;
              statusBox.innerHTML =
                '<span class="form-status-title">Vielen Dank für Ihre Anfrage!</span>' +
                'Ihre Nachricht wurde erfolgreich an die Eltern übermittelt. Wir melden uns schnellstmöglich bei Ihnen.';
              form.reset();
            } else {
              throw new Error('Übermittlung fehlgeschlagen');
            }
          })
          .catch(function () {
            const fallbackInquiry = buildMailtoInquiry(values, config);
            statusBox.className = 'form-status form-status--error';
            statusBox.hidden = false;
            statusBox.innerHTML = '';

            const title = document.createElement('span');
            title.className = 'form-status-title';
            title.textContent = 'Versand über den Formular-Dienst nicht möglich';

            const info = document.createElement('p');
            info.textContent =
              'Bitte versuchen Sie es erneut oder senden Sie Ihre Anfrage direkt über Ihr E-Mail-Programm:';

            const actions = document.createElement('div');
            actions.className = 'mailto-actions';

            const fallbackLink = document.createElement('a');
            fallbackLink.className = 'btn btn-primary btn-sm';
            fallbackLink.href = fallbackInquiry.href;
            fallbackLink.textContent = 'E-Mail-Programm öffnen';
            actions.appendChild(fallbackLink);

            statusBox.appendChild(title);
            statusBox.appendChild(info);
            statusBox.appendChild(actions);
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = 'Unverbindlich anfragen';
            }
          });

        return;
      }

      // Standard-Modus A: mailto: (sofort funktionsfähig ohne Server)
      const inquiry = buildMailtoInquiry(values, config);
      renderMailtoReady(inquiry);
    });
  }

  function setupFlyerPrint() {
    const printBtn = document.getElementById('print-flyer-btn');
    if (!printBtn) return;
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const config = window.SITE_CONFIG || {};
    hydratePage(config);
    setupMobileMenu();
    setupContactForm(config);
    setupFlyerPrint();
  });
})();
