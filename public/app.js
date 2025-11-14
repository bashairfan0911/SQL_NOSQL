let currentTab = 'sql';

function switchTab(tab) {
  currentTab = tab;
  
  // Update tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  
  // Update panels
  document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
  document.getElementById(`${tab}-panel`).classList.add('active');
}

async function generateQuery() {
  const prompt = document.getElementById('prompt').value.trim();
  const queryType = currentTab;
  const database = queryType === 'sql' 
    ? document.getElementById('sqlDatabase').value 
    : document.getElementById('nosqlDatabase').value;
  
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
      console.log('Received data:', data);
      document.getElementById('queryOutput').textContent = data.query || 'No query generated';
      document.getElementById('explanationOutput').textContent = data.explanation || 'No explanation available';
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
    const originalText = btn.innerHTML;
    btn.innerHTML = '✅ Copied!';
    setTimeout(() => btn.innerHTML = originalText, 2000);
  });
}

function downloadQuery() {
  const queryText = document.getElementById('queryOutput').textContent;
  const explanation = document.getElementById('explanationOutput').textContent;
  const queryType = currentTab;
  const database = queryType === 'sql' 
    ? document.getElementById('sqlDatabase').value 
    : document.getElementById('nosqlDatabase').value;
  
  const fileExtension = queryType === 'sql' ? 'sql' : 'txt';
  const content = `-- Database: ${database}\n-- Generated: ${new Date().toLocaleString()}\n\n${queryText}\n\n/*\nEXPLANATION:\n${explanation}\n*/`;
  
  const blob = new Blob([content], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `query_${Date.now()}.${fileExtension}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
  
  const btn = event.target;
  const originalText = btn.innerHTML;
  btn.innerHTML = '✅ Downloaded!';
  setTimeout(() => btn.innerHTML = originalText, 2000);
}

document.getElementById('prompt').addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && e.ctrlKey) {
    generateQuery();
  }
});


