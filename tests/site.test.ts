import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function loadSiteLogic() {
  const configCode = fs.readFileSync(path.resolve('js/site-config.js'), 'utf8');
  const mainCode = fs.readFileSync(path.resolve('js/main.js'), 'utf8');

  const sandbox: Record<string, unknown> = {
    window: {},
    globalThis: {},
  };
  sandbox.globalThis = sandbox;

  vm.runInNewContext(configCode, sandbox);
  vm.runInNewContext(mainCode, sandbox);

  return {
    config: (sandbox.window as Record<string, unknown>).SITE_CONFIG as Record<string, any>,
    logic: sandbox.__BabysitterSiteLogic as Record<string, (...args: any[]) => any>,
  };
}

test('config defaults use respectful Sie tone, mailto mode, hidden courses, and no photo', () => {
  const { config, logic } = loadSiteLogic();
  assert.equal(config.person.anrede, 'sie');
  assert.equal(config.contact.formMode, 'mailto');
  assert.equal(config.heroPhoto.enabled, false);
  assert.equal(logic.getDisplayHourlyRate(config), 'Nach gemeinsamer Absprache');

  const confirmed = logic.getConfirmedCredentials(config);
  assert.equal(confirmed.length, 1);
  assert.equal(confirmed[0].id, 'familie');
});

test('template interpolation and Sie/Du tone switcher work cleanly', () => {
  const { config, logic } = loadSiteLogic();
  const customConfig: Record<string, any> = {
    ...config,
    person: { ...config.person, vorname: 'Lena', alter: 14, anrede: 'du' },
  };
  assert.equal(
    logic.interpolateTemplate(customConfig.brand.wordmark, customConfig),
    'Lena babysittet'
  );
  assert.equal(
    logic.resolveToneText(
      customConfig,
      customConfig.brand.heroTitleSie,
      customConfig.brand.heroTitleDu
    ),
    'Entspannte Nachmittage für dich – fröhliche Spielzeit für dein Kind'
  );
});

test('contact form validation rejects empty fields and missing consent, accepts email or phone', () => {
  const { logic } = loadSiteLogic();

  const emptyResult = logic.validateContactForm({
    parentName: '',
    parentContact: '',
    childrenInfo: '',
    preferredTime: '',
    message: '',
    consent: false,
    website_url: '',
  });
  assert.equal(emptyResult.isBot, false);
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.parentName);
  assert.ok(emptyResult.errors.parentContact);
  assert.ok(emptyResult.errors.childrenInfo);
  assert.ok(emptyResult.errors.message);
  assert.ok(emptyResult.errors.consent);

  const validPhoneResult = logic.validateContactForm({
    parentName: 'Familie Weber',
    parentContact: '03949 123456',
    childrenInfo: '2 Kinder, 4 und 7 Jahre',
    preferredTime: 'Dienstags 15:30–17:30 Uhr',
    message: 'Wir suchen eine nette Betreuung für den Dienstagnachmittag.',
    consent: true,
    website_url: '',
  });
  assert.equal(validPhoneResult.isValid, true);
  assert.equal(Object.keys(validPhoneResult.errors).length, 0);
});

test('honeypot silently traps automated bot submissions', () => {
  const { logic } = loadSiteLogic();
  const botResult = logic.validateContactForm({
    parentName: 'Spam Bot',
    parentContact: 'bot@example.com',
    childrenInfo: '1 Kind, 5 Jahre',
    message: 'Buy cheap links now on our site!',
    consent: true,
    website_url: 'https://spam.example',
  });
  assert.equal(botResult.isBot, true);
  assert.equal(botResult.isValid, false);
});

test('mailto builder creates properly encoded mailto URL and Web3Forms guard blocks placeholders', () => {
  const { config, logic } = loadSiteLogic();
  assert.equal(logic.isWeb3FormsConfigured(config), false);

  const configured = {
    ...config,
    contact: { ...config.contact, web3formsAccessKey: 'a1b2c3d4-real-key-9999' },
  };
  assert.equal(logic.isWeb3FormsConfigured(configured), true);

  const inquiry = logic.buildMailtoInquiry(
    {
      parentName: 'Anna Müller',
      parentContact: 'anna@beispiel.de',
      childrenInfo: '1 Kind, 6 Jahre',
      preferredTime: 'Donnerstags ab 15:00 Uhr',
      message: 'Wir freuen uns auf ein kurzes Kennenlernen in Oschersleben.',
    },
    config
  );
  assert.equal(inquiry.to, 'eltern-kontakt@beispiel.de');
  assert.ok(inquiry.href.startsWith('mailto:eltern-kontakt%40beispiel.de?subject='));
  assert.ok(inquiry.body.includes('Anna Müller'));
  assert.ok(inquiry.body.includes('1 Kind, 6 Jahre'));
});

test('HTML pages contain zero external font/tracker URLs, impressum uses § 5 DDG, and flyer-a5 has A5 print CSS', () => {
  const pages = ['index.html', 'impressum.html', 'datenschutz.html', '404.html', 'flyer-a5.html'];
  for (const file of pages) {
    const html = fs.readFileSync(path.resolve(file), 'utf8');
    assert.equal(
      /fonts\.googleapis\.com|fonts\.gstatic\.com|googletagmanager|google-analytics|facebook\.net|cdn\./i.test(html),
      false,
      `${file} must not load external CDNs or trackers`
    );
  }
  const impressum = fs.readFileSync(path.resolve('impressum.html'), 'utf8');
  assert.ok(impressum.includes('§ 5 Digitale-Dienste-Gesetz (DDG)'));
  assert.equal(/TMG/.test(impressum), false, 'impressum.html must not reference outdated TMG');

  const flyer = fs.readFileSync(path.resolve('flyer-a5.html'), 'utf8');
  assert.ok(flyer.includes('@page') && flyer.includes('size: A5'));
  assert.ok(flyer.includes('id="print-flyer-btn"'));
  assert.ok(flyer.includes('id="flyer-qr-placeholder"'));

  const { config } = loadSiteLogic();
  assert.equal(config.flyer.websiteUrl, '[IHRE-WEBSITE-URL.DE]');
});
