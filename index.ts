import container from "@/ioc/inversify-container";
import { logger } from "@/core/logger";
import { createApp } from "@/server";

export function Bootstrap() {
    const port = 3000;

    const server = createApp(container).listen(port, () =>
        logger.info(`Server is running at http://localhost:${port}`)
    );

    // Finish open requests, then exit normally so buffered logs are written.
    const shutdown = () => {
        server.close(() => process.exit(0));
        setTimeout(() => process.exit(1), 10_000).unref();
    };
    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);
}

Bootstrap();
