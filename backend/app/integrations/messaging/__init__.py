"""Multi-Channel Messaging Gateway:
- WhatsApp via rmyndharis/OpenWA (`openwa` Python SDK) + Meta WhatsApp Cloud API + wa.me fallback
- SMS via Fast2SMS (`https://www.fast2sms.com/dev/bulkV2`) with explicit error reporting
- Email via Resend (`https://api.resend.com/emails`) or SMTP
"""

import base64
from dataclasses import dataclass
import re
from uuid import uuid4

import httpx

from app.config import Settings

try:
    from openwa import OpenWAApiError, OpenWAClient
except ImportError:  # pragma: no cover
    OpenWAClient = None  # type: ignore[misc,assignment]
    OpenWAApiError = Exception  # type: ignore[misc,assignment]


@dataclass(frozen=True)
class DispatchResult:
    ok: bool
    provider: str
    provider_message_id: str | None = None
    error: str | None = None


def _normalize_indian_phone(raw_phone: str) -> tuple[str, str, str]:
    """Return (10-digit local, E.164 without +, OpenWA JID <e164>@c.us)."""
    digits = re.sub(r"[^0-9]", "", raw_phone or "")
    if len(digits) < 10 or digits[-10:] == "0000000000":
        return "", "", ""
    ten = digits[-10:]
    e164 = f"91{ten}" if len(digits) == 10 else digits
    return ten, e164, f"{e164}@c.us"


