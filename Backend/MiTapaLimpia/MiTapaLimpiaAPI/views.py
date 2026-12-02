from rest_framework import generics, status
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from .models import TrashDeposits, Neighbourhoods, ContainerVerification, ContainerReport
from .serializers import TrashDepositsSerializer, NeighbourhoodsSerializer
from .throttles import CreateDepositThrottle
from geopy.distance import geodesic
from django.db import IntegrityError, transaction


@api_view(['GET', 'POST'])
@throttle_classes([CreateDepositThrottle])
def TrashDepositView(request):

    if request.method == 'GET':

        containers = TrashDeposits.objects.all()
        serializer = TrashDepositsSerializer(containers, many = True)

        return Response(serializer.data)
    elif request.method == 'POST':

        serializer = TrashDepositsSerializer(data = request.data)

        if serializer.is_valid():

            serializer.save()

            return Response(
                serializer.data,
                status = status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status = status.HTTP_400_BAD_REQUEST
        )

@api_view(['GET'])
def nearby_containers(request):
    user_lat = float(request.query_params.get('latitude'))
    user_lon = float(request.query_params.get('longitude'))

    if not user_lat or not user_lon:
        return Response({"error": "Coordenadas no proporcionadas"}, status=400)

    containers = TrashDeposits.objects.all()

    nearby = []

    coord1 = (user_lat, user_lon)

    for container in containers:
            coord2 = (container.latitude,container.longitude)
            
            distance = geodesic(coord1, coord2).kilometers

            nearby.append({
                "id": container.id,
                "latitude": container.latitude,
                "longitude": container.longitude,
                "title": container.title,
                "deposit_T": container.deposit_T,
                "description": container.description,
                "is_verified": container.is_verified,
                "is_active": container.is_active,
                "distance_km": distance
            })

        
    nearby.sort(key=lambda container: container["distance_km"])

    nearby = nearby[:10]

    return Response(nearby)

@api_view(['POST'])
def verify_Container_View(request):

    container_id = request.data.get('container_id')
    device_id = request.data.get('device_id')

    if not container_id or not device_id:
        return Response({"error": "Incomplete data"},status = 400)

    try:
        with transaction.atomic():
            container = TrashDeposits.objects.get(id = container_id)

    except TrashDeposits.DoesNotExist:
        return Response(
            {"error":"Container not found"}, status=404
        )

    already_verify = ContainerVerification.objects.filter(
        container = container,
        device_id = device_id
    ).exists()

    if already_verify:
        return Response ( {
                    "verified": False,
                    "message": "Ya has verificado este contenedor."
                },
                status=409)
    try:
        with transaction.atomic():
            ContainerVerification.objects.create(
                container = container,
                device_id = device_id,
            )

            verification_count = container.verifications.count()

            if verification_count >= 5:
                container.is_verified = True

                container.save(update_fields=['is_verified'])
                container.verifications.all().delete()

    except IntegrityError:
        return Response(
            {
                "verified": False,
                    "message": "Ya has verificado este contenedor."
            },
                status=409
        )
    return Response({
        
        "verified" : True,
        "message":"Verificación registrada correctamente",
        "verification_count": verification_count,
        "is_verified": container.is_verified}, status=201
    )

@api_view(['POST'])
def report_location_view(request):
    container_id = request.data.get('container_id')
    device_id = request.data.get('device_id')

    if not container_id or not device_id:
        return Response({"error": "Incomplete data"},status = 400)

    try:
        with transaction.atomic():
            container = TrashDeposits.objects.get(id = container_id)
    
    except TrashDeposits.DoesNotExist:
            return Response(
                {"error":"Container not found"}, status=404
            )
    
    already_reported = ContainerReport.objects.filter(
            container = container,
            device_id = device_id
        ).exists()
    
    if already_reported:
            return Response ( {
                        "verified": True,
                        "message": "Ya has reportado este contenedor."
                    },
                    status=409)
        

    try:
        with transaction.atomic():
            ContainerReport.objects.create(
                    container = container,
                    device_id = device_id,
                )
    
            report_count = container.reports.count()
    
            if container.is_verified == False and report_count >= 2:
                
                 container.delete

            elif report_count >= 2:
                    container.is_verified = False
    
                    container.save(update_fields=['is_verified'])
                    container.reports.all().delete()

    except IntegrityError:
            return Response(
                {
                    "verified": False,
                        "message": "Ya has reportado este contenedor."
                },
                    status=409
            )
    return Response({
            
            "verified" : True,
            "message":"Reporte registrado correctamente",
            "report_count": report_count,
            "is_verified": container.is_verified}, status=201
        )


@api_view(['POST'])
def report_damage_view(request):
    container_id = request.data.get('container_id')
    device_id = request.data.get('device_id')

    if not container_id or not device_id:
        return Response({"error": "Incomplete data"},status = 400)

    try:
        with transaction.atomic():
            container = TrashDeposits.objects.get(id = container_id)
    
    except TrashDeposits.DoesNotExist:
            return Response(
                {"error":"Container not found"}, status=404
            )
    
    already_reported = ContainerReport.objects.filter(
            container = container,
            device_id = device_id
        ).exists()
    
    if already_reported:
            return Response ( {
                        "status": True,
                        "message": "Ya has reportado este contenedor."
                    },
                    status=409)
        

    try:
        with transaction.atomic():
            ContainerReport.objects.create(
                    container = container,
                    device_id = device_id,
                )
    
            report_count = container.damage.count()
        
        if report_count >= 2:
                    container.status = False
    
                    container.save(update_fields=['status'])
                    container.damage.all().delete()

    except IntegrityError:
            return Response(
                {
                    "status": False,
                        "message": "Ya has reportado este contenedor."
                },
                    status=409
            )
    return Response({
            
            "verified" : True,
            "message":"Reporte registrado correctamente",
            "report_count": report_count,
            "is_verified": container.status}, status=201
        )
        
class NeighbourhoodsView(generics.ListAPIView):
    queryset = Neighbourhoods.objects.all()
    serializer_class = NeighbourhoodsSerializer