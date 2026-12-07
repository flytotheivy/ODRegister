"""Record institutional HVD declarations."""

from pathlib import Path

from alembic import op

revision = "l1_0006"
down_revision = "l1_0005"
branch_labels = None
depends_on = None


def upgrade():
    op.get_bind().exec_driver_sql(Path(__file__).with_suffix(".sql").read_text())


def downgrade():
    raise RuntimeError("HVD declarations may be in use. Use forward repair.")
