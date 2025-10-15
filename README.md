# Claude Code Bedrock CloudFormation

A CloudFormation template to automatically deploy Application Inference Profiles for Claude models on AWS Bedrock for use with Claude Code.

## Overview

This project automates the creation of AWS Bedrock Application Inference Profiles for various Claude models (Claude 4.5, Claude 4, Claude 3.7, Claude 3.5) to be used with Claude Code. It provides:

- CloudFormation template for creating the profiles
- Configuration examples for Claude Code settings
- Utility scripts for deployment and management

## Prerequisites

- AWS Account with access to Amazon Bedrock service
- AWS CLI configured with appropriate credentials
- Access to the Claude models in Amazon Bedrock
- Claude Code installed locally

## Installation

1. Clone this repository or download the files
2. Configure your AWS CLI profile
3. Deploy the CloudFormation stack:

```bash
aws cloudformation deploy \
  --profile "YOUR_PROFILE_NAME" \
  --template-file claude-models.yaml \
  --stack-name claude-code-models
```

4. Export the stack outputs to get the Application Inference Profile ARNs:

```bash
aws cloudformation describe-stacks \
  --profile "YOUR_PROFILE_NAME" \
  --stack-name claude-code-models \
  --query "Stacks[0].Outputs" \
  --output json > bedrock_app_profiles.json
```

## Available Models

The template creates Application Inference Profiles for:

- Claude 4.5 Sonnet
- Claude 4 Sonnet (with 1M context window option)
- Claude 3.7 Sonnet
- Claude 4.5 Haiku
- Claude 3.5 Haiku
- Claude 3.5 Sonnet v2
- Claude 4 Opus
- Claude 4.1 Opus
- Claude 3 Haiku
- Claude 3 Sonnet
- Claude 3 Opus

### Model Configuration Examples and Cost Comparison

Below is a list of available configuration examples with their relative cost impact (from lowest to highest):

| Model | Configuration File | Features | Relative Cost |
|-------|-------------------|----------|--------------|
| Claude 3 Haiku | Claude3HaikuSettingsExample | Fastest, smallest context window | $ |
| Claude 3.5 Haiku | Claude35HaikuSettingsExample | Improved speed/quality balance | $ |
| Claude 4.5 Haiku | Claude45HaikuSettingsExample | Latest Haiku model, context-management-2025-06-27, interleaved-thinking-2025-05-14 | $$ |
| Claude 3 Sonnet | Claude3SonnetSettingsExample | Balanced performance | $$ |
| Claude 3.5 Sonnet v2 | Claude35SonnetV2SettingsExample | Improved reasoning, computer-use-2024-10-22 | $$ |
| Claude 3.7 Sonnet | Claude37SonnetSettingsExample | Enhanced capabilities, computer-use-2025-01-24, output-128k-2025-02-19, token-efficient-tools-2025-02-19 | $$ |
| Claude 4 Sonnet | Claude4SonnetSettingsExample | 1M context window (context-1m-2025-08-07), interleaved-thinking-2025-05-14 | $$$ |
| Claude 4.5 Sonnet | Claude45SonnetSettingsExample | Latest Sonnet model, context-management-2025-06-27, interleaved-thinking-2025-05-14 | $$$ |
| Claude 3 Opus | Claude3OpusSettingsExample | High capability | $$$$ |
| Claude 4 Opus | Claude4OpusSettingsExample | Premium performance, interleaved-thinking-2025-05-14 | $$$$$ |
| Claude 4.1 Opus | Claude4Opus41SettingsExample | Latest premium model, interleaved-thinking-2025-05-14 | $$$$$ |

*Note: Actual costs depend on your usage patterns and current AWS Bedrock pricing. Refer to AWS Bedrock documentation for the most up-to-date pricing information.*

## Usage

After deployment, use the generated ARNs in your Claude Code configuration:

