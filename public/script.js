const form = document.getElementById('shortenForm');
const longUrlInput = document.getElementById('longUrlInput');
const resultBox = document.getElementById('resultBox');
const shortUrlLink = document.getElementById('shortUrlLink');
const copyBtn = document.getElementById('copyBtn');
const errorMsg = document.getElementById('errorMsg');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMsg.classList.add('hidden');
  resultBox.classList.add('hidden');

  const longUrl = longUrlInput.value.trim();

  try {
    const res = await fetch('/api/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ longUrl })
    });

    const data = await res.json();

    if (!res.ok) {
      errorMsg.innerText = data.error || 'Something went wrong';
      errorMsg.classList.remove('hidden');
      return;
    }

    shortUrlLink.href = data.shortUrl;
    shortUrlLink.innerText = data.shortUrl;
    resultBox.classList.remove('hidden');
    longUrlInput.value = '';
  } catch (err) {
    errorMsg.innerText = 'Could not reach the server';
    errorMsg.classList.remove('hidden');
  }
});

copyBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(shortUrlLink.innerText).then(() => {
    copyBtn.innerText = 'Copied!';
    copyBtn.classList.add('copied');
    setTimeout(() => {
      copyBtn.innerText = 'Copy';
      copyBtn.classList.remove('copied');
    }, 1500);
  });
});