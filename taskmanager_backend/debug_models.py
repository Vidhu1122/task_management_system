#!/usr/bin/env python
import sys
import os

# Check if Task class exists in the models module
with open('tasks/models.py', 'r') as f:
    content = f.read()
    print("File length:", len(content))
    print("\n=== Full file content ===")
    print(content)
    print("\n=== Checking for 'class Task' ===")
    if 'class Task' in content:
        print("✓ 'class Task' found in file")
    else:
        print("✗ 'class Task' NOT found in file")
