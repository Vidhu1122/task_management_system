from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
from rest_framework.authtoken.models import Token
import json

@csrf_exempt
def login_view(request):
    print("[LOGIN] Request method:", request.method)
    print("[LOGIN] Request headers:", dict(request.headers))
    
    if request.method != 'POST':
        print("[LOGIN] Not POST method")
        return JsonResponse({'detail': 'Method not allowed'}, status=405)
    
    try:
        body_unicode = request.body.decode('utf-8')
        print(f"[LOGIN] Raw body: {body_unicode}")
        
        if not body_unicode.strip():
            print("[LOGIN] Empty body")
            return JsonResponse({'detail': 'Empty request body'}, status=400)
        
        data = json.loads(body_unicode)
        print(f"[LOGIN] Parsed JSON: {data}")
    except json.JSONDecodeError as e:
        print(f"[LOGIN] JSON decode error: {e}")
        return JsonResponse({'detail': 'Invalid JSON'}, status=400)
    except Exception as e:
        print(f"[LOGIN] Parse error: {e}")
        return JsonResponse({'detail': f'Error: {str(e)}'}, status=400)
    
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    
    print(f"[LOGIN] Username: '{username}', Has password: {bool(password)}")
    
    if not username or not password:
        print("[LOGIN] Missing credentials")
        return JsonResponse({'detail': 'Username and password required'}, status=400)
    
    # Authenticate
    user = authenticate(request, username=username, password=password)
    if user is None:
        print(f"[LOGIN] Auth failed for user: {username}")
        return JsonResponse({'detail': 'Invalid credentials'}, status=401)
    
    print(f"[LOGIN] Auth success for user: {username}")
    login(request, user)
    
    # Get token
    token, _ = Token.objects.get_or_create(user=user)
    
    response_data = {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'access_token': token.key,
        'refresh_token': token.key,
        'role': 'admin' if user.is_staff else 'user',
        'is_employee': user.is_staff,
        'is_superadmin': user.is_superuser
    }
    print(f"[LOGIN] Response: {response_data}")
    return JsonResponse(response_data)


@csrf_exempt
def logout_view(request):
    if request.method != 'POST':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)
    logout(request)
    return JsonResponse({'detail': 'Logged out'})


def user_view(request):
    user = getattr(request, 'user', None)
    if user and user.is_authenticated:
        return JsonResponse({'id': user.id, 'username': user.username, 'email': user.email})
    return JsonResponse({'id': None, 'username': None}, status=200)
