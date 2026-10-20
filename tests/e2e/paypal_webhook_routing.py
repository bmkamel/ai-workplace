"""Local HTTP ingress regression; unsigned probes cannot invoke PayPal or billing writes."""
import urllib.error
import urllib.request

URL = "http://localhost:8080/api/public/webhooks/paypal"
NAMES = ["paypal-auth-algo", "paypal-cert-url", "paypal-transmission-id", "paypal-transmission-sig", "paypal-transmission-time"]


def probe(method, headers=None):
    request = urllib.request.Request(URL, method=method, headers=headers or {}, data=b"{}" if method == "POST" else None)
    try:
        response = urllib.request.urlopen(request, timeout=30)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        return response.status, response.headers, response.read()


for method in ["GET", "HEAD"]:
    status, headers, body = probe(method)
    assert status == 405, (method, status)
    assert headers.get("Allow") == "POST"
    assert headers.get("Cache-Control") == "no-store"
    assert b"<html" not in body.lower()
    if method == "HEAD":
        assert body == b""
    print(method, "405; Allow: POST; no HTML")

for missing in [None, *NAMES]:
    # Always omit at least one signature header, preventing any external verification.
    headers = {} if missing is None else {name: "local-test" for name in NAMES if name != missing}
    status, response_headers, body = probe("POST", headers)
    assert status == 401, (missing, status)
    assert "text/plain" in response_headers.get("Content-Type", "")
    assert body == b"Invalid signature"
    print("POST 401; missing", missing or "all signature headers")

print("8 local HTTP routing checks passed; no valid signature, payment or external PayPal call.")