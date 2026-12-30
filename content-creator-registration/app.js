/**
 * SankalpAgni — Content Creator Registration (GitHub Pages Friendly)
 *
 * LIVE BACKEND SETUP (choose ONE free option):
 * 1. Google Sheets (Recommended): Deploy `google-apps-script.gs` as a Web App
 *    and paste the `https://script.google.com/macros/s/.../exec` URL below.
 * 2. Formspree / Web3Forms: Paste your endpoint URL (e.g., https://formspree.io/f/xxxxxx).
 */
const CONFIG = {
  // Paste your live endpoint URL here once deployed:
  SUBMISSION_ENDPOINT: '',
  // Optional: fallback contact email shown on the "Send via Email" button
  SUPPORT_EMAIL: 'support@sankalpagni.com',
  // Set to 'google_script' or 'json' (auto-detected if left as 'auto')
  MODE: 'auto',
};

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi (NCT)',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman & Nicobar Islands',
  'Chandigarh',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Lakshadweep',
];

const form = document.getElementById('creatorForm');
const stateSelect = document.getElementById('state');
const mobileInput = document.getElementById('mobile');
const whatsappInput = document.getElementById('whatsapp');
const sameWhatsappCheck = document.getElementById('sameWhatsapp');
const bioInput = document.getElementById('bio');
const bioCount = document.getElementById('bioCount');
const formError = document.getElementById('formError');
const submitBtn = document.getElementById('submitBtn');
const demoNotice = document.getElementById('demoNotice');
const successCard = document.getElementById('successCard');
const copyToast = document.getElementById('copyToast');

let lastSubmission = null;

// Populate Indian States dropdown
INDIAN_STATES.forEach((st) => {
  const opt = document.createElement('option');
  opt.value = st;
  opt.textContent = st;
  stateSelect.appendChild(opt);
});

// Show preview banner if no backend URL is configured yet
if (!CONFIG.SUBMISSION_ENDPOINT) {
  demoNotice.hidden = false;
}

// Keep WhatsApp synced with Mobile when checked
function syncWhatsapp() {
  if (sameWhatsappCheck.checked) {
    whatsappInput.value = mobileInput.value;
    whatsappInput.disabled = true;
  } else {
    whatsappInput.disabled = false;
  }
}
syncWhatsapp();
sameWhatsappCheck.addEventListener('change', syncWhatsapp);
mobileInput.addEventListener('input', () => {
  mobileInput.value = mobileInput.value.replace(/\D/g, '').slice(0, 10);
  if (sameWhatsappCheck.checked) whatsappInput.value = mobileInput.value;
});
whatsappInput.addEventListener('input', () => {
  whatsappInput.value = whatsappInput.value.replace(/\D/g, '').slice(0, 10);
});

// Live character count for bio
bioInput.addEventListener('input', () => {
  bioCount.textContent = `${bioInput.value.length} / 600`;
});

