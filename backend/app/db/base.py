"""Declarative base for all models; tables follow the ERD (figure 5.4) in snake_case."""
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass
