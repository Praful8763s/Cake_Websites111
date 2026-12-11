from django.db import models


class CustomerAccount(models.Model):
    full_name = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=32, blank=True)
    password_hash = models.CharField(max_length=256)
    address = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=80, blank=True)
    postal_code = models.CharField(max_length=24, blank=True)
    points = models.PositiveIntegerField(default=50)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"{self.full_name} <{self.email}>"


class Cake(models.Model):
    slug = models.SlugField(unique=True, max_length=100)
    name = models.CharField(max_length=150)
    subtitle = models.CharField(max_length=220)
    category = models.CharField(max_length=64)
    base_price = models.DecimalField(max_digits=8, decimal_places=2)
    rating = models.FloatField(default=4.9)
    review_count = models.PositiveIntegerField(default=0)
    prep_time = models.CharField(max_length=64)
    image = models.CharField(max_length=255)
    description = models.TextField()
    flavor_notes = models.JSONField(default=list)
    dietary_tags = models.JSONField(default=list)
    featured = models.BooleanField(default=False)
    badge = models.CharField(max_length=64, blank=True)

    def __str__(self) -> str:
        return self.name


class Order(models.Model):
    order_id = models.CharField(max_length=32, unique=True)
    customer = models.ForeignKey(
        CustomerAccount,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="orders",
    )
    user_email = models.EmailField()
    customer_name = models.CharField(max_length=120)
    customer_phone = models.CharField(max_length=32)
    fulfillment = models.CharField(max_length=20, default="delivery")
    delivery_address = models.CharField(max_length=255)
    delivery_date = models.CharField(max_length=40)
    delivery_slot = models.CharField(max_length=64)
    delivery_notes = models.TextField(blank=True)
    subtotal = models.DecimalField(max_digits=9, decimal_places=2)
    discount = models.DecimalField(max_digits=9, decimal_places=2, default=0)
    promo_code = models.CharField(max_length=32, blank=True)
    delivery_fee = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=9, decimal_places=2)
    payment_method = models.CharField(max_length=20)
    payment_summary = models.CharField(max_length=120)
    payment_status = models.CharField(max_length=32, default="Paid")
    paypal_order_id = models.CharField(max_length=80, blank=True)
    delivery_lat = models.FloatField(null=True, blank=True)
    delivery_lng = models.FloatField(null=True, blank=True)
    stage_index = models.PositiveSmallIntegerField(default=0)
    estimated_eta = models.CharField(max_length=80, default="Approx. 2 hrs 30 mins remaining")
    baker_name = models.CharField(max_length=80, default="Chef Apurva Patil")
    courier_name = models.CharField(max_length=80, default="Rohan S. · Chilled Van #04")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"{self.order_id} ({self.customer_name})"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    cake_id = models.CharField(max_length=100)
    name = models.CharField(max_length=150)
    image = models.CharField(max_length=255)
    size_label = models.CharField(max_length=64)
    unit_price = models.DecimalField(max_digits=8, decimal_places=2)
    eggless = models.BooleanField(default=False)
    inscription = models.CharField(max_length=80, blank=True)
    addons = models.JSONField(default=list)
    qty = models.PositiveIntegerField(default=1)


class OrderTimelineEvent(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="timeline")
    stage = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=120)
    detail = models.TextField()
    timestamp = models.CharField(max_length=40)

    class Meta:
        ordering = ["stage", "id"]
