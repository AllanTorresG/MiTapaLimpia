from django.db import migrations

from MiTapaLimpiaAPI.seed_data import seed_neighbourhoods


def unseed(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('MiTapaLimpiaAPI', '0008_alter_neighbourhoods_neighbourhood_trucksighting'),
    ]

    operations = [
        migrations.RunPython(seed_neighbourhoods, unseed),
    ]