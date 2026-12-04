from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from .models import Goal,Budget
from transactions.models import Transaction
class PlanningTests(APITestCase):
    def setUp(self):
        self.user=get_user_model().objects.create_user(username='planner')
        self.other=get_user_model().objects.create_user(username='other')
        self.client.force_authenticate(self.user)
    def test_budget_spending(self):
        Transaction.objects.create(user=self.user,title='Lunch',type='expense',category='Food',amount=20,date='2026-12-01')
        r=self.client.post('/api/planning/budgets/',dict(category='Food',month='2026-12-01',amount='100'),format='json')
        self.assertEqual(r.status_code,201); self.assertEqual(float(r.data['spent']),20)
    def test_goal_contribution(self):
        r=self.client.post('/api/planning/goals/',dict(title='Laptop',target='100'),format='json'); self.assertEqual(r.status_code,201)
        r=self.client.post(f"/api/planning/goals/{r.data['id']}/contribute/",dict(amount='25'),format='json'); self.assertEqual(r.status_code,200); self.assertEqual(float(r.data['saved']),25)
    def test_isolation(self):
        g=Goal.objects.create(user=self.other,title='Private',target=100)
        self.assertEqual(self.client.get(f'/api/planning/goals/{g.pk}/').status_code,404)
        self.assertEqual(self.client.delete(f'/api/planning/goals/{g.pk}/').status_code,404)
    def test_invalid_amount(self):
        self.assertEqual(self.client.post('/api/planning/goals/',dict(title='Invalid',target='0'),format='json').status_code,400)
