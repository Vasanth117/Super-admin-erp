# Build context: Super-admin-erp/backend — ERP backend is mounted or copied at runtime.
FROM python:3.12-slim

WORKDIR /srv

COPY requirements.txt /tmp/superadmin-requirements.txt
RUN pip install --no-cache-dir -r /tmp/superadmin-requirements.txt || pip install \
    fastapi uvicorn beanie motor pydantic pydantic-settings PyJWT argon2-cffi celery redis httpx pytest pytest-asyncio

COPY . /srv/superadmin

ENV PYTHONPATH=/srv/erp-backend:/srv/superadmin
ENV PYTHONUNBUFFERED=1

CMD ["uvicorn", "superadmin_api.main:app", "--host", "0.0.0.0", "--port", "8002"]