function showError(msg) {
  formError.textContent = msg;
  formError.hidden = false;
  formError.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function clearError() {
  formError.hidden = true;
  formError.textContent = '';
}

function getCheckedValues(name) {
  return Array.from(form.querySelectorAll(`input[name="${name}"]:checked`)).map((el) => el.value);
}

function generateRefId() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SA-CC-${year}-${rand}`;
}

function buildSummaryText(data) {
  return [
    `SankalpAgni — Content Creator Registration`,
    `Reference ID: ${data.refId}`,
    `Submitted: ${data.submittedAt}`,
    `----------------------------------------`,
    `Full Name: ${data.fullName}`,
    `Email: ${data.email}`,
    `Mobile: ${data.mobile}`,
    `WhatsApp: ${data.whatsapp}`,
    `Location: ${data.city}, ${data.state}`,
    `Qualification: ${data.qualification}`,
    `Role: ${data.currentRole}`,
    `Organization: ${data.organization || '—'}`,
    `Experience: ${data.experience}`,
    `Subjects: ${data.subjects.join(', ')}`,
    `Content Types: ${data.contentTypes.join(', ')}`,
    `Languages: ${data.languages.join(', ')}`,
    `Availability: ${data.availability}`,
    `Engagement Model: ${data.engagementType}`,
    `Portfolio URL: ${data.portfolioUrl || '—'}`,
    `Notes: ${data.bio || '—'}`,
  ].join('\n');
}

function saveLocalBackup(data) {
  try {
    const key = 'sankalpagni_creator_regs_v1';
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.unshift(data);
    localStorage.setItem(key, JSON.stringify(existing.slice(0, 50)));
  } catch {
    // ignore storage errors
  }
}

async function sendToEndpoint(payload) {
  const url = CONFIG.SUBMISSION_ENDPOINT.trim();
  if (!url) {
    return { live: false, statusLabel: 'Saved Locally (Preview Mode)' };
  }

  const isGoogleScript =
    CONFIG.MODE === 'google_script' || url.includes('script.google.com/macros');

  if (isGoogleScript) {
    // Use text/plain + no-cors to avoid CORS preflight failures on Google Apps Script
    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    return { live: true, statusLabel: 'Submitted to Live Sheet' };
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error('Could not submit registration right now. Please try again in a moment.');
  }
  return { live: true, statusLabel: 'Submitted Successfully' };
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();

  // Honeypot spam check
  if (form.website_url.value.trim() !== '') {
    return;
  }

  const fullName = form.fullName.value.trim();
  const email = form.email.value.trim();
  const mobile = form.mobile.value.trim();
  const whatsapp = sameWhatsappCheck.checked ? mobile : form.whatsapp.value.trim() || mobile;
  const city = form.city.value.trim();
  const state = form.state.value;
  const qualification = form.qualification.value;
  const currentRole = form.currentRole.value;
  const experience = form.experience.value;
  const subjects = getCheckedValues('subjects');
  const contentTypes = getCheckedValues('contentTypes');
  const languages = getCheckedValues('languages');
  const availability = form.availability.value;
  const engagementType = form.engagementType.value;

  if (!fullName || !email || !/^\d{10}$/.test(mobile) || !city || !state) {
    showError('Please fill in your Full Name, valid Email ID, 10-digit Mobile Number, City, and State.');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError('Please enter a valid Email Address.');
    return;
  }
  if (!qualification || !currentRole || !experience) {
    showError('Please complete your Qualification, Current Role, and Experience.');
    return;
  }
  if (subjects.length === 0) {
    showError('Please select at least one Subject you can contribute to.');
    return;
  }
  if (contentTypes.length === 0) {
    showError('Please select at least one Content Type you can generate.');
    return;
  }
  if (languages.length === 0) {
    showError('Please select at least one Language you can write or translate in.');
    return;
  }
  if (!availability || !engagementType) {
    showError('Please select your Weekly Availability and Preferred Collaboration Model.');
    return;
  }
  if (!form.declaration.checked) {
    showError('Please accept the originality declaration before submitting.');
    return;
  }

  const payload = {
    refId: generateRefId(),
    submittedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    fullName,
    email,
    mobile,
    whatsapp,
    city,
    state,
    qualification,
    currentRole,
    organization: form.organization.value.trim(),
    experience,
    subjects,
    contentTypes,
    languages,
    availability,
    engagementType,
    portfolioUrl: form.portfolioUrl.value.trim(),
    bio: form.bio.value.trim(),
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  try {
    const result = await sendToEndpoint(payload);
    saveLocalBackup({ ...payload, status: result.statusLabel });
    lastSubmission = { ...payload, status: result.statusLabel };

    document.getElementById('recRefId').textContent = payload.refId;
    document.getElementById('recName').textContent = payload.fullName;
    document.getElementById('recSubjects').textContent = payload.subjects.join(', ');
    document.getElementById('recTypes').textContent = payload.contentTypes.join(', ');
    document.getElementById('recLanguages').textContent = payload.languages.join(', ');
    document.getElementById('recStatus').textContent = result.statusLabel;

    const mailSubject = encodeURIComponent(`SankalpAgni Content Creator Registration — ${payload.fullName} (${payload.refId})`);
    const mailBody = encodeURIComponent(buildSummaryText(payload));
    document.getElementById('emailFallbackBtn').href = `mailto:${CONFIG.SUPPORT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;

    form.hidden = true;
    demoNotice.hidden = true;
    successCard.hidden = false;
    successCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    showError(err.message || 'Submission failed. Please try again.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Registration';
  }
});

form.addEventListener('reset', () => {
  setTimeout(() => {
    clearError();
    sameWhatsappCheck.checked = true;
    syncWhatsapp();
    bioCount.textContent = '0 / 600';
  }, 0);
});

document.getElementById('copySummaryBtn').addEventListener('click', () => {
  if (!lastSubmission) return;
  navigator.clipboard?.writeText(buildSummaryText(lastSubmission));
  copyToast.textContent = 'Registration summary copied to clipboard!';
  setTimeout(() => (copyToast.textContent = ''), 2500);
});

document.getElementById('downloadReceiptBtn').addEventListener('click', () => {
  if (!lastSubmission) return;
  const blob = new Blob([buildSummaryText(lastSubmission)], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${lastSubmission.refId}.txt`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('newRegBtn').addEventListener('click', () => {
  form.reset();
  successCard.hidden = true;
  form.hidden = false;
  if (!CONFIG.SUBMISSION_ENDPOINT) demoNotice.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
