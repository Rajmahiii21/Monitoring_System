import time
import socket
from ping3 import ping
import requests
import os
from dotenv import load_dotenv

load_dotenv()

# ================= CONFIG =================

BACKEND_URL = "http://localhost:5000/api/ip"
CHECK_INTERVAL = 10  # seconds

RESEND_API_KEY = os.getenv("RESEND_API_KEY")
TO_EMAIL = os.getenv("TO_EMAIL")

# Prevent spam (store last status)
last_status = {}

# ==========================================


def send_email(ip):
    try:
        response = requests.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {RESEND_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "from": "onboarding@resend.dev",
                "to": TO_EMAIL,
                "subject": "🚨 Server Down Alert",
                "html": f"""
                <h2 style='color:red;'>🚨 Server Down!</h2>
                <p><strong>{ip}</strong> is not reachable.</p>
                """
            }
        )

        if response.status_code == 200:
            print(f"📧 Email sent for {ip}")
        else:
            print("❌ Email API error:", response.text)

    except Exception as e:
        print("❌ Email error:", e)


def get_ips():
    try:
        res = requests.get(BACKEND_URL)
        return res.json()
    except Exception as e:
        print("❌ Backend error:", e)
        return []


def update_status(ip, status):
    try:
        requests.post(f"{BACKEND_URL}/update", json={
            "ip": ip,
            "status": status
        })
    except Exception as e:
        print("❌ Update error:", e)


def check_ip(ip):
    try:
        ip_resolved = socket.gethostbyname(ip)
        response = ping(ip_resolved, timeout=2)
        return "up" if response else "down"
    except:
        return "down"


# ================= MAIN LOOP =================

while True:
    print("\n🔄 Checking IPs...\n")

    ips = get_ips()

    for item in ips:
        ip = item.get("ip")

        # Skip invalid IP
        if ip == "0.0.0.0":
            continue

        status = check_ip(ip)

        print(f"{ip} → {status.upper()}")

        update_status(ip, status)

        # Send email only when status changes to DOWN
        if status == "down" and last_status.get(ip) != "down":
            send_email(ip)

        last_status[ip] = status

    time.sleep(CHECK_INTERVAL)