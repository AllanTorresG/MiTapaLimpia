from django.db import models
import uuid

TRUCK_SIGHTING_DAYS = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
    "Domingo",
]

TRUCK_SIGHTING_TIME_RANGES = [
    "06:00 - 08:00",
    "08:00 - 10:00",
    "10:00 - 12:00",
    "12:00 - 14:00",
    "14:00 - 16:00",
    "16:00 - 18:00",
    "18:00 - 20:00",
    "20:00 - 22:00",
]

class TrashDeposits(models.Model):

    latitude = models.DecimalField(max_digits = 9, decimal_places = 6)
    longitude = models.DecimalField(max_digits = 9, decimal_places = 6)
    title = models.CharField(max_length = 50, blank= False)
    status = models.BooleanField(default=True)

    class deposit_Type(models.TextChoices):
        container = 'C', 'Container'
        truck = 'T', 'Truck'

    deposit_T = models.CharField(max_length = 1, choices = deposit_Type.choices, default = deposit_Type.container)

    description = models.CharField(max_length = 50, blank = False)
    is_verified =models.BooleanField(default = False)
    is_active = models.BooleanField(default = True)
    created_at = models.DateTimeField(auto_now_add=True)

class Neighbourhoods(models.Model):
    zip_code = models.CharField(max_length = 5, blank = False)
    neighbourhood = models.CharField(max_length = 100, blank = False)

class Routes(models.Model):
    neighbourhood = models.CharField(max_length = 20, blank = False)
    day = models.CharField(max_length = 10, blank = False)
    time_range = models.CharField(max_length = 20, blank = False)

class ContainerVerification(models.Model):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    container = models.ForeignKey(
        TrashDeposits,
        on_delete= models.CASCADE,
        related_name="verifications"
    )
    
    device_id = models.UUIDField()

    created_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["container", "device_id"],
                name = "unique_container_device"
            )
        ]

class ContainerReport(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    container = models.ForeignKey(
        TrashDeposits,
        on_delete= models.CASCADE,
        related_name="reports"
    )
    
    device_id = models.UUIDField()

    created_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["container", "device_id"],
                name = "unique_container_report"
            )
        ]

class ContainerDamage(models.Model):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    container = models.ForeignKey(
        TrashDeposits,
        on_delete= models.CASCADE,
        related_name="damage"
    )
    
    device_id = models.UUIDField()

    created_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["container", "device_id"],
                name = "unique_container_damage"
            )
        ]

class Feedback(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    class Kind(models.TextChoices):
        error = 'error', 'Error'
        sugerencia = 'sugerencia', 'Sugerencia'

    kind = models.CharField(max_length = 20, choices = Kind.choices)
    message = models.TextField()
    device_id = models.UUIDField()
    created_at = models.DateTimeField(auto_now_add=True)

class TruckSighting(models.Model):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    neighbourhood = models.CharField(max_length = 100, blank = False)

    day = models.CharField(
        max_length = 10,
        choices = [(day, day) for day in TRUCK_SIGHTING_DAYS]
    )

    time_range = models.CharField(
        max_length = 20,
        choices = [(time_range, time_range) for time_range in TRUCK_SIGHTING_TIME_RANGES]
    )

    device_id = models.UUIDField()

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["neighbourhood", "day", "device_id"],
                name = "unique_truck_sighting_colonia_day_device"
            )
        ]