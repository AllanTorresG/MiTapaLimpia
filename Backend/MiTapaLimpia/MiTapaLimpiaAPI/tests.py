import uuid

from django.core.cache import cache
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from .models import (
    ContainerDamage,
    ContainerReport,
    ContainerVerification,
    Neighbourhoods,
    TrashDeposits,
)


class CreateDepositThrottleTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.payload = {
            "latitude": "14.906464",
            "longitude": "-92.263425",
            "title": "Contenedor de prueba",
            "description": "Calle de prueba",
        }

    def create_deposit(self, **extra):
        return self.client.post(
            "/api/trash-deposits",
            self.payload,
            format="json",
            **extra,
        )

    def test_eleventh_create_from_same_ip_is_throttled(self):
        for _ in range(10):
            response = self.create_deposit()
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        response = self.create_deposit()

        self.assertEqual(response.status_code, status.HTTP_429_TOO_MANY_REQUESTS)

    def test_list_is_not_throttled_after_limit_is_reached(self):
        for _ in range(10):
            self.create_deposit()
        self.create_deposit()

        response = self.client.get("/api/trash-deposits")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_other_ip_has_its_own_quota(self):
        for _ in range(10):
            self.create_deposit(HTTP_X_FORWARDED_FOR="203.0.113.10")

        throttled = self.create_deposit(HTTP_X_FORWARDED_FOR="203.0.113.10")
        other_ip = self.create_deposit(HTTP_X_FORWARDED_FOR="203.0.113.11")

        self.assertEqual(throttled.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(other_ip.status_code, status.HTTP_201_CREATED)


class CreateDepositTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def test_valid_deposit_is_created_unverified_and_active(self):
        response = self.client.post(
            "/api/trash-deposits",
            {
                "latitude": "14.906464",
                "longitude": "-92.263425",
                "title": "Contenedor centro",
                "description": "Parque central",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        deposit = TrashDeposits.objects.get(title="Contenedor centro")
        self.assertFalse(deposit.is_verified)
        self.assertTrue(deposit.is_active)


class NearbyContainersTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_nearby_returns_at_most_ten_sorted_by_distance(self):
        for index in range(12):
            TrashDeposits.objects.create(
                latitude=f"{14.906464 + index * 0.01:.6f}",
                longitude="-92.263425",
                title=f"Contenedor {index}",
                description=f"Descripción {index}",
            )

        response = self.client.get(
            "/api/containers/nearby/?latitude=14.906464&longitude=-92.263425"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        payload = response.json()
        self.assertLessEqual(len(payload), 10)
        distances = [item["distance_km"] for item in payload]
        self.assertEqual(distances, sorted(distances))


class VerifyContainerTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.container = TrashDeposits.objects.create(
            latitude="14.906464",
            longitude="-92.263425",
            title="Contenedor verify",
            description="Calle verify",
        )

    def verify(self, device_id):
        return self.client.post(
            "/api/verify-container/",
            {"container_id": self.container.id, "device_id": device_id},
            format="json",
        )

    def test_first_verification_creates_row_and_returns_201(self):
        device_id = str(uuid.uuid4())

        response = self.verify(device_id)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            ContainerVerification.objects.filter(
                container=self.container, device_id=device_id
            ).count(),
            1,
        )

    def test_fifth_verification_marks_deposit_verified(self):
        for _ in range(5):
            self.verify(str(uuid.uuid4()))

        self.container.refresh_from_db()

        self.assertTrue(self.container.is_verified)

    def test_duplicate_verification_returns_409_without_new_row(self):
        device_id = str(uuid.uuid4())
        self.verify(device_id)

        response = self.verify(device_id)

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(
            ContainerVerification.objects.filter(container=self.container).count(),
            1,
        )


class ReportContainerAbsentTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.container = TrashDeposits.objects.create(
            latitude="14.906464",
            longitude="-92.263425",
            title="Contenedor absent",
            description="Calle absent",
            is_verified=True,
        )

    def report(self, device_id):
        return self.client.post(
            "/api/report-container/",
            {"container_id": self.container.id, "device_id": device_id},
            format="json",
        )

    def test_first_absence_report_creates_row_and_returns_201(self):
        device_id = str(uuid.uuid4())

        response = self.report(device_id)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            ContainerReport.objects.filter(
                container=self.container, device_id=device_id
            ).count(),
            1,
        )

    def test_second_absence_report_unverifies_deposit(self):
        self.report(str(uuid.uuid4()))

        response = self.report(str(uuid.uuid4()))

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.container.refresh_from_db()
        self.assertFalse(self.container.is_verified)

    def test_duplicate_absence_report_returns_409_without_new_row(self):
        device_id = str(uuid.uuid4())
        self.report(device_id)

        response = self.report(device_id)

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(
            ContainerReport.objects.filter(container=self.container).count(), 1
        )

    def test_second_absence_report_on_unverified_container_deletes_deposit(self):
        self.container.is_verified = False
        self.container.save(update_fields=["is_verified"])

        self.report(str(uuid.uuid4()))
        self.report(str(uuid.uuid4()))

        self.assertFalse(
            TrashDeposits.objects.filter(id=self.container.id).exists()
        )
        self.assertEqual(
            ContainerReport.objects.filter(container_id=self.container.id).count(),
            0,
        )


class ReportContainerDamageTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.container = TrashDeposits.objects.create(
            latitude="14.906464",
            longitude="-92.263425",
            title="Contenedor damage",
            description="Calle damage",
        )

    def report(self, device_id):
        return self.client.post(
            "/api/report-damage/",
            {"container_id": self.container.id, "device_id": device_id},
            format="json",
        )

    def test_first_damage_report_creates_row_and_returns_201(self):
        device_id = str(uuid.uuid4())

        response = self.report(device_id)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            ContainerDamage.objects.filter(
                container=self.container, device_id=device_id
            ).count(),
            1,
        )

    def test_second_damage_report_marks_deposit_out_of_service(self):
        self.report(str(uuid.uuid4()))

        response = self.report(str(uuid.uuid4()))

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.container.refresh_from_db()
        self.assertFalse(self.container.status)

    def test_duplicate_damage_report_returns_409_without_new_row(self):
        device_id = str(uuid.uuid4())
        self.report(device_id)

        response = self.report(device_id)

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(
            ContainerDamage.objects.filter(container=self.container).count(), 1
        )


class SerializerAllowlistTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def test_trash_deposits_payload_exposes_only_the_allowlist(self):
        TrashDeposits.objects.create(
            latitude="14.906464",
            longitude="-92.263425",
            title="Contenedor allowlist",
            description="Calle allowlist",
        )

        response = self.client.get("/api/trash-deposits")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            set(response.data[0].keys()),
            {
                "id",
                "latitude",
                "longitude",
                "title",
                "status",
                "deposit_T",
                "description",
                "is_verified",
                "is_active",
                "created_at",
            },
        )

    def test_neighbourhoods_payload_exposes_only_the_allowlist(self):
        Neighbourhoods.objects.create(zip_code="30700", neighbourhood="Centro")

        response = self.client.get("/api/neighbourhoods")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            set(response.data[0].keys()),
            {"id", "zip_code", "neighbourhood"},
        )



