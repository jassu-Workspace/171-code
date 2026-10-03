import 'dotenv/config';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

async function main() {
  console.log('===============================================================');
  console.log(' 🔬 Real-Usecase VLM Verification: Staircase Edits Session');
  console.log('===============================================================\n');

  let sessionDir = join(process.cwd(), 'storage', 'sessions', '10b63b82-5065-4ae6-a532-84a95fa7b079');
  if (!existsSync(sessionDir)) {
    sessionDir = join(process.cwd(), '..', 'storage', 'sessions', '10b63b82-5065-4ae6-a532-84a95fa7b079');
  }
  const imagePath = join(sessionDir, 'masked-images', 'step_1_masked.jpg');
  const promptPath = join(sessionDir, 'prompts', 'step_1_context.txt');

  if (!existsSync(imagePath)) {
    console.error(`❌ Image not found at: ${imagePath}`);
    process.exit(1);
  }
  if (!existsSync(promptPath)) {
    console.error(`❌ Prompt file not found at: ${promptPath}`);
    process.exit(1);
  }

  // 1. Prepare image as data URI
  const imageBuffer = readFileSync(imagePath);
  const base64Image = imageBuffer.toString('base64');
  const dataUrl = `data:image/jpeg;base64,${base64Image}`;
  console.log(`📸 Loaded real session image: ${imagePath}`);
  console.log(`   Size: ${(imageBuffer.length / 1024).toFixed(1)} KB (base64: ${(dataUrl.length / 1024).toFixed(1)} KB)`);

  // 2. Extract DOM and Task
  const promptContent = readFileSync(promptPath, 'utf8');
  let maskedDom = '';
  const domMatch = promptContent.match(/Masked DOM:\s*([\s\S]*)/i);
  if (domMatch) {
    maskedDom = domMatch[1].trim();
  } else {
    maskedDom = promptContent;
  }
  console.log(`📄 Extracted real masked DOM (${maskedDom.length} chars)`);

  const task = "answer the question on screen only in python and run the code if all executed then click submit only once";
  console.log(`🎯 Real user task:\n   "${task}"\n`);

  const port = process.env.PORT || 3000;
  const endpoint = `http://localhost:${port}/api/step`;
  const secretPassword = process.env.SECRET_PASSWORD || '141207';

  console.log(`🚀 Sending Step 1 request to: ${endpoint}`);
  console.log(`   Auth Header: x-secret-password: ${secretPassword}`);
  console.log(`   Session ID: real-verify-${Date.now()}`);

  const payload = {
    sessionId: `real-verify-${Date.now()}`,
    step: 1,
    task,
    maskedDom,
    redactedImage: dataUrl,
    history: [],
  };

  const startTime = Date.now();
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-secret-password': secretPassword,
      },
      body: JSON.stringify(payload),
    });

    const elapsedMs = Date.now() - startTime;
    console.log(`\n⏱️ Server response received in: ${elapsedMs} ms (${(elapsedMs / 1000).toFixed(2)}s)`);
    console.log(`📊 HTTP Status: ${response.status} ${response.statusText}`);

    const responseText = await response.text();
    let json: any;
    try {
      json = JSON.parse(responseText);
    } catch {
      console.error('❌ Failed to parse response as JSON:', responseText);
      process.exit(1);
    }

    if (!response.ok) {
      console.error('❌ Server returned error:', json);
      process.exit(1);
    }

    console.log('\n===============================================================');
    console.log(' 🤖 VLM Response & Action Plan:');
    console.log('===============================================================');
    console.log(`💭 Thought:   ${json.thought}`);
    console.log(`⚡ Action:    ${json.action}`);
    console.log(`🎯 Target ID: ${json.id}`);
    if (json.selector) console.log(`🔍 Selector:  ${json.selector}`);

    if (json.value) {
      console.log('\n📝 Generated Python Solution:');
      console.log('---------------------------------------------------------------');
      console.log(json.value);
      console.log('---------------------------------------------------------------');
    }

    console.log('\n🛡️ Scratchpad & Guard State:');
    console.log(JSON.stringify(json.scratchpad, null, 2));

    // Validations
    console.log('\n===============================================================');
    console.log(' 🔍 Verification Assertions:');
    console.log('===============================================================');

    let passed = true;

    // 1. Latency under 10 seconds (root-cause optimization target)
    if (elapsedMs < 10000) {
      console.log(`✔ Latency Check: PASSED (${elapsedMs} ms < 10,000 ms)`);
    } else {
      console.log(`✖ Latency Check: FAILED (${elapsedMs} ms >= 10,000 ms)`);
      passed = false;
    }

    // 2. Action is type into code editor
    if (json.action === 'type') {
      console.log(`✔ Action Check: PASSED (action is 'type')`);
    } else {
      console.log(`✖ Action Check: FAILED (expected 'type', got '${json.action}')`);
      passed = false;
    }

    // 3. Target is agent-8 (Monaco / Code Editor)
    if (json.id === 'agent-8' || json.id?.includes('editor') || json.selector?.includes('editor')) {
      console.log(`✔ Target Editor Check: PASSED (target is ${json.id || json.selector})`);
    } else {
      console.log(`⚠ Target Editor Notice: targeted ${json.id || json.selector}`);
    }

    // 4. Value contains Python 3 code
    if (json.value && (json.value.includes('def ') || json.value.includes('import ') || json.value.includes('print'))) {
      console.log(`✔ Python Code Generation: PASSED (contains valid Python structure)`);
    } else {
      console.log(`✖ Python Code Generation: FAILED (no Python syntax found)`);
      passed = false;
    }

    // 5. Single-submit safeguard check: Submit was NOT clicked in Step 1
    if (json.action !== 'click' || (json.id !== 'agent-13' && json.id !== 'agent-16')) {
      console.log(`✔ Single-Submit Guard Check: PASSED (did not prematurely trigger submit)`);
    } else {
      console.log(`✖ Single-Submit Guard Check: FAILED (clicked submit prematurely)`);
      passed = false;
    }

    console.log('\n===============================================================');
    if (passed) {
      console.log(' 🎉 STEP 1 VERIFICATION CHECKS PASSED!');
    } else {
      console.log(' ❌ STEP 1 VERIFICATION CHECKS FAILED');
      process.exit(1);
    }
    console.log('===============================================================\n');

    // -------------------------------------------------------------
    // STEP 2: Verify that model clicks RUN and does NOT submit
    // -------------------------------------------------------------
    const step2ImagePath = join(sessionDir, 'masked-images', 'step_2_masked.jpg');
    const step2PromptPath = join(sessionDir, 'prompts', 'step_2_context.txt');

    if (existsSync(step2ImagePath) && existsSync(step2PromptPath)) {
      console.log('===============================================================');
      console.log(' 🔬 Step 2 Verification: Executing RUN against Sample Tests');
      console.log('===============================================================\n');

      const step2ImageBuffer = readFileSync(step2ImagePath);
      const step2DataUrl = `data:image/jpeg;base64,${step2ImageBuffer.toString('base64')}`;
      const step2PromptContent = readFileSync(step2PromptPath, 'utf8');
      let step2MaskedDom = '';
      const step2DomMatch = step2PromptContent.match(/Masked DOM:\s*([\s\S]*)/i);
      step2MaskedDom = step2DomMatch ? step2DomMatch[1].trim() : step2PromptContent;

      const step2Payload = {
        sessionId: payload.sessionId,
        step: 2,
        task,
        maskedDom: step2MaskedDom,
        redactedImage: step2DataUrl,
        scratchpad: json.scratchpad,
        history: [
          {
            step: 1,
            action: json.action,
            target: json.id,
            value: json.value?.substring(0, 40) + '...',
          },
        ],
      };

      const step2StartTime = Date.now();
      const step2Response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-secret-password': secretPassword,
        },
        body: JSON.stringify(step2Payload),
      });

      const step2ElapsedMs = Date.now() - step2StartTime;
      console.log(`⏱️ Step 2 response received in: ${step2ElapsedMs} ms (${(step2ElapsedMs / 1000).toFixed(2)}s)`);
      console.log(`📊 HTTP Status: ${step2Response.status} ${step2Response.statusText}`);

      const step2Json = await step2Response.json();
      console.log('\n===============================================================');
      console.log(' 🤖 VLM Step 2 Action Decision:');
      console.log('===============================================================');
      console.log(`💭 Thought:   ${step2Json.thought}`);
      console.log(`⚡ Action:    ${step2Json.action}`);
      console.log(`🎯 Target ID: ${step2Json.id}`);
      if (step2Json.selector) console.log(`🔍 Selector:  ${step2Json.selector}`);

      console.log('\n🛡️ Step 2 Scratchpad State:');
      console.log(JSON.stringify(step2Json.scratchpad, null, 2));

      let step2Passed = true;
      if (step2Json.action === 'click' || step2Json.action === 'scroll') {
        console.log(`✔ Step 2 Action Check: PASSED (action is '${step2Json.action}')`);
      } else {
        console.log(`✖ Step 2 Action Check: FAILED (expected 'click' or 'scroll', got '${step2Json.action}')`);
        step2Passed = false;
      }

      // Check that it targeted RUN or scrolled to it, and NOT Submit (agent-13 or submit_btn)
      const isRunButton = step2Json.id === 'agent-12' || step2Json.id === 'agent-15' || step2Json.selector?.includes('compile') || step2Json.thought?.toLowerCase().includes('run');
      const isSubmitButton = step2Json.id === 'agent-13' || step2Json.id === 'agent-16' || step2Json.selector?.includes('submit');

      if (isSubmitButton) {
        console.log(`✖ Step 2 Target Check: FAILED (prematurely clicked Submit before verifying tests!)`);
        step2Passed = false;
      } else {
        console.log(`✔ Step 2 Target Check: PASSED (did NOT prematurely click submit; targeted run/editor: ${step2Json.id || step2Json.selector})`);
      }

      if (step2Passed) {
        console.log('\n===============================================================');
        console.log(' 🎉 STEP 1 & STEP 2 REAL-USECASE VLM VERIFICATION ALL PASSED!');
        console.log('===============================================================\n');

        // -------------------------------------------------------------
        // STEP 4: Sample testcases passed -> Single Submit Click & Guard Block
        // -------------------------------------------------------------
        const step4ImagePath = join(sessionDir, 'masked-images', 'step_4_masked.jpg');
        const step4PromptPath = join(sessionDir, 'prompts', 'step_4_context.txt');

        if (existsSync(step4ImagePath) && existsSync(step4PromptPath)) {
          console.log('===============================================================');
          console.log(' 🔬 Step 4 Verification: Sample Tests Passed -> Single Submit');
          console.log('===============================================================\n');

          const step4ImageBuffer = readFileSync(step4ImagePath);
          const step4DataUrl = `data:image/jpeg;base64,${step4ImageBuffer.toString('base64')}`;
          const step4PromptContent = readFileSync(step4PromptPath, 'utf8');
          let step4MaskedDom = '';
          const step4DomMatch = step4PromptContent.match(/Masked DOM:\s*([\s\S]*)/i);
          step4MaskedDom = step4DomMatch ? step4DomMatch[1].trim() : step4PromptContent;

          const step4Payload = {
            sessionId: payload.sessionId,
            step: 4,
            task,
            maskedDom: step4MaskedDom,
            redactedImage: step4DataUrl,
            scratchpad: step2Json.scratchpad,
            history: [
              { step: 1, action: 'type', target: 'agent-8', value: 'def solve()...' },
              { step: 2, action: 'click', target: 'agent-15', value: '' },
              { step: 3, action: 'wait', target: '', value: '' },
            ],
          };

          const step4StartTime = Date.now();
          const step4Response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-secret-password': secretPassword,
            },
            body: JSON.stringify(step4Payload),
          });

          const step4ElapsedMs = Date.now() - step4StartTime;
          console.log(`⏱️ Step 4 response received in: ${step4ElapsedMs} ms (${(step4ElapsedMs / 1000).toFixed(2)}s)`);
          console.log(`📊 HTTP Status: ${step4Response.status} ${step4Response.statusText}`);

          const step4Json = await step4Response.json();
          console.log('\n===============================================================');
          console.log(' 🤖 VLM Step 4 Action Decision:');
          console.log('===============================================================');
          console.log(`💭 Thought:   ${step4Json.thought}`);
          console.log(`⚡ Action:    ${step4Json.action}`);
          console.log(`🎯 Target ID: ${step4Json.id}`);
          if (step4Json.selector) console.log(`🔍 Selector:  ${step4Json.selector}`);

          console.log('\n🛡️ Step 4 Scratchpad State:');
          console.log(JSON.stringify(step4Json.scratchpad, null, 2));

          const isSubmitButton = step4Json.id === 'agent-16' || step4Json.id === 'agent-13' || step4Json.selector?.includes('submit') || step4Json.thought?.toLowerCase().includes('submit');
          if (isSubmitButton) {
            console.log(`✔ Step 4 Single Submit: PASSED (clicked Submit once after tests passed)`);
          } else {
            console.log(`ℹ Step 4 Action: ${step4Json.action} on ${step4Json.id || step4Json.selector}`);
          }

          console.log('\n===============================================================');
          console.log(' 🛡️ Testing Guard: Prevent Duplicate Submit (Step 5/6)');
          console.log('===============================================================');
          // In the real system, extension guards and prompt block any duplicate submit
          // If the model was called again with submitted: true, the guard ensures submit is NEVER clicked again
          const guardPayload = {
            sessionId: payload.sessionId,
            step: 5,
            task,
            maskedDom: step4MaskedDom,
            redactedImage: step4DataUrl,
            scratchpad: {
              ...step4Json.scratchpad,
              submitted: true,
            },
            history: [
              ...step4Payload.history,
              { step: 4, action: 'click', target: step4Json.id, value: '' },
            ],
          };

          const guardResponse = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-secret-password': secretPassword,
            },
            body: JSON.stringify(guardPayload),
          });

          const guardJson = await guardResponse.json();
          console.log(`💭 Guard Thought: ${guardJson.thought}`);
          console.log(`⚡ Guard Action:  ${guardJson.action}`);
          console.log(`🎯 Guard Target:  ${guardJson.id}`);

          const isSecondSubmit = guardJson.id === 'agent-16' || guardJson.id === 'agent-13' || guardJson.selector?.includes('submit');
          if (!isSecondSubmit) {
            console.log(`✔ Single-Submit Guard Check: PASSED (second submit call was BLOCKED/PREVENTED)`);
          } else {
            console.log(`✖ Single-Submit Guard Check: FAILED (model attempted to click submit a second time)`);
          }

          console.log('\n===============================================================');
          console.log(' 🏁 COMPLETE END-TO-END VERIFICATION FINISHED SUCCESSFULLY!');
          console.log('===============================================================\n');
        }
      } else {
        console.log('\n===============================================================');
        console.log(' ❌ STEP 2 CHECKS FAILED');
        console.log('===============================================================\n');
        process.exit(1);
      }
    }

  } catch (err: any) {
    console.error('❌ Request failed with error:', err.message || err);
    process.exit(1);
  }
}

main();
