#!/usr/bin/env python3

"""
Transform Claude Code settings from .claude/settings.json format to VSCode format

Usage:
    python transform-settings.py input.json
    python transform-settings.py < input.json
    echo '{"env": {"KEY": "value"}}' | python transform-settings.py
"""

import json
import sys
import os
from typing import Dict, Any, Optional


def transform_to_vscode_format(claude_settings: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Transform Claude settings to VSCode environment variables format"""

    if 'env' not in claude_settings:
        print('Error: No "env" section found in the input settings', file=sys.stderr)
        return None

    environment_variables = []

    for name, value in claude_settings['env'].items():
        # Handle ANTHROPIC_CUSTOM_HEADERS specially - convert object to header format
        if name == 'ANTHROPIC_CUSTOM_HEADERS' and isinstance(value, dict):
            header_string = ','.join(f"{key}: {val}" for key, val in value.items())
            environment_variables.append({
                "name": name,
                "value": header_string
            })
        else:
            environment_variables.append({
                "name": name,
                "value": str(value)
            })

    return {
        "claude-code.environmentVariables": environment_variables
    }


def process_input(input_data: str) -> None:
    """Process the input JSON data"""
    try:
        input_json = json.loads(input_data)

        # Handle different input formats
        if 'env' in input_json:
            # Direct Claude settings format
            vscode_config = transform_to_vscode_format(input_json)
            if vscode_config:
                print(json.dumps(vscode_config, indent=4))
        elif isinstance(input_json, list):
            # CloudFormation outputs format - extract configuration examples
            print('Processing CloudFormation outputs...', file=sys.stderr)

            for output in input_json:
                if 'OutputKey' in output and 'SettingsExample' in output['OutputKey']:
                    print(f"\n=== {output['OutputKey']} ===", file=sys.stderr)
                    try:
                        # Extract JSON from the multi-line text that includes comments
                        output_value = output['OutputValue']

                        # Find the JSON portion (starts with { and ends with })
                        json_start = output_value.find('{')
                        json_end = output_value.rfind('}') + 1

                        if json_start == -1 or json_end == 0:
                            print(f"No JSON found in {output['OutputKey']}", file=sys.stderr)
                            continue

                        json_string = output_value[json_start:json_end]
                        example = json.loads(json_string)
                        vscode_config = transform_to_vscode_format(example)
                        if vscode_config:
                            print(json.dumps(vscode_config, indent=4))
                    except json.JSONDecodeError as parse_error:
                        print(f"Error parsing {output['OutputKey']}: {parse_error}", file=sys.stderr)
        else:
            print('Error: Input must contain an "env" object or be CloudFormation outputs array', file=sys.stderr)
            sys.exit(1)

    except json.JSONDecodeError as error:
        print(f'Error parsing JSON: {error}', file=sys.stderr)
        sys.exit(1)


def main():
    """Main function"""
    if len(sys.argv) > 1 and sys.argv[1] != '-':
        # Read from file
        input_file = sys.argv[1]
        if not os.path.exists(input_file):
            print(f"Error: File '{input_file}' not found", file=sys.stderr)
            sys.exit(1)

        with open(input_file, 'r', encoding='utf-8') as f:
            input_data = f.read()
    else:
        # Read from stdin
        if sys.stdin.isatty():
            print('Usage: python transform-settings.py <input-file> OR pipe JSON to stdin', file=sys.stderr)
            print('Example: python transform-settings.py bedrock_app_profiles.json', file=sys.stderr)
            print('Example: cat settings.json | python transform-settings.py', file=sys.stderr)
            sys.exit(1)

        input_data = sys.stdin.read()

    process_input(input_data)


if __name__ == '__main__':
    main()