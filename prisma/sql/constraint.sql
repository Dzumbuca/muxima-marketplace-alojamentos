-- Integridade de calendário: nenhum claim activo (hold, reserva confirmada ou
-- bloqueio) pode sobrepor-se a outro no mesmo anúncio.
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "CalendarClaim" DROP CONSTRAINT IF EXISTS "calendar_claim_no_overlap";

ALTER TABLE "CalendarClaim"
  ADD CONSTRAINT "calendar_claim_no_overlap"
  EXCLUDE USING gist (
    "listingId" WITH =,
    daterange(("start"::date), ("end"::date), '[)') WITH &&
  ) WHERE ("active");
