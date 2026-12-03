"""Add nullable publication metadata without rewriting existing records."""

from pathlib import Path

from alembic import op

revision = "l1_0003"
down_revision = "l1_0002"
branch_labels = None
depends_on = None


def upgrade():
    op.get_bind().exec_driver_sql(Path(__file__).with_suffix(".sql").read_text())


def downgrade():
    raise RuntimeError(
        "Destructive downgrade disabled; preserve metadata and use forward repair."
    )
