PRAGMA foreign_keys = ON;
PRAGMA trusted_schema = OFF;
CREATE TABLE IF NOT EXISTS venues (
  id TEXT PRIMARY KEY, name TEXT UNIQUE NOT NULL, address TEXT NOT NULL,
  source_label TEXT NOT NULL, source_url TEXT NOT NULL, note TEXT,
  locality TEXT NOT NULL, aliases TEXT, campus_url TEXT, pin_pair TEXT,
  source_reviewed TEXT NOT NULL, position INTEGER NOT NULL, active INTEGER NOT NULL CHECK(active IN (0,1))
) STRICT;
CREATE TABLE IF NOT EXISTS facilities (
  id TEXT PRIMARY KEY, label TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS reports (
  issue INTEGER PRIMARY KEY CHECK(issue>0),
  venue TEXT NOT NULL REFERENCES venues(id),
  facility TEXT NOT NULL REFERENCES facilities(id),
  observation TEXT NOT NULL CHECK(observation IN ('available','unavailable')),
  observed TEXT NOT NULL CHECK(date(observed) IS NOT NULL AND date(observed)=observed),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','withdrawn')),
  reviewed TEXT,
  CHECK((status='pending' AND reviewed IS NULL) OR
    (status!='pending' AND reviewed IS NOT NULL AND date(reviewed) IS NOT NULL AND date(reviewed)=reviewed AND reviewed>=observed))
) STRICT;
CREATE INDEX IF NOT EXISTS public_lookup ON reports(status,venue,facility,observed);
CREATE TABLE IF NOT EXISTS decisions (
  id INTEGER PRIMARY KEY, issue INTEGER NOT NULL REFERENCES reports(issue),
  status TEXT NOT NULL, decided_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;
CREATE TRIGGER IF NOT EXISTS audit_decision AFTER UPDATE OF status ON reports
BEGIN
  INSERT INTO decisions(issue,status) VALUES(NEW.issue,NEW.status);
END;
CREATE VIEW IF NOT EXISTS published AS
  SELECT venue,facility,observed,observation,MAX(reviewed) AS reviewed
  FROM reports JOIN venues ON venues.id=venue
  WHERE status='approved' AND active=1
  GROUP BY venue,facility,observed,observation;
