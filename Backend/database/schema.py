from sqlalchemy import Column, Integer, Float, String, DateTime,ForeignKey
from sqlalchemy.orm import declarative_base
from datetime import datetime

Base = declarative_base()


class Run(Base):
    __tablename__ = "runs"

    id = Column(Integer, primary_key=True, index=True)
    run_name = Column(String, nullable=True)
    status = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.utcnow)


class Parameter(Base):
    __tablename__ = "parameters"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("runs.id"), nullable=False)
    x = Column(Float)
    y = Column(Float)
    z = Column(Float)
    t = Column(Float)


class Loss(Base):
    __tablename__ = "losses"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("runs.id"), nullable=False)
    loss_name = Column(String, nullable=False)
    loss_value = Column(Float, nullable=False)
class InverseResult(Base):
    __tablename__ = "inverse_results"

    id = Column(Integer, primary_key=True, index=True)
    run_name = Column(String, nullable=True)
    estimated_alpha = Column(Float, nullable=False)
    loss = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)