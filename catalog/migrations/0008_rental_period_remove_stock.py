from decimal import Decimal

import django.core.validators
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('catalog', '0007_catalogitem_currency'),
    ]

    operations = [
        migrations.AddField(
            model_name='catalogitem',
            name='rental_period',
            field=models.CharField(
                choices=[
                    ('hour', '1 hour'),
                    ('day', '1 day'),
                    ('week', '1 week'),
                    ('month', '1 month'),
                    ('year', '1 year'),
                ],
                default='day',
                help_text='Time period the price covers (1 hour / 1 day / 1 week / 1 month / 1 year).',
                max_length=10,
                verbose_name='rental period',
            ),
        ),
        migrations.RemoveField(
            model_name='catalogitem',
            name='stock_quantity',
        ),
        migrations.AlterField(
            model_name='catalogitem',
            name='base_price',
            field=models.DecimalField(
                decimal_places=2,
                default=Decimal('0.00'),
                help_text='Price for one rental period above.',
                max_digits=12,
                validators=[django.core.validators.MinValueValidator(Decimal('0.00'))],
                verbose_name='price for the period',
            ),
        ),
        migrations.AlterField(
            model_name='catalogitem',
            name='pricing_mode',
            field=models.CharField(
                choices=[('daily', 'Per day (hourly proration)'), ('fixed', 'Fixed price per unit')],
                default='fixed',
                max_length=20,
                verbose_name='pricing mode',
            ),
        ),
    ]
