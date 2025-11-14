import django
import os
import sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'taskmanager_backend.settings')
sys.path.insert(0, '.')

django.setup()

try:
    from tasks.models import Task
    print("SUCCESS: Task model imported successfully")
    print(f"Task model: {Task}")
except ImportError as e:
    print(f"ERROR: {e}")
    import traceback
    traceback.print_exc()
