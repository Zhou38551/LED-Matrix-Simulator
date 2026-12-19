// zip-reader.js — v1.2.0-beta
// 纯浏览器 ZIP 读取器：支持 store 与 deflate，不依赖第三方库。
(function () {
    const EOCD_SIGNATURE = 0x06054b50;
    const CENTRAL_SIGNATURE = 0x02014b50;
    const LOCAL_SIGNATURE = 0x04034b50;

    function readUint16(view, offset) {
        return view.getUint16(offset, true);
    }

    function readUint32(view, offset) {
        return view.getUint32(offset, true);
    }

    function findEndOfCentralDirectory(buffer) {
        const view = new DataView(buffer);
        const maxScan = Math.min(buffer.byteLength, 65557);

        for (let offset = buffer.byteLength - 22; offset >= buffer.byteLength - maxScan; offset--) {
            if (offset < 0) break;
            if (readUint32(view, offset) === EOCD_SIGNATURE) return offset;
        }

        throw new Error('ZIP end of central directory not found');
    }

    async function decompressDeflate(compressedBytes) {
        if (typeof DecompressionStream === 'undefined') {
            throw new Error('DecompressionStream is not supported');
        }

        const stream = new Blob([compressedBytes])
            .stream()
            .pipeThrough(new DecompressionStream('deflate-raw'));

        return new Uint8Array(await new Response(stream).arrayBuffer());
    }

    async function extractZip(buffer) {
        const view = new DataView(buffer);
        const eocdOffset = findEndOfCentralDirectory(buffer);

        const totalEntries = readUint16(view, eocdOffset + 10);
        const centralDirectorySize = readUint32(view, eocdOffset + 12);
        const centralDirectoryOffset = readUint32(view, eocdOffset + 16);

        let offset = centralDirectoryOffset;
        const files = [];

        for (let i = 0; i < totalEntries; i++) {
            if (readUint32(view, offset) !== CENTRAL_SIGNATURE) {
                throw new Error('Invalid ZIP central directory at ' + offset);
            }

            const method = readUint16(view, offset + 10);
            const compressedSize = readUint32(view, offset + 20);
            const uncompressedSize = readUint32(view, offset + 24);
            const fileNameLength = readUint16(view, offset + 28);
            const extraLength = readUint16(view, offset + 30);
            const commentLength = readUint16(view, offset + 32);
            const localHeaderOffset = readUint32(view, offset + 42);

            const fileNameBytes = new Uint8Array(buffer, offset + 46, fileNameLength);
            const fileName = new TextDecoder('utf-8').decode(fileNameBytes);

            const localFileNameLength = readUint16(view, localHeaderOffset + 26);
            const localExtraLength = readUint16(view, localHeaderOffset + 28);
            const dataOffset = localHeaderOffset + 30 + localFileNameLength + localExtraLength;

            const compressedBytes = new Uint8Array(buffer, dataOffset, compressedSize);

            files.push({
                name: fileName.replace(/\\/g, '/'),
                method,
                compressedBytes,
                compressedSize,
                uncompressedSize
            });

            offset += 46 + fileNameLength + extraLength + commentLength;
        }

        const result = {};

        for (const file of files) {
            if (file.name.endsWith('/')) continue;

            let data;
            if (file.method === 0) {
                data = file.compressedBytes;
            } else if (file.method === 8) {
                data = await decompressDeflate(file.compressedBytes);
            } else {
                throw new Error('Unsupported ZIP compression method: ' + file.method);
            }

            result[file.name] = data;
        }

        return result;
    }

    function readTextFile(files, fileName) {
        const normalized = fileName.replace(/\\/g, '/');
        const exact = files[normalized];
        if (exact) return new TextDecoder('utf-8').decode(exact);

        const lower = normalized.toLowerCase();
        const match = Object.keys(files).find(name => name.toLowerCase() === lower);
        if (!match) return null;

        return new TextDecoder('utf-8').decode(files[match]);
    }

    window.ZipReader = {
        extractZip,
        readTextFile
    };
})();
