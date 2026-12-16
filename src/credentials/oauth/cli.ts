import open from "open";

import { IInputOutput } from "../../cli/io";
import { OauthStrategy } from "./model";

export class CliOauthStrategy implements OauthStrategy {
    constructor(
        private io: IInputOutput,
        private autoOpenUrls: boolean = true,
    ) {}

    public async performLogin(url: string): Promise<string> {
        if (this.autoOpenUrls) {
            this.io.logInfo("In a moment, we will attempt to open a browser window for you to login to your PSN account.");
            this.printLoginInstructions();

            await this.io.prompt("Hit ENTER to continue");

            try {
                await this.openSafely(url);
            } catch (e) {
                this.io.logInfo("Unable to open the browser for you. This is fine; please manually open the following URL:");
                this.io.logInfo(`  ${url}`);
            }
        } else {
            this.io.logInfo("Open the following URL in a web browser to login to your PSN account.");
            this.printLoginInstructions();
            this.io.logInfo(`  ${url}`);
        }

        this.io.logInfo("These URLs may contain sensitive information; if sharing debug logs anywhere, PLEASE make sure to redact them first!");
        return this.io.prompt("URL> ");
    }

    private printLoginInstructions() {
        this.io.logInfo("When the page shows \"redirect\", copy the URL from your browser's address bar and paste it here.");
    }

    private async openSafely(url: string) {
        const proc = await open(url);

        // NOTE: open() may unref the process; here we add explicit
        // ref management so CLI doesn't exit unexpectedly
        proc.ref();
        let hasRef = true;
        const unref = () => {
            if (!hasRef) return;
            hasRef = false;
            proc.unref();
        };
        function withUnref<T extends (...args: any[]) => any>(f: T) {
            return (...args: Parameters<T>): ReturnType<T> => {
                unref();
                return f(...args);
            };
        }

        return new Promise<void>((resolve, reject) => {
            proc.on("error", withUnref(reject));
            proc.on("exit", withUnref(resolve));
        });
    }
}
