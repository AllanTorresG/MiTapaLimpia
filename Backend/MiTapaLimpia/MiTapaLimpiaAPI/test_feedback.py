import uuid

from django.contrib import admin
from django.core.cache import cache
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from MiTapaLimpiaAPI.models import Feedback


class FeedbackCreateTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.device = uuid.uuid4()

    def build_payload(self, **overrides):
        payload = {
            "kind": "error",
            "message": "El mapa no carga en mi teléfono.",
            "device_id": str(self.device),
        }
        payload.update(overrides)
        return payload

    def post_feedback(self, **overrides):
        return self.client.post(
            "/api/feedback/",
            self.build_payload(**overrides),
            format="json",
        )

    def test_valid_feedback_is_created(self):
        response = self.post_feedback()

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Feedback.objects.filter(kind="error", device_id=self.device).exists()
        )

    def test_sugerencia_kind_is_created(self):
        response = self.post_feedback(kind="sugerencia")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Feedback.objects.filter(kind="sugerencia", device_id=self.device).exists()
        )

    def test_invalid_kind_returns_400(self):
        response = self.post_feedback(kind="otro")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_short_message_returns_400(self):
        response = self.post_feedback(message="corto")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_long_message_returns_400(self):
        response = self.post_feedback(message="x" * 2001)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_missing_fields_return_400(self):
        for field in ("kind", "message", "device_id"):
            payload = self.build_payload()
            payload.pop(field)
            response = self.client.post(
                "/api/feedback/",
                payload,
                format="json",
            )
            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST,
                msg=f"missing field: {field}",
            )

    def test_invalid_device_id_returns_400(self):
        for bad_id in ("no-es-uuid", ""):
            response = self.post_feedback(device_id=bad_id)
            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST,
                msg=f"bad device_id: {bad_id!r}",
            )

    def test_get_is_not_allowed(self):
        response = self.client.get("/api/feedback/")

        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)


class FeedbackThrottleTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def post_feedback(self):
        return self.client.post(
            "/api/feedback/",
            {
                "kind": "sugerencia",
                "message": "Mensaje de prueba para throttle.",
                "device_id": str(uuid.uuid4()),
            },
            format="json",
        )

    def test_sixth_feedback_from_same_ip_is_throttled(self):
        for _ in range(5):
            response = self.post_feedback()
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        response = self.post_feedback()

        self.assertEqual(response.status_code, status.HTTP_429_TOO_MANY_REQUESTS)


class FeedbackAdminTests(TestCase):
    def test_feedback_is_registered_in_admin(self):
        self.assertTrue(admin.site.is_registered(Feedback))