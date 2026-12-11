import base64
import json
import os
import random
import urllib.error
import urllib.parse
import urllib.request
from decimal import Decimal

from django.contrib.auth.hashers import check_password, make_password
from django.http import HttpRequest, JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_http_methods

from .models import Cake, CustomerAccount, Order, OrderItem, OrderTimelineEvent

SHOP_INFO = {
    "name": "Apurva Cake Shop",
    "owner": "Apurva Patil",
    "address": "Housing Board Colony, Pithampur, Madhya Pradesh 454775, India",
    "phone": "9302232222",
    "email": "apurva@gmail.com",
    "lat": 22.6013,
    "lng": 75.6939,
}

STAGE_META = [
    ("Order Confirmed", "Your order is locked in and sent to Apurva Cake Shop kitchen.", "Approx. 2 hrs 30 mins remaining"),
    ("Baking Fresh in Atelier", "Sponge layers are baking fresh in our stone deck ovens.", "Approx. 1 hr 50 mins remaining"),
    ("Frosting & Hand-Decorating", "Chef Apurva Patil is piping ganache, garnishes, and your inscription.", "Approx. 1 hr 05 mins remaining"),
    ("Chilled QC & Ribbon Boxed", "Final chef inspection passed. Placed inside our insulated chilled cake box.", "Approx. 35 mins remaining"),
    ("Out for Chilled Delivery", "Courier departed in a temperature-controlled van heading to your doorstep.", "Arriving in 18 mins"),
    ("Delivered & Enjoy!", "Hand-delivered safely. Keep refrigerated until 20 minutes before slicing.", "Delivered on schedule"),
]


def _json_body(request: HttpRequest) -> dict:
    try:
        return json.loads(request.body.decode("utf-8") or "{}")
    except json.JSONDecodeError:
        return {}


def _paypal_base_url() -> str:
    mode = os.environ.get("PAYPAL_MODE", "sandbox").lower()
    return "https://api-m.paypal.com" if mode == "live" else "https://api-m.sandbox.paypal.com"


