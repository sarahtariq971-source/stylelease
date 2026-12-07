"""Payment gateway adapter (D1, 7 Dec 2026). The rest of the app only uses `gateway`, so the built-in
test gateway can be swapped for a real sandbox without touching routes, services or screens."""
from app.payments.sandbox import SandboxGateway

gateway = SandboxGateway()