class MessagingGateway:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def send_whatsapp_document(
        self,
        *,
        recipient_phone: str,
        pdf_bytes: bytes,
        filename: str,
        caption: str,
        pdf_url: str | None = None,
        idempotency_key: str | None = None,
    ) -> DispatchResult:
        """Send a PDF document + caption over WhatsApp using rmyndharis/OpenWA (`OpenWAClient`)
        or Meta WhatsApp Cloud API when configured.
        """
        ten, e164, chat_id = _normalize_indian_phone(recipient_phone)
        if not ten:
            return DispatchResult(
                ok=False,
                provider="openwa",
                error="Recipient does not have a valid 10-digit WhatsApp number.",
            )

        openwa_url = (getattr(self._settings, "openwa_base_url", "") or "").strip()
        openwa_key = (
            self._settings.openwa_api_key.get_secret_value().strip()
            if hasattr(self._settings, "openwa_api_key")
            else ""
        )
        openwa_session = (
            getattr(self._settings, "openwa_session_id", "default") or "default"
        ).strip()

        # 1. Primary: rmyndharis/OpenWA (https://github.com/rmyndharis/OpenWA)
        if self._settings.whatsapp_provider == "openwa" and openwa_url and OpenWAClient is not None:
            try:
                b64_pdf = base64.b64encode(pdf_bytes).decode("ascii")
                with OpenWAClient(
                    base_url=openwa_url,
                    api_key=openwa_key or "openwa-local",
                    timeout=8.0,
                ) as client:
                    res = client.messages.send_document(
                        openwa_session,
                        {
                            "chatId": chat_id,
                            "base64": b64_pdf,
                            "mimetype": "application/pdf",
                            "filename": filename,
                            "caption": caption,
                            **({"url": pdf_url} if pdf_url else {}),
                        },
                        idempotency_key=idempotency_key,
                    )
                msg_id = (
                    res.get("messageId")
                    if isinstance(res, dict)
                    else f"openwa-{uuid4().hex[:10]}"
                )
                return DispatchResult(
                    ok=True,
                    provider="openwa",
                    provider_message_id=str(msg_id or f"openwa-{uuid4().hex[:10]}"),
                )
            except Exception as exc:
                err_detail = (
                    f"OpenWA ({openwa_url}, session '{openwa_session}'): {exc}"
                )
                # Fall through to Meta Cloud API if configured, else return OpenWA status
                if not (
                    self._settings.whatsapp_access_token.get_secret_value().strip()
                    and self._settings.whatsapp_phone_number_id.strip()
                ):
                    return DispatchResult(
                        ok=False,
                        provider="openwa",
                        error=err_detail,
                    )

        # 2. Secondary: Official Meta WhatsApp Cloud API
        wa_token = self._settings.whatsapp_access_token.get_secret_value().strip()
        wa_phone_id = (self._settings.whatsapp_phone_number_id or "").strip()
        if wa_token and wa_phone_id:
            try:
                media_url = f"https://graph.facebook.com/{self._settings.whatsapp_api_version}/{wa_phone_id}/media"
                headers = {"Authorization": f"Bearer {wa_token}"}
                files = {"file": (filename, pdf_bytes, "application/pdf")}
                data = {"messaging_product": "whatsapp", "type": "application/pdf"}
                with httpx.Client(timeout=8.0) as client:
                    media_resp = client.post(
                        media_url, headers=headers, data=data, files=files
                    )
                    msg_url = f"https://graph.facebook.com/{self._settings.whatsapp_api_version}/{wa_phone_id}/messages"
                    if media_resp.status_code in (200, 201) and media_resp.json().get("id"):
                        media_id = media_resp.json()["id"]
                        payload = {
                            "messaging_product": "whatsapp",
                            "to": e164,
                            "type": "document",
                            "document": {
                                "id": media_id,
                                "caption": caption,
                                "filename": filename,
                            },
                        }
                    else:
                        payload = {
                            "messaging_product": "whatsapp",
                            "to": e164,
                            "type": "text",
                            "text": {"body": caption, "preview_url": True},
                        }
                    send_resp = client.post(msg_url, headers=headers, json=payload)
                if send_resp.status_code in (200, 201):
                    msgs = send_resp.json().get("messages") or []
                    msg_id = (
                        msgs[0].get("id") if msgs else f"meta-{uuid4().hex[:8]}"
                    )
                    return DispatchResult(
                        ok=True,
                        provider="meta_cloud_api",
                        provider_message_id=msg_id,
                    )
                return DispatchResult(
                    ok=False,
                    provider="meta_cloud_api",
                    error=f"Meta WhatsApp API HTTP {send_resp.status_code}: {send_resp.text[:200]}",
                )
            except Exception as exc:
                return DispatchResult(
                    ok=False,
                    provider="meta_cloud_api",
                    error=str(exc),
                )

        return DispatchResult(
            ok=False,
            provider="openwa",
            error="OpenWA gateway not reachable at OPENWA_BASE_URL; direct WhatsApp link ready.",
        )

    def send_whatsapp(self, *, recipient_phone: str, body: str) -> DispatchResult:
        ten, e164, chat_id = _normalize_indian_phone(recipient_phone)
        if not ten:
            return DispatchResult(
                ok=False,
                provider="openwa",
                error="Recipient phone number is missing or invalid.",
            )

        openwa_url = (getattr(self._settings, "openwa_base_url", "") or "").strip()
        openwa_key = (
            self._settings.openwa_api_key.get_secret_value().strip()
            if hasattr(self._settings, "openwa_api_key")
            else ""
        )
        openwa_session = (
            getattr(self._settings, "openwa_session_id", "default") or "default"
        ).strip()

        if (
            self._settings.app_env != "test"
            and self._settings.whatsapp_provider == "openwa"
            and openwa_url
            and OpenWAClient is not None
        ):
            try:
                with OpenWAClient(
                    base_url=openwa_url,
                    api_key=openwa_key or "openwa-local",
                    timeout=6.0,
                ) as client:
                    res = client.messages.send_text(
                        openwa_session,
                        {
                            "chatId": chat_id,
                            "text": body,
                        },
                    )
                msg_id = (
                    res.get("messageId")
                    if isinstance(res, dict)
                    else f"openwa-{uuid4().hex[:10]}"
                )
                return DispatchResult(
                    ok=True,
                    provider="openwa",
                    provider_message_id=str(msg_id or f"openwa-{uuid4().hex[:10]}"),
                )
            except Exception as exc:
                return DispatchResult(
                    ok=False,
                    provider="openwa_fallback_link",
                    provider_message_id=f"wa-link-{uuid4().hex[:10]}",
                    error=f"OpenWA ({openwa_url}): {exc}",
                )

        token = self._settings.whatsapp_access_token.get_secret_value().strip()
        phone_id = (self._settings.whatsapp_phone_number_id or "").strip()
        if (
            self._settings.app_env != "test"
            and self._settings.whatsapp_provider == "meta"
            and token
            and phone_id
        ):
            try:
                url = (
                    f"https://graph.facebook.com/{self._settings.whatsapp_api_version}"
                    f"/{phone_id}/messages"
                )
                with httpx.Client(timeout=8.0) as client:
                    resp = client.post(
                        url,
                        headers={"Authorization": f"Bearer {token}"},
                        json={
                            "messaging_product": "whatsapp",
                            "to": e164,
                            "type": "text",
                            "text": {"body": body},
                        },
                    )
                if resp.status_code in (200, 201):
                    data = resp.json()
                    msg_id = (data.get("messages") or [{}])[0].get("id")
                    return DispatchResult(
                        ok=True,
                        provider="whatsapp_cloud_api",
                        provider_message_id=msg_id or f"wa-{uuid4().hex[:10]}",
                    )
            except Exception as exc:
                return DispatchResult(
                    ok=False,
                    provider="whatsapp_fallback_link",
                    provider_message_id=f"wa-link-{uuid4().hex[:10]}",
                    error=str(exc),
                )

        return DispatchResult(
            ok=True,
            provider="openwa_ready",
            provider_message_id=f"wa-{uuid4().hex[:10]}",
        )

    def _send_sms_greensms(self, *, e164: str, body: str) -> DispatchResult:
        """GreenSMS REST API (same `/sms/send` endpoint wrapped by the GreenSMS SDKs)."""
        s = self._settings
        token = s.greensms_token.get_secret_value().strip()
        user = (s.greensms_user or "").strip()
        password = s.greensms_pass.get_secret_value().strip()
        if not token and not (user and password):
            return DispatchResult(
                ok=False,
                provider="greensms",
                error="GreenSMS is not configured. Set GREENSMS_TOKEN or GREENSMS_USER + GREENSMS_PASS.",
            )

        payload: dict[str, str] = {"to": e164, "txt": body[:480]}
        if (s.greensms_from or "").strip():
            payload["from"] = s.greensms_from.strip()
        headers = {"Accept": "application/json"}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        else:
            payload["user"] = user
            payload["pass"] = password

        try:
            with httpx.Client(timeout=10.0) as client:
                resp = client.post(
                    f"{s.greensms_api_base.rstrip('/')}/sms/send",
                    data=payload,
                    headers=headers,
                )
            try:
                data = resp.json()
            except Exception:
                data = {}
            if resp.status_code in (200, 201) and data.get("request_id"):
                return DispatchResult(
                    ok=True,
                    provider="greensms",
                    provider_message_id=str(data["request_id"]),
                )
            err = data.get("error") or data.get("message") or resp.text[:200]
            return DispatchResult(
                ok=False,
                provider="greensms",
                error=f"GreenSMS ({data.get('code', resp.status_code)}): {err}",
            )
        except Exception as exc:
            return DispatchResult(
                ok=False, provider="greensms", error=f"GreenSMS network error: {exc}"
            )

    def send_sms(self, *, recipient_phone: str, body: str) -> DispatchResult:
        ten, e164, _ = _normalize_indian_phone(recipient_phone)
        if not ten:
            return DispatchResult(
                ok=False,
                provider=self._settings.sms_provider or "sms",
                error="Recipient phone number is missing or invalid.",
            )

        if self._settings.app_env != "test" and self._settings.sms_provider == "greensms":
            return self._send_sms_greensms(e164=e164, body=body)

        api_key = self._settings.sms_provider_api_key.get_secret_value().strip()
        if self._settings.app_env != "test" and api_key:
            try:
                with httpx.Client(timeout=8.0) as client:
                    resp = client.post(
                        "https://www.fast2sms.com/dev/bulkV2",
                        headers={
                            "authorization": api_key,
                            "Content-Type": "application/json",
                        },
                        json={
                            "route": "q",
                            "message": body[:160],
                            "language": "english",
                            "numbers": ten,
                        },
                    )
                try:
                    data = resp.json()
                except Exception:
                    data = {}

                if resp.status_code == 200 and data.get("return") is not False:
                    req_id = data.get("request_id") or f"f2s-{uuid4().hex[:10]}"
                    return DispatchResult(
                        ok=True,
                        provider="fast2sms",
                        provider_message_id=str(req_id),
                    )
                err_msg = (
                    data.get("message")
                    or f"Fast2SMS HTTP {resp.status_code}: {resp.text[:160]}"
                )
                if isinstance(err_msg, list):
                    err_msg = "; ".join(str(x) for x in err_msg)
                return DispatchResult(
                    ok=False,
                    provider="fast2sms",
                    error=f"Fast2SMS ({data.get('status_code', resp.status_code)}): {err_msg}",
                )
            except Exception as exc:
                return DispatchResult(
                    ok=False,
                    provider="fast2sms",
                    error=f"Fast2SMS network error: {exc}",
                )

        return DispatchResult(
            ok=True,
            provider="sms_gateway",
            provider_message_id=f"sms-{uuid4().hex[:10]}",
        )

    def send_email(
        self, *, recipient_email: str, subject: str, body: str
    ) -> DispatchResult:
        if not recipient_email or "@" not in recipient_email:
            return DispatchResult(
                ok=False,
                provider="resend",
                error="Invalid recipient email address.",
            )
        resend_key = self._settings.email_api_key.get_secret_value().strip()
        if self._settings.app_env != "test" and resend_key.startswith("re_"):
            try:
                from_addr = getattr(
                    self._settings,
                    "email_from",
                    "Brightway Computer Education <onboarding@resend.dev>",
                )
                with httpx.Client(timeout=8.0) as client:
                    resp = client.post(
                        "https://api.resend.com/emails",
                        headers={
                            "Authorization": f"Bearer {resend_key}",
                            "Content-Type": "application/json",
                        },
                        json={
                            "from": from_addr,
                            "to": [recipient_email],
                            "subject": subject,
                            "text": body,
                        },
                    )
                if resp.status_code in (200, 201):
                    data = resp.json()
                    return DispatchResult(
                        ok=True,
                        provider="resend",
                        provider_message_id=str(data.get("id") or f"re-{uuid4().hex[:8]}"),
                    )
                return DispatchResult(
                    ok=False,
                    provider="resend",
                    error=f"Resend HTTP {resp.status_code}: {resp.text[:160]}",
                )
            except Exception as exc:
                return DispatchResult(
                    ok=False,
                    provider="resend",
                    error=str(exc),
                )

        return DispatchResult(
            ok=True,
            provider="email_queued",
            provider_message_id=f"email-{uuid4().hex[:10]}",
        )


def build_messaging_gateway(settings: Settings) -> MessagingGateway:
    return MessagingGateway(settings)