1. Create a `.claude/settings.json` file in your project
2. Use one of the configuration examples from `bedrock_app_profiles.json`
3. Replace the ARN placeholders with the actual ARNs from the stack output

Example `.claude/settings.json`:

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "model": "arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/Claude4Sonnet",
  "env": {
    "CLAUDE_CODE_USE_BEDROCK": "1",
    "AWS_REGION": "REGION",
    "ANTHROPIC_MODEL": "arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/Claude4Sonnet",
    "ANTHROPIC_SMALL_FAST_MODEL": "arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/Claude45Haiku",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/Claude45Haiku",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/Claude4Sonnet",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "arn:aws:bedrock:REGION:ACCOUNT_ID:application-inference-profile/Claude41Opus",
    "CLAUDE_CODE_MAX_OUTPUT_TOKENS": "4096",
    "MAX_THINKING_TOKENS": "1024",
    "ANTHROPIC_CUSTOM_HEADERS": {
      "anthropic-beta": "context-1m-2025-08-07"
    }
  }
}
```

## Customization

You can modify the CloudFormation template parameters:
- `Org`: Organization name (default: 5ingularity)
- `Project`: Project name (default: ClaudeCode)

## Environment Variables

The settings examples include several environment variables for configuring Claude Code. Here's a brief overview of the key variables:

| Variable | Description |
|----------|-------------|
| `CLAUDE_CODE_USE_BEDROCK` | Enables AWS Bedrock integration |
| `ANTHROPIC_MODEL` | Primary model ARN |
| `ANTHROPIC_SMALL_FAST_MODEL` | Faster model for certain operations |
| `ANTHROPIC_DEFAULT_HAIKU_MODEL` | Default Haiku-class model ARN |
| `ANTHROPIC_DEFAULT_SONNET_MODEL` | Default Sonnet-class model ARN |
| `ANTHROPIC_DEFAULT_OPUS_MODEL` | Default Opus-class model ARN |
| `CLAUDE_CODE_MAX_OUTPUT_TOKENS` | Maximum output tokens for most requests (4096) |
| `MAX_THINKING_TOKENS` | Sets thinking budget for the model (1024) |

For detailed information about these and other environment variables, please refer to the [Claude Code documentation](https://docs.claude.com/en/docs/claude-code/settings#environment-variables).

## Beta Features

Claude models on AWS Bedrock support various beta features that can be enabled through custom headers. These headers are specified using the `ANTHROPIC_CUSTOM_HEADERS` environment variable in your Claude Code settings.

| Beta Header | Compatible Models | Description |
|-------------|------------------|-------------|
| `context-1m-2025-08-07` | Claude 4 Sonnet | Enables 1M token context window |
| `context-management-2025-06-27` | Claude 4.5 Sonnet, Claude 4.5 Haiku | Provides improved context management capabilities |
| `interleaved-thinking-2025-05-14` | Claude 4 models, Claude 4.5 Haiku | Enables interleaved thinking capability |
| `dev-full-thinking-2025-05-14` | Claude 4 models, Claude 4.5 Haiku | Developer mode with full thinking (requires account team contact) |
| `computer-use-2025-01-24` | Claude 3.7 Sonnet | Enables computer use capability |
| `computer-use-2024-10-22` | Claude 3.5 Sonnet v2 | Enables computer use capability |
| `token-efficient-tools-2025-02-19` | Claude 3.7 Sonnet | Enables token-efficient tools capability |
| `output-128k-2025-02-19` | Claude 3.7 Sonnet | Allows for extended output up to 128K tokens |

Example usage in `.claude/settings.json`:

```json
{
  "env": {
    "ANTHROPIC_CUSTOM_HEADERS": {
      "anthropic-beta": "feature1,feature2,feature3"
    }
  }
}
```

## Notes

- Ensure you have the necessary permissions to create Application Inference Profiles in Bedrock
- The template automatically creates all profiles with appropriate tagging