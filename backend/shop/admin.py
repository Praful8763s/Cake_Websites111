from django.contrib import admin

from .models import Cake, CustomerAccount, Order, OrderItem, OrderTimelineEvent

admin.site.register(CustomerAccount)
admin.site.register(Cake)
admin.site.register(Order)
admin.site.register(OrderItem)
admin.site.register(OrderTimelineEvent)
