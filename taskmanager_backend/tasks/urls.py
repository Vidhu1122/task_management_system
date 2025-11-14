from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import TaskViewSet
from . import auth_views

router = DefaultRouter()
router.register(r'tasks', TaskViewSet, basename='tasks')

# Expose router URLs directly as `urlpatterns` and add auth endpoints
urlpatterns = router.urls + [
	path('auth/login/', auth_views.login_view, name='api-login'),
	path('auth/logout/', auth_views.logout_view, name='api-logout'),
	path('auth/user/', auth_views.user_view, name='api-user'),
]
