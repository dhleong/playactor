import * as chai from "chai";
import chaiAsPromised from "chai-as-promised";

import { UdpWakerNetwork } from "../../src/waker/udp";
import { DeviceType, IDiscoveredDevice } from "../../src/discovery/model";

chai.use(chaiAsPromised);
chai.should();

describe("UdpWakerNetwork", () => {
    let network: UdpWakerNetwork;

    beforeEach(() => {
        network = new UdpWakerNetwork({
            // not an address of this machine: bind fails with EADDRNOTAVAIL
            localBindAddress: "203.0.113.1",
        } as any);
    });

    afterEach(() => {
        network.close();
    });

    it("rejects instead of crashing when the socket cannot bind", async () => {
        const device = {
            type: DeviceType.PS4,
            address: { address: "127.0.0.1" },
        } as IDiscoveredDevice;

        await network.sendTo(device, Buffer.from("x"))
            .should.eventually.be.rejectedWith(/EADDRNOTAVAIL/);
    });
});
