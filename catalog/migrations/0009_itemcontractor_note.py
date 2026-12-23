from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('catalog', '0008_rental_period_remove_stock'),
    ]

    operations = [
        migrations.AddField(
            model_name='itemcontractor',
            name='note',
            field=models.CharField(blank=True, max_length=500, verbose_name='note'),
        ),
    ]
