"""Allow initial institution account approval without a correspondence reference."""

from pathlib import Path

from alembic import op

revision = "l1_0004"
down_revision = "l1_0003"
branch_labels = None
depends_on = None


def upgrade():
    op.get_bind().exec_driver_sql(Path(__file__).with_suffix(".sql").read_text())


def downgrade():
    raise RuntimeError(
        "Restoring mandatory references could invalidate approvals; use forward repair."
    )
