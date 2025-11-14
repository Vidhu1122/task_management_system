import django_filters
from .models import Task
from django.utils import timezone


class TaskFilter(django_filters.FilterSet):
    due = django_filters.CharFilter(method='filter_due')  # due=upcoming or overdue
    status = django_filters.CharFilter(field_name='status', lookup_expr='iexact')
    priority = django_filters.CharFilter(field_name='priority', lookup_expr='iexact')

    class Meta:
        model = Task
        fields = ['status', 'priority', 'due']

    def filter_due(self, queryset, name, value):
        # Use Django's timezone-aware local date so filtering matches
        # the project's timezone settings.
        today = timezone.localdate()
        if not value:
            return queryset

        v = str(value).lower()
        if v == 'upcoming':
            return queryset.filter(due_date__gte=today)
        if v == 'overdue':
            return queryset.filter(due_date__lt=today)
        return queryset
