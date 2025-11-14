async function generateQuery() {
  const prompt = document.getElementById('prompt').value.trim();
  const queryType = document.getElementById('queryType').value;
  const database = document.getElementById('database').value;
  
  if (!prompt) {
    alert('Please enter a description');
    return;
  }

  const loading = document.getElementById('loading');
  const result = document.getElementById('result');
  const generateBtn = document.getElementById('generateBtn');
  
  loading.style.display = 'block';
  result.style.display = 'none';
  generateBtn.disabled = true;

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, queryType, database })
    });

    const data = await response.json();
    
    if (data.success) {
      document.getElementById('queryOutput').textContent = data.query;
      result.style.display = 'block';
    } else {
      alert('Error: ' + data.error);
    }
  } catch (error) {
    alert('Error: ' + error.message);
  } finally {
    loading.style.display = 'none';
    generateBtn.disabled = false;
  }
}

function copyQuery() {
  const queryText = document.getElementById('queryOutput').textContent;
  navigator.clipboard.writeText(queryText).then(() => {
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = originalText, 2000);
  });
}

function setPrompt(element) {
  document.getElementById('prompt').value = element.textContent;
}

document.getElementById('prompt').addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && e.ctrlKey) {
    generateQuery();
  }
});

document.getElementById('queryType').addEventListener('change', (e) => {
  const database = document.getElementById('database');
  if (e.target.value === 'nosql') {
    database.value = 'mongodb';
  } else {
    database.value = 'mysql';
  }
});
