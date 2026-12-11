from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.health_check, name="api-health"),
    path("cakes/", views.cake_list, name="api-cakes"),
    path("auth/signup/", views.auth_signup, name="api-signup"),
    path("auth/login/", views.auth_login, name="api-login"),
    path("payments/paypal/create-order/", views.paypal_create_order, name="api-paypal-create"),
    path("payments/paypal/capture-order/", views.paypal_capture_order, name="api-paypal-capture"),
    path("maps/shop-location/", views.maps_shop_location, name="api-maps-shop"),
    path("maps/geocode/", views.maps_geocode_address, name="api-maps-geocode"),
    path("orders/", views.orders_collection, name="api-orders"),
    path("orders/<str:order_id>/", views.order_detail, name="api-order-detail"),
    path("orders/<str:order_id>/advance/", views.order_advance, name="api-order-advance"),
    path("orders/<str:order_id>/delivery-update/", views.order_delivery_update, name="api-order-delivery-update"),
]
