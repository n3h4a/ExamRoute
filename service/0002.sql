CREATE TABLE daily_activity (
  day TEXT NOT NULL,
  event TEXT NOT NULL CHECK(event IN ('load','view','route','plan')),
  venue TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 1 CHECK(total > 0),
  PRIMARY KEY(day,event,venue)
) WITHOUT ROWID;
--> statement-breakpoint
CREATE INDEX observation_activity ON observations(created,status);