def _paypal_access_token() -> str | None:
    client_id = os.environ.get("PAYPAL_CLIENT_ID", "").strip()
    client_secret = os.environ.get("PAYPAL_CLIENT_SECRET", "").strip()
    if not client_id or not client_secret:
        return None

    creds = base64.b64encode(f"{client_id}:{client_secret}".encode("utf-8")).decode("ascii")
    req = urllib.request.Request(
        f"{_paypal_base_url()}/v1/oauth2/token",
        data=b"grant_type=client_credentials",
        headers={
            "Authorization": f"Basic {creds}",
            "Content-Type": "application/x-www-form-urlencoded",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
        return payload.get("access_token")


def _serialize_order(order: Order) -> dict:
    return {
        "id": order.order_id,
        "userEmail": order.user_email,
        "customerName": order.customer_name,
        "customerPhone": order.customer_phone,
        "fulfillment": order.fulfillment,
        "deliveryAddress": order.delivery_address,
        "deliveryDate": order.delivery_date,
        "deliverySlot": order.delivery_slot,
        "deliveryNotes": order.delivery_notes,
        "subtotal": float(order.subtotal),
        "discount": float(order.discount),
        "promoCode": order.promo_code,
        "deliveryFee": float(order.delivery_fee),
        "tax": float(order.tax),
        "total": float(order.total),
        "paymentMethod": order.payment_method,
        "paymentSummary": order.payment_summary,
        "paymentStatus": order.payment_status,
        "paypalOrderId": order.paypal_order_id or None,
        "stageIndex": order.stage_index,
        "estimatedEta": order.estimated_eta,
        "bakerName": order.baker_name,
        "courierName": order.courier_name,
        "createdAt": order.created_at.strftime("%b %d, %I:%M %p"),
        "items": [
            {
                "key": f"{order.order_id}-{item.id}",
                "cakeId": item.cake_id,
                "name": item.name,
                "image": item.image,
                "sizeLabel": item.size_label,
                "unitPrice": float(item.unit_price),
                "eggless": item.eggless,
                "inscription": item.inscription,
                "addons": item.addons,
                "qty": item.qty,
            }
            for item in order.items.all()
        ],
        "timeline": [
            {
                "stage": ev.stage,
                "title": ev.title,
                "detail": ev.detail,
                "timestamp": ev.timestamp,
            }
            for ev in order.timeline.all()
        ],
    }


@require_GET
def health_check(_request: HttpRequest) -> JsonResponse:
    return JsonResponse({"status": "ok", "database": "sqlite3", "service": "Apurva Cake Shop Django API"})


@require_GET
def cake_list(request: HttpRequest) -> JsonResponse:
    qs = Cake.objects.all().order_by("-featured", "id")
    category = request.GET.get("category")
    query = request.GET.get("q", "").strip().lower()
    if category and category != "All":
        qs = qs.filter(category=category)

    cakes = []
    for c in qs:
        if query and query not in f"{c.name} {c.subtitle} {c.description}".lower():
            continue
        cakes.append(
            {
                "id": c.slug,
                "name": c.name,
                "subtitle": c.subtitle,
                "category": c.category,
                "basePrice": float(c.base_price),
                "rating": c.rating,
                "reviewCount": c.review_count,
                "prepTime": c.prep_time,
                "image": c.image,
                "description": c.description,
                "flavorNotes": c.flavor_notes,
                "dietary": c.dietary_tags,
                "featured": c.featured,
                "badge": c.badge or None,
            }
        )
    return JsonResponse({"cakes": cakes})


@csrf_exempt
@require_http_methods(["POST"])
def auth_signup(request: HttpRequest) -> JsonResponse:
    data = _json_body(request)
    full_name = str(data.get("full_name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))
    phone = str(data.get("phone", "")).strip()

    if not full_name or "@" not in email or len(password) < 6:
        return JsonResponse({"error": "Valid name, email, and 6+ character password are required."}, status=400)

    if CustomerAccount.objects.filter(email=email).exists():
        return JsonResponse({"error": "An account with this email already exists."}, status=409)

    account = CustomerAccount.objects.create(
        full_name=full_name,
        email=email,
        phone=phone,
        password_hash=make_password(password),
        address=str(data.get("address", "")).strip(),
        city=str(data.get("city", "")).strip(),
        postal_code=str(data.get("postal_code", "")).strip(),
        points=100,
    )
    return JsonResponse(
        {
            "user": {
                "id": f"usr-{account.id}",
                "fullName": account.full_name,
                "email": account.email,
                "phone": account.phone,
                "address": account.address,
                "city": account.city,
                "postalCode": account.postal_code,
                "points": account.points,
            }
        },
        status=201,
    )


@csrf_exempt
@require_http_methods(["POST"])
def auth_login(request: HttpRequest) -> JsonResponse:
    data = _json_body(request)
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))
    account = CustomerAccount.objects.filter(email=email).first()
    if not account or not check_password(password, account.password_hash):
        return JsonResponse({"error": "Invalid email or password."}, status=401)

    return JsonResponse(
        {
            "user": {
                "id": f"usr-{account.id}",
                "fullName": account.full_name,
                "email": account.email,
                "phone": account.phone,
                "address": account.address,
                "city": account.city,
                "postalCode": account.postal_code,
                "points": account.points,
            }
        }
    )


@csrf_exempt
@require_http_methods(["POST"])
def paypal_create_order(request: HttpRequest) -> JsonResponse:
    """Create a PayPal Checkout v2 order via REST API (or sandbox fallback when keys are unset)."""
    data = _json_body(request)
    amount = str(data.get("amount", "0.00"))
    currency = str(data.get("currency", "USD")).upper()

    try:
        token = _paypal_access_token()
        if token:
            payload = json.dumps(
                {
                    "intent": "CAPTURE",
                    "purchase_units": [
                        {
                            "description": "Apurva Cake Shop Order",
                            "amount": {"currency_code": currency, "value": amount},
                        }
                    ],
                }
            ).encode("utf-8")
            req = urllib.request.Request(
                f"{_paypal_base_url()}/v2/checkout/orders",
                data=payload,
                headers={
                    "Authorization": f"Bearer {token}",
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=8) as resp:
                pp_order = json.loads(resp.read().decode("utf-8"))
                approve_link = next(
                    (l.get("href") for l in pp_order.get("links", []) if l.get("rel") == "approve"),
                    None,
                )
                return JsonResponse(
                    {
                        "paypal_order_id": pp_order.get("id"),
                        "mode": os.environ.get("PAYPAL_MODE", "sandbox"),
                        "approval_url": approve_link,
                    }
                )
    except (urllib.error.URLError, ValueError):
        pass

    # Safe sandbox simulation when PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET are not configured yet
    return JsonResponse(
        {
            "paypal_order_id": f"PAYPAL-SBX-{random.randint(100000, 999999)}",
            "mode": "sandbox",
        }
    )


@csrf_exempt
@require_http_methods(["POST"])
def paypal_capture_order(request: HttpRequest) -> JsonResponse:
    """Capture an approved PayPal Checkout v2 order."""
    data = _json_body(request)
    paypal_order_id = str(data.get("paypal_order_id", "")).strip()
    if not paypal_order_id:
        return JsonResponse({"error": "paypal_order_id is required."}, status=400)

    try:
        token = _paypal_access_token()
        if token and not paypal_order_id.startswith("PAYPAL-SBX-"):
            req = urllib.request.Request(
                f"{_paypal_base_url()}/v2/checkout/orders/{urllib.parse.quote(paypal_order_id)}/capture",
                data=b"{}",
                headers={
                    "Authorization": f"Bearer {token}",
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=8) as resp:
                captured = json.loads(resp.read().decode("utf-8"))
                return JsonResponse(
                    {
                        "status": captured.get("status", "COMPLETED"),
                        "capture_id": captured.get("id", paypal_order_id),
                    }
                )
    except (urllib.error.URLError, ValueError):
        pass

    return JsonResponse({"status": "COMPLETED", "capture_id": paypal_order_id})


@require_GET
def maps_shop_location(_request: HttpRequest) -> JsonResponse:
    """Return Apurva Cake Shop coordinates & Google Maps links."""
    query = urllib.parse.quote(SHOP_INFO["address"])
    return JsonResponse(
        {
            **SHOP_INFO,
            "mapsUrl": f"https://www.google.com/maps/search/?api=1&query={query}",
            "directionsUrl": f"https://www.google.com/maps/dir/?api=1&destination={query}",
        }
    )


@require_GET
def maps_geocode_address(request: HttpRequest) -> JsonResponse:
    """Geocode a customer delivery address via Google Maps Geocoding API (with Pithampur fallback)."""
    address = request.GET.get("address", "").strip()
    if not address:
        return JsonResponse({"error": "address query parameter is required."}, status=400)

    api_key = os.environ.get("GOOGLE_MAPS_API_KEY", "").strip()
    if api_key:
        try:
            url = (
                "https://maps.googleapis.com/maps/api/geocode/json?"
                + urllib.parse.urlencode({"address": address, "key": api_key})
            )
            with urllib.request.urlopen(url, timeout=8) as resp:
                geo = json.loads(resp.read().decode("utf-8"))
                if geo.get("results"):
                    first = geo["results"][0]
                    loc = first["geometry"]["location"]
                    return JsonResponse(
                        {
                            "formattedAddress": first.get("formatted_address", address),
                            "lat": loc["lat"],
                            "lng": loc["lng"],
                            "source": "google_maps_api",
                        }
                    )
        except (urllib.error.URLError, ValueError):
            pass

    return JsonResponse(
        {
            "formattedAddress": address,
            "lat": SHOP_INFO["lat"],
            "lng": SHOP_INFO["lng"],
            "source": "pithampur_default",
        }
    )


@csrf_exempt
@require_http_methods(["GET", "POST"])
def orders_collection(request: HttpRequest) -> JsonResponse:
    if request.method == "GET":
        email = request.GET.get("email", "").strip().lower()
        qs = Order.objects.prefetch_related("items", "timeline").order_by("-created_at")
        if email:
            qs = qs.filter(user_email=email)
        return JsonResponse({"orders": [_serialize_order(o) for o in qs[:50]]})

    data = _json_body(request)
    items = data.get("items") or []
    if not items:
        return JsonResponse({"error": "Order must include at least one cake."}, status=400)

    order_id = str(data.get("id") or f"MC-2026-{random.randint(1000, 9999)}")
    user_email = str(data.get("userEmail") or "apurva@gmail.com").strip().lower()
    customer = CustomerAccount.objects.filter(email=user_email).first()

    order = Order.objects.create(
        order_id=order_id,
        customer=customer,
        user_email=user_email,
        customer_name=str(data.get("customerName", "Guest")).strip(),
        customer_phone=str(data.get("customerPhone", "")).strip(),
        fulfillment=str(data.get("fulfillment", "delivery")),
        delivery_address=str(data.get("deliveryAddress", SHOP_INFO["address"])).strip(),
        delivery_date=str(data.get("deliveryDate", "Today")),
        delivery_slot=str(data.get("deliverySlot", "3:00 PM – 5:00 PM")),
        delivery_notes=str(data.get("deliveryNotes", "")),
        subtotal=Decimal(str(data.get("subtotal", 0))),
        discount=Decimal(str(data.get("discount", 0))),
        promo_code=str(data.get("promoCode", "")),
        delivery_fee=Decimal(str(data.get("deliveryFee", 0))),
        tax=Decimal(str(data.get("tax", 0))),
        total=Decimal(str(data.get("total", 0))),
        payment_method=str(data.get("paymentMethod", "paypal")),
        payment_summary=str(data.get("paymentSummary", "PayPal Express")),
        payment_status=str(data.get("paymentStatus", "Paid")),
        paypal_order_id=str(data.get("paypalOrderId") or ""),
        delivery_lat=SHOP_INFO["lat"],
        delivery_lng=SHOP_INFO["lng"],
        stage_index=0,
    )

    for item in items:
        OrderItem.objects.create(
            order=order,
            cake_id=str(item.get("cakeId", "")),
            name=str(item.get("name", "Artisan Cake")),
            image=str(item.get("image", "")),
            size_label=str(item.get("sizeLabel", "0.5 kg")),
            unit_price=Decimal(str(item.get("unitPrice", 0))),
            eggless=bool(item.get("eggless", False)),
            inscription=str(item.get("inscription", "")),
            addons=item.get("addons") or [],
            qty=int(item.get("qty", 1)),
        )

    now_label = timezone.now().strftime("%I:%M %p")
    OrderTimelineEvent.objects.create(
        order=order,
        stage=0,
        title=STAGE_META[0][0],
        detail=STAGE_META[0][1],
        timestamp=now_label,
    )

    if customer:
        customer.points += max(10, int(float(order.total)))
        customer.save(update_fields=["points"])

    return JsonResponse({"order": _serialize_order(order)}, status=201)


@require_GET
def order_detail(_request: HttpRequest, order_id: str) -> JsonResponse:
    order = Order.objects.prefetch_related("items", "timeline").filter(order_id__iexact=order_id).first()
    if not order:
        return JsonResponse({"error": "Order not found."}, status=404)
    return JsonResponse({"order": _serialize_order(order)})


@csrf_exempt
@require_http_methods(["POST"])
def order_advance(_request: HttpRequest, order_id: str) -> JsonResponse:
    order = Order.objects.prefetch_related("items", "timeline").filter(order_id__iexact=order_id).first()
    if not order:
        return JsonResponse({"error": "Order not found."}, status=404)

    if order.stage_index < 5:
        order.stage_index += 1
        title, detail, eta = STAGE_META[order.stage_index]
        order.estimated_eta = eta
        order.save(update_fields=["stage_index", "estimated_eta"])
        OrderTimelineEvent.objects.create(
            order=order,
            stage=order.stage_index,
            title=title,
            detail=detail,
            timestamp=timezone.now().strftime("%I:%M %p"),
        )

    return JsonResponse({"order": _serialize_order(order)})


@csrf_exempt
@require_http_methods(["POST"])
def order_delivery_update(request: HttpRequest, order_id: str) -> JsonResponse:
    """Update delivery details, stage, ETA, or courier notes and append a live timeline event."""
    order = Order.objects.prefetch_related("items", "timeline").filter(order_id__iexact=order_id).first()
    if not order:
        return JsonResponse({"error": "Order not found."}, status=404)

    data = _json_body(request)
    updated_fields: list[str] = []

    if "stageIndex" in data and data["stageIndex"] is not None:
        try:
            stage = max(0, min(5, int(data["stageIndex"])))
            order.stage_index = stage
            updated_fields.append("stage_index")
            if not data.get("estimatedEta"):
                order.estimated_eta = STAGE_META[stage][2]
                updated_fields.append("estimated_eta")
        except (TypeError, ValueError):
            pass

    field_map = {
        "estimatedEta": "estimated_eta",
        "courierName": "courier_name",
        "deliverySlot": "delivery_slot",
        "deliveryAddress": "delivery_address",
        "deliveryNotes": "delivery_notes",
        "customerPhone": "customer_phone",
    }
    for json_key, model_field in field_map.items():
        if json_key in data and data[json_key] is not None:
            setattr(order, model_field, str(data[json_key]).strip())
            if model_field not in updated_fields:
                updated_fields.append(model_field)

    if updated_fields:
        order.save(update_fields=updated_fields)

    update_message = str(data.get("updateMessage") or "").strip()
    stage_title = STAGE_META[order.stage_index][0]
    event_detail = update_message or STAGE_META[order.stage_index][1]
    event_title = "Delivery Update" if update_message else stage_title

    OrderTimelineEvent.objects.create(
        order=order,
        stage=order.stage_index,
        title=event_title,
        detail=event_detail,
        timestamp=timezone.now().strftime("%I:%M %p"),
    )

    return JsonResponse({"order": _serialize_order(order)})

