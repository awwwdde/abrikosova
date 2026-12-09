"""Allow publishing product variants with a price on request."""

import sqlalchemy as sa
from alembic import op

revision = "a6c5e1b4d782"
down_revision = "3e0b74ca9d21"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column("product_variants", "price", existing_type=sa.Numeric(10, 2), nullable=True)


def downgrade() -> None:
    # Fill in prices first if any variants have been published without a price.
    op.alter_column("product_variants", "price", existing_type=sa.Numeric(10, 2), nullable=False)
