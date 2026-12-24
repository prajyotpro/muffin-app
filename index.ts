import container from "@/ioc/inversify-container";
import { logger } from "@/core/logger";
import { createApp } from "@/server";

export async function Bootstrap() {
    const port = Number(process.env.PORT) || 3000;
    const app = createApp(container);

    // Finish open requests, then exit normally so buffered logs are written.
    const shutdown = async () => {
        setTimeout(() => process.exit(1), 10_000).unref();
        await app.close();
        process.exit(0);
    };
    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);

    await app.listen({ port, host: "0.0.0.0" });
    logger.info(`Server is running at http://localhost:${port}`);
}

Bootstrap().catch((err) => {
    logger.fatal({ err }, "Server failed to start");
    process.exit(1);
});
