CREATE TABLE observations (
 id INTEGER PRIMARY KEY,
 author TEXT NOT NULL,
 venue TEXT NOT NULL,
 facility TEXT NOT NULL CHECK(facility IN ('water','bags','toilets','waiting','parking','stepfree')),
 observation TEXT NOT NULL CHECK(observation IN ('available','unavailable')),
 observed TEXT NOT NULL CHECK(date(observed) IS NOT NULL AND date(observed)=observed),
 created TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','withdrawn')),
 reviewed TEXT,
 UNIQUE(author,venue,facility,observed)
);
--> statement-breakpoint
CREATE INDEX observation_queue ON observations(status,observed);
--> statement-breakpoint
CREATE INDEX daily_submissions ON observations(author,created);
