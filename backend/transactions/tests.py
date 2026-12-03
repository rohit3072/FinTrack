from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.test import TestCase
from .models import Transaction

class TransactionModelTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username='finance_test')
        self.other = get_user_model().objects.create_user(username='other_test')

    def make(self, **kwargs):
        values = dict(user=self.user, title='Salary', type='income', amount=Decimal('1000.25'), category='Salary')
        values.update(kwargs)
        return Transaction(**values)

    def test_decimal_storage(self):
        item = self.make()
        item.full_clean()
        item.save()
        item.refresh_from_db()
        self.assertEqual(item.amount, Decimal('1000.25'))

    def test_nonpositive_amount(self):
        for amount in [Decimal('0'), Decimal('-1')]:
            with self.assertRaises(ValidationError):
                self.make(amount=amount).full_clean()
            with self.assertRaises(IntegrityError), transaction.atomic():
                self.make(amount=amount).save()

    def test_invalid_type(self):
        with self.assertRaises(ValidationError):
            self.make(type='invalid').full_clean()
        with self.assertRaises(IntegrityError), transaction.atomic():
            self.make(type='invalid').save()

    def test_ownership(self):
        self.make().save()
        self.make(user=self.other).save()
        self.assertEqual(self.user.transactions.count(), 1)
        self.assertEqual(self.other.transactions.count(), 1)
        self.user.delete()
        self.assertEqual(Transaction.objects.count(), 1)
