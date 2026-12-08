from django.contrib import admin
from .models import TrashDeposits, Neighbourhoods, Feedback


class FeedbackAdmin(admin.ModelAdmin):
    list_display = ('kind', 'short_message', 'device_id', 'created_at')
    list_filter = ('kind',)
    search_fields = ('message',)
    readonly_fields = ('id', 'created_at')

    def short_message(self, obj):
        return obj.message[:80]

    short_message.short_description = 'Mensaje'


admin.site.register(TrashDeposits)
admin.site.register(Neighbourhoods)
admin.site.register(Feedback, FeedbackAdmin)