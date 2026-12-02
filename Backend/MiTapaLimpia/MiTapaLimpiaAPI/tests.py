from django.core.cache import cache
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient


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
