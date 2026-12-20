import { runScheduledTransitions } from "@/lib/scheduled/transitions";

// Runs the scheduled job once by hand (npm run cron), without the server.
async function run() {
  try {
    console.log(await runScheduledTransitions());
    process.exit(0);
  } catch (error) {
    console.error("Error running the scheduled transitions:", error);
    process.exit(1);
  }
}

run();
