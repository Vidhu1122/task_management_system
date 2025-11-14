#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'taskmanager_backend.settings')
django.setup()

from tasks.models import Task

print(f'Total tasks: {Task.objects.count()}')
for task in Task.objects.all():
    print(f'- {task.id}: {task.title} ({task.status})')
