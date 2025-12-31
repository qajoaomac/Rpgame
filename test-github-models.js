// Quick test script to check which GitHub Models support image generation
// Run with: node test-github-models.js

import OpenAI from 'openai';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const token = process.env.GITHUB_TOKEN;
const endpoint = 'https://models.github.ai/inference';

if (!token) {
  console.error('GITHUB_TOKEN not found in .env.local');
  process.exit(1);
}

const client = new OpenAI({ baseURL: endpoint, apiKey: token });

// Models to test for image generation
const modelsToTest = [
  'openai/dall-e-3',
  'openai/dall-e-2',
  'openai/gpt-5-mini', // This won't work, but let's test
  'openai/gpt-4o-mini', // This won't work either
];

async function testModel(modelName) {
  console.log(`\nTesting ${modelName}...`);
  
  try {
    const response = await client.images.generate({
      model: modelName,
      prompt: 'A test image of a cat',
      n: 1,
      size: '1024x1024',
    });
    
    console.log(`✅ ${modelName} SUPPORTS image generation!`);
    console.log('Response:', response.data[0]?.url || 'No URL returned');
    return true;
  } catch (error) {
    console.log(`❌ ${modelName} does NOT support image generation`);
    console.log('Error:', error.message);
    return false;
  }
}

async function main() {
  console.log('Testing GitHub Models for image generation support...\n');
  
  for (const model of modelsToTest) {
    await testModel(model);
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('\n✅ Testing complete!');
}

main().catch(console.error);

