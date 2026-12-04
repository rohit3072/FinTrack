from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator
from decimal import Decimal
class Budget(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE)
    category = models.CharField(max_length=80)
    month = models.DateField()
    amount = models.DecimalField(max_digits=12,decimal_places=2,validators=[MinValueValidator(Decimal('0.01'))])
    class Meta:
        constraints = [models.UniqueConstraint(fields=['user','category','month'],name='unique_monthly_budget'),models.CheckConstraint(condition=models.Q(amount__gt=0),name='positive_budget')]
class Goal(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE)
    title = models.CharField(max_length=150)
    target = models.DecimalField(max_digits=12,decimal_places=2,validators=[MinValueValidator(Decimal('0.01'))])
    saved = models.DecimalField(max_digits=12,decimal_places=2,default=0,validators=[MinValueValidator(Decimal('0'))])
    deadline = models.DateField(null=True,blank=True)
    class Meta:
        constraints = [models.CheckConstraint(condition=models.Q(target__gt=0,saved__gte=0),name='valid_goal_amounts')]
