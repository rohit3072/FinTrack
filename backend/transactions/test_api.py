from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Transaction


class TransactionAPITests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(username='owner', password='Test-pass-123!')
        self.other = User.objects.create_user(username='other', password='Test-pass-123!')
        self.url = '/api/transactions/'
        self.payload = {'title': 'Groceries', 'type': 'expense', 'amount': '125.50', 'category': 'Food', 'date': '2026-12-03'}
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + str(RefreshToken.for_user(self.user).access_token))

    def create_record(self, user):
        return Transaction.objects.create(user=user, **self.payload)

    def test_authentication_required(self):
        self.client.credentials()
        self.assertEqual(self.client.get(self.url).status_code, 401)
        self.assertEqual(self.client.post(self.url, self.payload).status_code, 401)

    def test_create(self):
        response = self.client.post(self.url, {**self.payload, 'user': self.other.pk}, format='json')
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(Transaction.objects.get(pk=response.data['id']).user, self.user)
        self.assertEqual(response.data['amount'], '125.50')

    def test_list_isolation(self):
        own = self.create_record(self.user)
        self.create_record(self.other)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data], [own.pk])

    def test_detail_update_delete(self):
        own = self.create_record(self.user)
        url = f'{self.url}{own.pk}/'
        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(self.client.put(url, {**self.payload, 'title': 'Updated'}, format='json').status_code, 200)
        self.assertEqual(self.client.patch(url, {'amount': '200.00', 'user': self.other.pk}, format='json').status_code, 200)
        own.refresh_from_db()
        self.assertEqual(str(own.amount), '200.00')
        self.assertEqual(own.user, self.user)
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertFalse(Transaction.objects.filter(pk=own.pk).exists())

    def test_other_user_cannot_access(self):
        other = self.create_record(self.other)
        url = f'{self.url}{other.pk}/'
        for method, data in [('get', None), ('put', self.payload), ('patch', {'title': 'Changed'}), ('delete', None)]:
            response = getattr(self.client, method)(url, data, format='json') if data is not None else getattr(self.client, method)(url)
            self.assertEqual(response.status_code, 404)
        self.assertTrue(Transaction.objects.filter(pk=other.pk, title=self.payload['title']).exists())

    def test_invalid_data(self):
        for change in [{'amount': '0'}, {'amount': '-1'}, {'amount': '1.001'}, {'type': 'invalid'}, {'title': ''}]:
            response = self.client.post(self.url, {**self.payload, **change}, format='json')
            self.assertEqual(response.status_code, 400, response.data)
        self.assertEqual(Transaction.objects.count(), 0)
