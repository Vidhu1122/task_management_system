from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from .models import Task
from .serializers import TaskSerializer
from .filters import TaskFilter
from rest_framework import status

class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.user == request.user

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    # Development convenience: allow read-only access without authentication
    # so the frontend can fetch tasks while you're iterating locally.
    # In production, revert to `permissions.IsAuthenticated`.
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    filter_backends = (DjangoFilterBackend, SearchFilter, OrderingFilter)
    filterset_class = TaskFilter
    search_fields = ['title', 'description']
    ordering_fields = ['due_date', 'priority', 'created_at', 'updated_at']
    ordering = ['due_date']

    def get_queryset(self):
        # If user is authenticated, return only their tasks.
        # If not authenticated (dev), return all tasks so the frontend
        # can display data without a login flow.
        if getattr(self.request, 'user', None) and self.request.user.is_authenticated:
            return Task.objects.filter(user=self.request.user)
        return Task.objects.all()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['patch'])
    def mark_completed(self, request, pk=None):
        task = self.get_object()
        task.status = Task.Status.COMPLETED
        task.save()
        return Response(self.get_serializer(task).data)
