import _debug from "debug";
import got, { OptionsInit, OptionsOfBufferResponseBody } from "got";

import { IDiscoveredDevice } from "../discovery/model";
import {
    IDeviceProtocol, IDeviceSocket, IPacket, IPacketReader,
} from "../socket/model";
import { LengthDelimitedBufferReader, TypedPacketReader } from "../socket/protocol/base";
import { redact } from "../util/redact";
import { errorReasonString } from "./model";
import {
    RemotePlayCommand, RemotePlayIncomingPacket, RemotePlayOutgoingPacket, RemotePlayResponseType,
} from "./packets";
import { RemotePlayLoginResultPacket } from "./packets/login-result";
import { RemotePlayPasscodeRequestPacket } from "./packets/passcode-request";

const debug = _debug("playactor:remoteplay:protocol");

export const REST_PORT = 9295;
export const CRYPTO_NONCE_LENGTH = 16;

export function padBuffer(buffer: Buffer, expectedBytes: number = CRYPTO_NONCE_LENGTH) {
    if (buffer.length > expectedBytes) {
        throw new Error(`Expected ${expectedBytes} but buffer was ${buffer.length}`);
    }

    return Buffer.concat([
        buffer,
        Buffer.alloc(expectedBytes - buffer.length, 0),
    ]);
}

export function parseHexBytes(data: string) {
    const buffer = Buffer.alloc(data.length / 2);
    for (let i = 0; i < data.length; i += 2) {
        const byteAsString = data.slice(i, i + 2);
        const byte = parseInt(byteAsString, 16);
        buffer.writeUInt8(byte, i / 2);
    }
    return buffer;
}

export function parseBody<R>(body: Buffer): R {
    const message = body.toString("utf-8");
    return message.split("\r\n").reduce((m, line) => {
        /* eslint-disable no-param-reassign */
        const [k, v] = line.split(":");
        if (v) {
            m[k] = v.trim();
        }
        return m;
        /* eslint-enable no-param-reassign */
    }, {} as any) as R;
}

export async function request(url: string, options: OptionsInit) {
    if (debug.enabled) {
        debug("performing ", options.method ?? "GET", url);
        const withoutAgent = { ...options };
        delete withoutAgent.agent;
        debug(redact(withoutAgent));
    }

    const headers: Record<string, string | string[]> = {
        "User-Agent": "remoteplay Windows",
        ...options.headers,
    };
    if (!headers["Content-Length"] && !options.method) {
        // NOTE: We *must* specify Content-Length: 0 for GET requests,
        // or else get a 403 response for some reason
        headers["Content-Length"] = "0";
    }
    debug("combined request headers:", redact(headers));

    const result = await got(url, {
        ...options,
        headers,
        decompress: false,
        responseType: "buffer",
        throwHttpErrors: false,
    } as OptionsOfBufferResponseBody);

    // got returns a plain Uint8Array; wrap it (without copying) as a Buffer
    const body = Buffer.from(
        result.body.buffer,
        result.body.byteOffset,
        result.body.byteLength,
    );

    debug("result headers:", redact(result.headers));
    debug("result body:", redact(body.toString("base64")));

    if (result.statusCode >= 300) {
        const reasonCode = result.headers["rp-application-reason"];
        const applicationReason = typeof reasonCode === "string"
            ? errorReasonString(reasonCode)
            : undefined;

        debug("Remote Play HTTP request failed:", {
            method: options.method ?? "GET",
            url,
            statusCode: result.statusCode,
            statusMessage: result.statusMessage,
            reasonCode,
            applicationReason,
        });

        let message = `Remote Play request failed: ${result.statusCode}`;

        if (result.statusMessage) {
            message += ` ${result.statusMessage}`;
        }

        if (applicationReason) {
            message += `: ${applicationReason}`;
        }

        throw new Error(message);
    }

    return {
        statusCode: result.statusCode,
        headers: result.headers,
        body,
    };
}

export function typedPath(device: IDiscoveredDevice, path: string) {
    return path.replace(":type", device.type.toLowerCase());
}

export function urlWith(device: IDiscoveredDevice, path: string) {
    return `http://${device.address.address}:${REST_PORT}${path}`;
}

/**
 * HTTP helpers, called through this object so tests can stub them.
 * (Module exports are read-only live bindings under ESM and some
 * CJS transpilers, so they can't be stubbed directly.)
 */
export const remotePlayHttp = {
    request,
    urlWith,
};

const PACKET_TYPE_OFFSET = 4;

export class RemotePlayPacketReader extends TypedPacketReader {
    constructor() {
        super({
            [RemotePlayResponseType.Login]: RemotePlayLoginResultPacket,
            [RemotePlayResponseType.Passcode]: RemotePlayPasscodeRequestPacket,
        }, new LengthDelimitedBufferReader({
            minPacketLength: 8,
            lengthIncludesHeader: false,
            littleEndian: false,
        }));
    }

    protected readType(buffer: Buffer): number {
        return buffer.readInt16BE(PACKET_TYPE_OFFSET);
    }

    protected createDefaultPacket(type: number, buffer: Buffer): IPacket {
        return new RemotePlayIncomingPacket(type, buffer);
    }
}

export const RemotePlayDeviceProtocol: IDeviceProtocol = {
    version: { major: 10, minor: 0 },

    createPacketReader(): IPacketReader {
        return new RemotePlayPacketReader();
    },

    async onPacketReceived(
        socket: IDeviceSocket,
        packet: IPacket,
    ) {
        switch (packet.type) {
            case RemotePlayResponseType.Heartbeat:
                await socket.send(new RemotePlayOutgoingPacket(
                    RemotePlayCommand.Heartbeat,
                ));
                break;
        }
    },

};
