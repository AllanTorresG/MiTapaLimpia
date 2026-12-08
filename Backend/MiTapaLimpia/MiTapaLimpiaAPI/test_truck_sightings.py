import uuid

from django.apps import apps
from django.core.exceptions import ValidationError
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from MiTapaLimpiaAPI.models import Neighbourhoods, TruckSighting
from MiTapaLimpiaAPI.seed_data import SEED_COLONIAS, seed_neighbourhoods


class TruckSightingCreateTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.device = uuid.uuid4()
        self.other_device = uuid.uuid4()
        self.colonia = Neighbourhoods.objects.create(
            zip_code="30700",
            neighbourhood="Centro",
        )

    def build_payload(self, **overrides):
        payload = {
            "colony": "Centro",
            "day": "Lunes",
            "time_range": "06:00 - 08:00",
            "device_id": str(self.device),
        }
        payload.update(overrides)
        return payload

    def test_complete_report_is_created(self):
        response = self.client.post(
            "/api/truck-sightings/",
            self.build_payload(),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.json()["reported"])
        self.assertTrue(
            TruckSighting.objects.filter(
                neighbourhood="Centro",
                day="Lunes",
                time_range="06:00 - 08:00",
                device_id=self.device,
            ).exists()
        )

    def test_colonia_lookup_is_case_insensitive_and_stores_canonical_name(self):
        response = self.client.post(
            "/api/truck-sightings/",
            self.build_payload(colony="CENTRO"),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(TruckSighting.objects.filter(neighbourhood="Centro").exists())

    def test_missing_fields_return_400(self):
        for field in ("colony", "day", "time_range", "device_id"):
            payload = self.build_payload()
            payload.pop(field)
            response = self.client.post(
                "/api/truck-sightings/",
                payload,
                format="json",
            )
            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST,
                msg=f"missing field: {field}",
            )

    def test_unknown_colonia_returns_400(self):
        response = self.client.post(
            "/api/truck-sightings/",
            self.build_payload(colony="Colonia Inexistente"),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_invalid_day_returns_400(self):
        response = self.client.post(
            "/api/truck-sightings/",
            self.build_payload(day="DiaFalso"),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_invalid_time_range_returns_400(self):
        response = self.client.post(
            "/api/truck-sightings/",
            self.build_payload(time_range="23:00 - 25:00"),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_malformed_device_id_returns_400(self):
        for bad_id in ("no-es-uuid", ""):
            response = self.client.post(
                "/api/truck-sightings/",
                self.build_payload(device_id=bad_id),
                format="json",
            )
            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST,
                msg=f"bad device_id: {bad_id!r}",
            )

    def test_duplicate_device_same_colonia_day_returns_409(self):
        first = self.client.post(
            "/api/truck-sightings/",
            self.build_payload(),
            format="json",
        )
        second = self.client.post(
            "/api/truck-sightings/",
            self.build_payload(time_range="10:00 - 12:00"),
            format="json",
        )
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        self.assertEqual(second.status_code, status.HTTP_409_CONFLICT)
        self.assertFalse(second.json()["reported"])

    def test_same_day_different_device_is_allowed(self):
        first = self.client.post(
            "/api/truck-sightings/",
            self.build_payload(),
            format="json",
        )
        second = self.client.post(
            "/api/truck-sightings/",
            self.build_payload(device_id=str(self.other_device)),
            format="json",
        )
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        self.assertEqual(second.status_code, status.HTTP_201_CREATED)

    def test_route_without_trailing_slash_is_accepted(self):
        response = self.client.post(
            "/api/truck-sightings",
            self.build_payload(),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)


class TruckSightingSummaryTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        Neighbourhoods.objects.create(zip_code="30700", neighbourhood="Centro")
        Neighbourhoods.objects.create(zip_code="30703", neighbourhood="Norte")
        Neighbourhoods.objects.create(zip_code="30704", neighbourhood="Sur")

    def add(self, neighbourhood, day, time_range):
        TruckSighting.objects.create(
            neighbourhood=neighbourhood,
            day=day,
            time_range=time_range,
            device_id=uuid.uuid4(),
        )

    def get_summary(self):
        response = self.client.get("/api/truck-sightings/summary/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        return response.json()

    def test_empty_summary_when_no_reports(self):
        self.assertEqual(self.get_summary(), [])

    def test_summary_omits_colonias_without_reports(self):
        self.add("Centro", "Lunes", "06:00 - 08:00")
        data = self.get_summary()
        self.assertEqual([row["neighbourhood"] for row in data], ["Centro"])

    def test_summary_response_shape(self):
        self.add("Centro", "Lunes", "06:00 - 08:00")
        row = self.get_summary()[0]
        self.assertEqual(set(row.keys()), {"neighbourhood", "total_reports", "days"})
        self.assertEqual(set(row["days"][0].keys()), {"day", "time_range", "reports"})

    def test_top_two_days_by_report_count(self):
        for _ in range(3):
            self.add("Centro", "Lunes", "06:00 - 08:00")
        for _ in range(2):
            self.add("Centro", "Martes", "08:00 - 10:00")
        self.add("Centro", "Miércoles", "10:00 - 12:00")
        row = self.get_summary()[0]
        self.assertEqual([day["day"] for day in row["days"]], ["Lunes", "Martes"])
        self.assertEqual(row["total_reports"], 6)

    def test_day_tie_breaks_to_earlier_weekday(self):
        self.add("Centro", "Viernes", "06:00 - 08:00")
        self.add("Centro", "Lunes", "06:00 - 08:00")
        row = self.get_summary()[0]
        self.assertEqual([day["day"] for day in row["days"]], ["Lunes", "Viernes"])

    def test_time_range_is_most_reported_and_tie_breaks_earliest(self):
        for _ in range(2):
            self.add("Centro", "Lunes", "08:00 - 10:00")
        for _ in range(2):
            self.add("Centro", "Lunes", "10:00 - 12:00")
        row = self.get_summary()[0]
        self.assertEqual(row["days"][0]["time_range"], "08:00 - 10:00")
        self.assertEqual(row["days"][0]["reports"], 2)

    def test_only_two_days_returned_even_with_more(self):
        for day in ("Lunes", "Martes", "Miércoles", "Jueves"):
            self.add("Centro", day, "06:00 - 08:00")
        row = self.get_summary()[0]
        self.assertEqual(len(row["days"]), 2)
        self.assertEqual([day["day"] for day in row["days"]], ["Lunes", "Martes"])


class NeighbourhoodFieldLengthTests(TestCase):
    def test_neighbourhood_accepts_names_longer_than_20_chars(self):
        long_name = "Central Hidroeléctrica Cecilio del Valle"
        neighbourhood = Neighbourhoods(zip_code="30810", neighbourhood=long_name)
        neighbourhood.full_clean()


class TruckSightingSeedTests(TestCase):
    def test_seed_populates_neighbourhoods(self):
        self.assertGreater(Neighbourhoods.objects.count(), 100)

    def test_seed_is_idempotent_on_untouched_data(self):
        before = Neighbourhoods.objects.count()

        seed_neighbourhoods(apps)

        self.assertEqual(Neighbourhoods.objects.count(), before)

    def test_seed_preserves_rows_not_in_seed(self):
        custom = Neighbourhoods.objects.create(
            zip_code="30999",
            neighbourhood="Colonia de Prueba",
        )
        before = Neighbourhoods.objects.count()

        seed_neighbourhoods(apps)

        self.assertEqual(Neighbourhoods.objects.count(), before)
        custom.refresh_from_db()
        self.assertEqual(custom.neighbourhood, "Colonia de Prueba")
        self.assertEqual(custom.zip_code, "30999")

    def test_seed_skips_case_variant_of_existing_row(self):
        Neighbourhoods.objects.filter(
            neighbourhood="16 de Septiembre",
            zip_code="30705",
        ).delete()
        lowercase = Neighbourhoods.objects.create(
            zip_code="30705",
            neighbourhood="16 de septiembre",
        )
        before = Neighbourhoods.objects.count()

        seed_neighbourhoods(apps)

        self.assertEqual(Neighbourhoods.objects.count(), before)
        lowercase.refresh_from_db()
        self.assertEqual(lowercase.neighbourhood, "16 de septiembre")

    def test_seed_restores_missing_entries(self):
        name, zip_code = SEED_COLONIAS[0]
        Neighbourhoods.objects.filter(neighbourhood=name, zip_code=zip_code).delete()
        self.assertEqual(
            Neighbourhoods.objects.filter(neighbourhood=name, zip_code=zip_code).count(),
            0,
        )

        seed_neighbourhoods(apps)

        self.assertEqual(
            Neighbourhoods.objects.filter(neighbourhood=name, zip_code=zip_code).count(),
            1,
        )

    def test_seed_data_has_no_duplicate_pairs(self):
        self.assertEqual(len(SEED_COLONIAS), len(set(SEED_COLONIAS)))

    def test_seed_data_names_fit_in_field(self):
        self.assertTrue(all(len(name) <= 100 for name, _ in SEED_COLONIAS))