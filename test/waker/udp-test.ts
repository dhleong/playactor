import * as chai from "chai";

import { UdpWakerNetwork } from "../../src/waker/udp";
import { DeviceType, IDiscoveredDevice } from "../../src/discovery/model";

chai.should();

describe("UdpWakerNetwork", () => {
    it("rejects instead of crashing when the socket cannot bind", async () => {
        const network = new UdpWakerNetwork({
            // not an address of this machine: bind fails with EADDRNOTAVAIL
            localBindAddress: "203.0.113.1",
        } as any);

        const device = {
            type: DeviceType.PS4,
            address: { address: "127.0.0.1" },
        } as IDiscoveredDevice;

        let error: Error | undefined;
        try {
            await network.sendTo(device, Buffer.from("x"));
        } catch (e: any) {
            error = e;
        }

        chai.expect(error).to.not.be.undefined;
        network.close();
    });
});
