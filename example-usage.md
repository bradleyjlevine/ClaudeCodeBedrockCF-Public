# Transform Settings Usage Examples

These scripts transform Claude Code settings from `.claude/settings.json` format to VSCode's `claude-code.environmentVariables` format.

For complete VSCode configuration documentation, see: [Claude Code in Visual Studio Code](https://docs.claude.com/en/docs/claude-code/vs-code)

## Available Scripts

Two equivalent scripts are provided:
- `transform-settings.js` (Node.js)
- `transform-settings.py` (Python)

## Environment Variables Reference

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `CLAUDE_CODE_USE_BEDROCK` | Enable Amazon Bedrock integration | Required for Bedrock | `"1"` or `"true"` |
| `CLAUDE_CODE_USE_VERTEX` | Enable Google Vertex AI integration | Required for Vertex AI | `"1"` or `"true"` |
| `ANTHROPIC_API_KEY` | API key for third-party access | Required for API access | `"your-api-key"` |
| `AWS_REGION` | AWS region for Bedrock | Optional | `"us-east-2"` |
| `AWS_PROFILE` | AWS profile for Bedrock authentication | Optional | `"your-profile"` |
| `CLOUD_ML_REGION` | Region for Vertex AI | Optional | `"global"` or `"us-east5"` |
| `ANTHROPIC_VERTEX_PROJECT_ID` | GCP project ID for Vertex AI | Optional | `"your-project-id"` |
| `ANTHROPIC_MODEL` | Override primary model | Optional | `"arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/PROFILE_ID"` |
| `ANTHROPIC_SMALL_FAST_MODEL` | Override small/fast model | Optional | `"arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/PROFILE_ID"` |
| `ANTHROPIC_DEFAULT_HAIKU_MODEL` | Default Haiku model | Optional | `"arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/PROFILE_ID"` |
| `ANTHROPIC_DEFAULT_SONNET_MODEL` | Default Sonnet model | Optional | `"arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/PROFILE_ID"` |
| `ANTHROPIC_DEFAULT_OPUS_MODEL` | Default Opus model | Optional | `"arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/PROFILE_ID"` |
| `ANTHROPIC_CUSTOM_HEADERS` | Custom headers for beta features | Optional | `"anthropic-beta: context-1m-2025-08-07"` |
| `CLAUDE_CODE_MAX_OUTPUT_TOKENS` | Maximum output tokens | Optional | `"4096"` |
| `MAX_THINKING_TOKENS` | Maximum thinking tokens | Optional | `"1024"` |

## Usage Examples

### 1. Transform a single Claude settings file

```bash
# Using Node.js
node transform-settings.js my-claude-settings.json

# Using Python
python transform-settings.py my-claude-settings.json
```

### 2. Transform CloudFormation outputs (multiple configurations)

```bash
# Using Node.js
node transform-settings.js bedrock_app_profiles.json

# Using Python
python transform-settings.py bedrock_app_profiles.json
```

### 3. Use with pipes

```bash
# From CloudFormation describe-stacks command
aws cloudformation describe-stacks \
  --profile "YOUR_PROFILE_NAME" \
  --stack-name claude-code-models \
  --query "Stacks[0].Outputs" \
  --output json | node transform-settings.js

# From a file
cat bedrock_app_profiles.json | python transform-settings.py
```

## Input Format Examples

### Claude Settings Format (`.claude/settings.json`)

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "model": "arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/PROFILE_ID",
  "env": {
    "CLAUDE_CODE_USE_BEDROCK": "1",
    "AWS_REGION": "REGION",
    "ANTHROPIC_MODEL": "arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/PROFILE_ID",
    "ANTHROPIC_CUSTOM_HEADERS": {
      "anthropic-beta": "context-1m-2025-08-07"
    }
  }
}
```

### CloudFormation Outputs Format

```json
[
  {
    "OutputKey": "Claude4SonnetConfigExample",
    "OutputValue": "{\"$schema\":\"https://json.schemastore.org/claude-code-settings.json\",\"model\":\"arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/PROFILE_ID\",\"env\":{\"CLAUDE_CODE_USE_BEDROCK\":\"1\",\"AWS_REGION\":\"REGION\"}}"
  }
]
```

## Output Format

The scripts output VSCode settings format:

```json
{
    "claude-code.environmentVariables": [
        {
            "name": "CLAUDE_CODE_USE_BEDROCK",
            "value": "1"
        },
        {
            "name": "AWS_REGION",
            "value": "REGION"
        },
        {
            "name": "ANTHROPIC_MODEL",
            "value": "arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/PROFILE_ID"
        },
        {
            "name": "ANTHROPIC_CUSTOM_HEADERS",
            "value": "anthropic-beta: context-1m-2025-08-07"
        }
    ]
}
```

## Complete Workflow

```bash
# 1. Deploy CloudFormation stack
aws cloudformation deploy \
  --profile "YOUR_PROFILE_NAME" \
  --template-file claude-models.yaml \
  --stack-name claude-code-models

# 2. Get outputs and transform to VSCode format
aws cloudformation describe-stacks \
  --profile "YOUR_PROFILE_NAME" \
  --stack-name claude-code-models \
  --query "Stacks[0].Outputs" \
  --output json | node transform-settings.js > vscode-settings.json

# 3. Copy the relevant configuration to your VSCode settings.json
```