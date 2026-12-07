"""Extend the existing temporal resolution codes."""

from pathlib import Path

from alembic import op

revision = "l1_0005"
down_revision = "l1_0004"
branch_labels = None
depends_on = None


def upgrade():
    op.get_bind().exec_driver_sql(Path(__file__).with_suffix(".sql").read_text())


def downgrade():
    raise RuntimeError("New temporal resolutions may be in use. Use forward repair.")
