/* Connection to the shared Supabase database.
   The anon key is public by design; the database rules protect the data.
   NEVER put the "service_role" / secret key in this file. */
window.SOLA_CONFIG = {
  SUPABASE_URL: "https://iosvsrhhpmeqfnysezzt.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlvc3ZzcmhocG1lcWZueXNlenp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3NjY5OTYsImV4cCI6MjExMzM0Mjk5Nn0.WnhUPpw83ReCmT9CUwJ4dlXioimnw7lBC03cEsz8oI8",
  // The id of this website in the shared admin panel.
  SITE: "hinoki",
};
