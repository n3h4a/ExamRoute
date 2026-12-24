ALTER TABLE observations ADD COLUMN receipt TEXT CHECK(receipt IS NULL OR length(receipt)=36);
--> statement-breakpoint
ALTER TABLE observations ADD COLUMN withdrawn_on TEXT CHECK(withdrawn_on IS NULL OR (status='withdrawn' AND date(withdrawn_on) IS NOT NULL AND date(withdrawn_on)=withdrawn_on AND withdrawn_on>=created));
--> statement-breakpoint
ALTER TABLE observations ADD COLUMN withdrawn_by TEXT CHECK(withdrawn_by IS NULL OR (withdrawn_on IS NOT NULL AND withdrawn_by IN ('author','reviewer')));
--> statement-breakpoint
CREATE UNIQUE INDEX visit_receipt ON observations(author,receipt,facility) WHERE receipt IS NOT NULL;
--> statement-breakpoint
CREATE INDEX report_history ON observations(author,id DESC);
--> statement-breakpoint
CREATE INDEX reviewed_evidence ON observations(author,venue,facility,observed DESC,id DESC,observation,reviewed) WHERE status='approved';
