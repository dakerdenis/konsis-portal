from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('catalog', '0006_itemspec'),
    ]

    operations = [
        migrations.AddField(
            model_name='catalogitem',
            name='currency',
            field=models.CharField(
                choices=[('AZN', 'Manat (₼)'), ('USD', 'Dollar ($)'), ('EUR', 'Euro (€)')],
                default='AZN',
                max_length=3,
                verbose_name='currency',
            ),
        ),
    ]
