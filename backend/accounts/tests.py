from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

class AuthenticationTests(APITestCase):
    def setUp(self):
        self.data = {'username': 'fintracktester', 'email': 'tester@example.com', 'password': 'Violet!River93#Cloud', 'password_confirm': 'Violet!River93#Cloud'}

    def register(self):
        return self.client.post('/api/auth/register/', self.data, format='json')

    def test_registration(self):
        response = self.register()
        self.assertEqual(response.status_code, 201, response.data)
        self.assertNotIn('password', response.data)
        self.assertTrue(get_user_model().objects.get(username=self.data['username']).check_password(self.data['password']))
        self.assertEqual(self.register().status_code, 400)

    def test_invalid_password(self):
        self.data.update(password='12345678', password_confirm='12345678')
        self.assertEqual(self.register().status_code, 400)

    def test_mismatch(self):
        self.data['password_confirm'] = 'different'
        self.assertEqual(self.register().status_code, 400)

    def test_authentication_lifecycle(self):
        self.assertEqual(self.client.get('/api/auth/profile/').status_code, 401)
        self.assertEqual(self.register().status_code, 201)
        self.assertEqual(self.client.post('/api/auth/login/', {'username': self.data['username'], 'password': 'wrong'}, format='json').status_code, 401)
        login = self.client.post('/api/auth/login/', {'username': self.data['username'], 'password': self.data['password']}, format='json')
        self.assertEqual(login.status_code, 200, login.data)
        old = login.data['refresh']
        refreshed = self.client.post('/api/auth/refresh/', {'refresh': old}, format='json')
        self.assertEqual(refreshed.status_code, 200, refreshed.data)
        self.assertEqual(self.client.post('/api/auth/refresh/', {'refresh': old}, format='json').status_code, 401)
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + refreshed.data['access'])
        profile = self.client.get('/api/auth/profile/')
        self.assertEqual(profile.status_code, 200)
        self.assertEqual(profile.data['username'], self.data['username'])
        self.assertEqual(self.client.post('/api/auth/logout/', {'refresh': refreshed.data['refresh']}, format='json').status_code, 204)
        self.client.credentials()
        self.assertEqual(self.client.post('/api/auth/refresh/', {'refresh': refreshed.data['refresh']}, format='json').status_code, 401)

    def test_status_public(self):
        self.assertEqual(self.client.get('/api/status/').status_code, 200)

    def test_account_settings(self):
        self.register()
        user = get_user_model().objects.get(username=self.data['username'])
        self.client.force_authenticate(user=user)
        response = self.client.patch('/api/auth/profile/', {'first_name': 'Updated', 'username': 'other'}, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['first_name'], 'Updated')
        self.assertEqual(response.data['username'], self.data['username'])
        self.assertEqual(self.client.post('/api/auth/password/', {'current_password': 'wrong', 'new_password': 'New!VioletRiver48'}, format='json').status_code, 400)
        self.assertEqual(self.client.post('/api/auth/password/', {'current_password': self.data['password'], 'new_password': 'New!VioletRiver48'}, format='json').status_code, 204)
        user.refresh_from_db()
        self.assertTrue(user.check_password('New!VioletRiver48'))
