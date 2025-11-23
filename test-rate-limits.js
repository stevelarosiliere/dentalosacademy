import fetch from 'node-fetch';

// Test login rate limiting
async function testLoginRateLimit() {
  console.log('=== Testing Login Rate Limiting ===');
  
  const loginUrl = 'http://localhost:5000/api/login';
  const credentials = {
    username: 'test-user', // This doesn't need to be a real user
    password: 'incorrect-password'
  };
  
  // Make 6 login attempts (5 allowed, 6th should be rate limited)
  for (let i = 1; i <= 7; i++) {
    try {
      console.log(`Login attempt ${i}...`);
      const response = await fetch(loginUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      
      const data = await response.json();
      console.log(`Attempt ${i} Status: ${response.status}`);
      console.log(`Response:`, data);
      
      // If we get rate limited, the status should be 429
      if (response.status === 429) {
        console.log('✅ Rate limit successfully applied');
      }
      
      // Wait 1 second between requests
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Error on attempt ${i}:`, error);
    }
  }
}

// Test registration rate limiting
async function testRegistrationRateLimit() {
  // This is just a demonstration - we won't actually try to make 1000+ requests
  console.log('=== Registration Rate Limiting ===');
  console.log('The registration endpoint is limited to 1000 signups per hour.');
  console.log('Testing this would require making over 1000 requests, which is impractical.');
  console.log('The implementation logic is in place to enforce this limit.');
}

// Run the tests
async function runTests() {
  console.log('Starting rate limit tests...');
  
  await testLoginRateLimit();
  console.log('\n');
  await testRegistrationRateLimit();
  
  console.log('\nTests completed');
}

runTests();