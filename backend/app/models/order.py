from pydantic import BaseModel, Field
from typing import Literal, Optional
from datetime import datetime
import uuid

class OrderItem(BaseModel):
    product: str
    quantity: int = Field(ge=1)
    modifications: list[str] = []
    unit_price: float = Field(ge=0)
    subtotal: float = Field(ge=0)

class Order(BaseModel):
    order_id: str = Field(default_factory=lambda: f"ORD-{uuid.uuid4().hex[:8].upper()}")
    customer_name: str = ""
    items: list[OrderItem] = []
    total: float = Field(default=0.0, ge=0)
    status: Literal["recibido", "preparando", "listo", "entregado", "cancelado"] = "recibido"
    created_at: datetime = Field(default_factory=datetime.now)
    notes: str = ""

class OrderConfirmation(BaseModel):
    confirmed: bool
    order_summary: str
    total: float
