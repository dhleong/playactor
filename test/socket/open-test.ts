import * as chai from "chai";
import chaiAsPromised from "chai-as-promised";
import sinon from "sinon";

import { ISecondScreenCredentials } from "../../src/credentials/model";
import { openSocket } from "../../src/socket/open";
import { HandshakeProc } from "../../src/socket/proc/handshake";
import { LoginProc } from "../../src/socket/proc/login";
import { DeviceProtocolV1 } from "../../src/socket/protocol/v1";
import { TcpDeviceSocket } from "../../src/socket/tcp";
import { IWakerNetworkFactory } from "../../src/waker/model";
import { FakeStream } from "./fake-stream";
import { FakeDiscoveredDevice } from "./util";

chai.should();
chai.use(chaiAsPromised);

describe("openSocket", () => {
    const credentials: ISecondScreenCredentials = {
        "app-type": "c",
        "auth-type": "C",
        "client-type": "a",
        "user-credential": "test-credential",
    };

    const wakerFactory: IWakerNetworkFactory = {
        create: () => ({
            sendTo: async () => {},
            close: () => {},
        }),
    };

    let device: FakeDiscoveredDevice;
    let stream: FakeStream;
    let socket: TcpDeviceSocket;
    let handshake: sinon.SinonStub;
    let login: sinon.SinonStub;
    let establishmentError: Error;

    function open() {
        return openSocket(
            wakerFactory,
            device,
            credentials,
            { maxRetries: 1 },
        );
    }

    beforeEach(() => {
        device = new FakeDiscoveredDevice();
        stream = new FakeStream();
        socket = new TcpDeviceSocket(device, DeviceProtocolV1, stream);
        establishmentError = new Error("Establishment failed");

        sinon.stub(TcpDeviceSocket, "connectTo").resolves(socket);
        handshake = sinon.stub(HandshakeProc.prototype, "perform").resolves();
        login = sinon.stub(LoginProc.prototype, "perform").resolves();
    });

    afterEach(() => {
        sinon.restore();
        stream.destroy();
    });

    it("aborts the socket after handshake failure", async () => {
        handshake.rejects(establishmentError);

        await open().should.be.rejectedWith(establishmentError);

        handshake.calledOnce.should.equal(true);
        login.called.should.equal(false);
        stream.destroyed.should.equal(true);
        socket.isConnected.should.equal(false);
        stream.written.should.be.empty;
    });

    it("aborts the socket after login failure", async () => {
        login.rejects(establishmentError);

        await open().should.be.rejectedWith(establishmentError);

        handshake.calledOnce.should.equal(true);
        login.calledOnce.should.equal(true);
        stream.destroyed.should.equal(true);
        socket.isConnected.should.equal(false);
        stream.written.should.be.empty;
    });

    it("preserves the establishment error when cleanup fails", async () => {
        handshake.rejects(establishmentError);

        const destroy = sinon.stub(stream, "destroy")
            .throws(new Error("Cleanup failed"));

        await open().should.be.rejectedWith(establishmentError);

        destroy.calledOnce.should.equal(true);
    });
});
