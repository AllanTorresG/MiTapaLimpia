from rest_framework import serializers
from .models import TrashDeposits, Neighbourhoods, Feedback

class TrashDepositsSerializer(serializers.ModelSerializer):

    class Meta:
        model = TrashDeposits
        fields = [
            'id',
            'latitude',
            'longitude',
            'title',
            'status',
            'deposit_T',
            'description',
            'is_verified',
            'is_active',
            'created_at',
        ]

class NeighbourhoodsSerializer(serializers.ModelSerializer):
    class Meta:
        model =  Neighbourhoods
        fields = ['id', 'zip_code', 'neighbourhood']

class FeedbackSerializer(serializers.ModelSerializer):
    message = serializers.CharField(min_length = 10, max_length = 2000)
    device_id = serializers.UUIDField()

    class Meta:
        model = Feedback
        fields = ['id', 'kind', 'message', 'device_id', 'created_at']
        read_only_fields = ['id', 'created_at']