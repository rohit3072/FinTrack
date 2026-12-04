from django.urls import path,include
from rest_framework import serializers,viewsets,routers
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from django.db.models import Sum
from decimal import Decimal
from .models import Budget,Goal
from transactions.models import Transaction
class BudgetSerializer(serializers.ModelSerializer):
    spent = serializers.SerializerMethodField()
    class Meta:
        model=Budget
        fields=['id','category','month','amount','spent']
    def validate(self,attrs):
        category=attrs.get('category',getattr(self.instance,'category','')).strip().lower()
        month=attrs.get('month',getattr(self.instance,'month',None))
        if not category or not month: raise serializers.ValidationError('Category and month required.')
        month=month.replace(day=1)
        q=Budget.objects.filter(user=self.context['request'].user,category=category,month=month)
        if self.instance: q=q.exclude(pk=self.instance.pk)
        if q.exists(): raise serializers.ValidationError('Budget already exists for this category and month.')
        return dict(attrs,category=category,month=month)
    def get_spent(self,obj):
        return str(Transaction.objects.filter(user=obj.user,type='expense',category__iexact=obj.category,date__year=obj.month.year,date__month=obj.month.month).aggregate(total=Sum('amount'))['total'] or Decimal('0'))
class GoalSerializer(serializers.ModelSerializer):
    class Meta:
        model=Goal
        fields=['id','title','target','saved','deadline']
        read_only_fields=['saved']
class ContributionSerializer(serializers.Serializer):
    amount=serializers.DecimalField(max_digits=12,decimal_places=2,min_value=Decimal('0.01'))
class Owned(viewsets.ModelViewSet):
    permission_classes=[IsAuthenticated]
    def get_queryset(self): return self.serializer_class.Meta.model.objects.filter(user=self.request.user).order_by('-id')
    def perform_create(self,serializer): serializer.save(user=self.request.user)
class Budgets(Owned):
    serializer_class=BudgetSerializer
class Goals(Owned):
    serializer_class=GoalSerializer
    @action(detail=True,methods=['post'])
    def contribute(self,request,pk=None):
        s=ContributionSerializer(data=request.data); s.is_valid(raise_exception=True)
        with transaction.atomic():
            obj=self.get_object()
            from django.db.models import F
            amount=s.validated_data['amount']
            updated=self.get_queryset().filter(pk=obj.pk,saved__lte=Decimal('9999999999.99')-amount).update(saved=F('saved')+amount)
            if not updated: raise serializers.ValidationError('Contribution exceeds supported amount.')
            obj.refresh_from_db()
        return Response(self.get_serializer(obj).data)
router=routers.DefaultRouter(); router.register('budgets',Budgets,basename='budget'); router.register('goals',Goals,basename='goal')
urlpatterns=[path('',include(router.urls))]
