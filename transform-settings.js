#!/usr/bin/env node

/**
 * Transform Claude Code settings from .claude/settings.json format to VSCode format
 *
 * Usage:
 *   node transform-settings.js input.json
 *   node transform-settings.js < input.json
 *   echo '{"env": {"KEY": "value"}}' | node transform-settings.js
 */

const fs = require('fs');
const path = require('path');

function transformToVSCodeFormat(claudeSettings) {
    if (!claudeSettings.env) {
        console.error('No "env" section found in the input settings');
        return null;
    }

    const environmentVariables = Object.entries(claudeSettings.env).map(([name, value]) => {
        // Handle ANTHROPIC_CUSTOM_HEADERS specially - convert object to header format
        if (name === 'ANTHROPIC_CUSTOM_HEADERS' && typeof value === 'object') {
            const headerString = Object.entries(value)
                .map(([key, val]) => `${key}: ${val}`)
                .join(',');
            return {
                name: name,
                value: headerString
            };
        }

        return {
            name: name,
            value: String(value)
        };
    });

    return {
        "claude-code.environmentVariables": environmentVariables
    };
}

function main() {
    let inputData = '';

    // Check if input file is provided as argument
    if (process.argv[2] && process.argv[2] !== '-') {
        const inputFile = process.argv[2];
        if (!fs.existsSync(inputFile)) {
            console.error(`Error: File '${inputFile}' not found`);
            process.exit(1);
        }
        inputData = fs.readFileSync(inputFile, 'utf8');
    } else {
        // Read from stdin
        process.stdin.setEncoding('utf8');

        if (process.stdin.isTTY) {
            console.error('Usage: node transform-settings.js <input-file> OR pipe JSON to stdin');
            console.error('Example: node transform-settings.js bedrock_app_profiles.json');
            console.error('Example: cat settings.json | node transform-settings.js');
            process.exit(1);
        }

        process.stdin.on('readable', () => {
            const chunk = process.stdin.read();
            if (chunk !== null) {
                inputData += chunk;
            }
        });

        process.stdin.on('end', () => {
            processInput(inputData);
        });

        return;
    }

    processInput(inputData);
}

function processInput(inputData) {
    try {
        const input = JSON.parse(inputData);

        // Handle different input formats
        let claudeSettings;

        if (input.env) {
            // Direct Claude settings format
            claudeSettings = input;
        } else if (Array.isArray(input)) {
            // CloudFormation outputs format - extract configuration examples
            console.error('Processing CloudFormation outputs...');

            for (const output of input) {
                if (output.OutputKey && output.OutputKey.includes('SettingsExample')) {
                    console.error(`\n=== ${output.OutputKey} ===`);
                    try {
                        // Extract JSON from the multi-line text that includes comments
                        const outputValue = output.OutputValue;

                        // Find the JSON portion (starts with { and ends with })
                        const jsonStart = outputValue.indexOf('{');
                        const jsonEnd = outputValue.lastIndexOf('}') + 1;

                        if (jsonStart === -1 || jsonEnd === 0) {
                            console.error(`No JSON found in ${output.OutputKey}`);
                            return;
                        }

                        const jsonString = outputValue.substring(jsonStart, jsonEnd);
                        const example = JSON.parse(jsonString);
                        const vscodeConfig = transformToVSCodeFormat(example);
                        if (vscodeConfig) {
                            console.log(JSON.stringify(vscodeConfig, null, 4));
                        }
                    } catch (parseError) {
                        console.error(`Error parsing ${output.OutputKey}:`, parseError.message);
                    }
                }
            }
            return;
        } else {
            console.error('Error: Input must contain an "env" object or be CloudFormation outputs array');
            process.exit(1);
        }

        const vscodeConfig = transformToVSCodeFormat(claudeSettings);

        if (vscodeConfig) {
            console.log(JSON.stringify(vscodeConfig, null, 4));
        } else {
            process.exit(1);
        }

    } catch (error) {
        console.error('Error parsing JSON:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

module.exports = { transformToVSCodeFormat };