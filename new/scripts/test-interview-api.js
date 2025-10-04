// Use built-in fetch in Node.js 18+

async function testInterviewAPI() {
  try {
    console.log('Testing interview question generation API...');
    
    const response = await fetch('http://localhost:8082/api/interview/next-question', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jobDescription: 'Frontend Developer with React experience',
        resumeHighlights: 'React, JavaScript, TypeScript experience',
        conversations: [],
        qaIndex: 1
      }),
    });

    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      return;
    }

    const data = await response.json();
    console.log('Success! Generated question:', data.question);
    console.log('Full response:', JSON.stringify(data, null, 2));
    
  } catch (error) {
    console.error('Network or parsing error:', error.message);
    console.error('Full error:', error);
  }
}

// Also test the ping endpoint
async function testPingAPI() {
  try {
    console.log('\nTesting ping API...');
    const response = await fetch('http://localhost:8082/api/ping');
    console.log('Ping response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Ping response:', data);
    } else {
      const errorText = await response.text();
      console.error('Ping error:', errorText);
    }
  } catch (error) {
    console.error('Ping network error:', error.message);
  }
}

async function main() {
  await testPingAPI();
  await testInterviewAPI();
}

main();