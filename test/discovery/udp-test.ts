import * as chai from "chai";
import dgram from "dgram";

import { DiscoveryVersions } from "../../src/discovery/model";
import { UdpDiscoveryNetworkFactory } from "../../src/discovery/udp";

chai.should();

function socketOf(network: unknown) {
    return (network as { socket: dgram.Socket }).socket;
}

describe("UdpDiscoveryNetworkFactory", () => {
    it("detaches message listeners from shared sockets on close", () => {
        const factory = new UdpDiscoveryNetworkFactory(0, DiscoveryVersions.PS4);
        const config = { localBindPort: 0, localBindAddress: "127.0.0.1" };

        const first = factory.createRawMessages(config, () => { /* nop */ });
        const second = factory.createRawMessages(config, () => { /* nop */ });
        const socket = socketOf(first);
        let firstClosed = false;
        let secondClosed = false;
        try {
            socket.should.equal(socketOf(second));
            socket.listenerCount("message").should.equal(2);

            first.close();
            firstClosed = true;
            socket.listenerCount("message").should.equal(1);

            second.close();
            secondClosed = true;
            socket.listenerCount("message").should.equal(0);
        } finally {
            // don't leave the socket bound (and the process alive) if an assertion fails
            if (!firstClosed) first.close();
            if (!secondClosed) second.close();
        }
    });
});
