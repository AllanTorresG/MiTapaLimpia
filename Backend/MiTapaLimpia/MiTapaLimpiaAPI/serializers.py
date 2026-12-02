from rest_framework import serializers
from .models import TrashDeposits, Neighbourhoods

class TrashDepositsSerializer(serializers.ModelSerializer):

    class Meta:
        model = TrashDeposits
        fields = '__all__'

class NeighbourhoodsSerializer(serializers.ModelSerializer):
    class Meta:
        model =  Neighbourhoods
        fields = '__all__'