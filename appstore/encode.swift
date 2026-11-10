// Encodes the frames render.mjs writes to stdin (each a 4-byte big-endian length, then a PNG) into an App Store app
// preview: H.264 High 4.0 at about 11 Mbit/s, BT.709, with a silent stereo AAC track (App Store Connect wants audio).
// Uses macOS's own encoder, so nothing else needs installing.
//   swift encode.swift <out.mp4> <fps> <width> <height> <frames>
import AVFoundation
import CoreGraphics
import Foundation
import ImageIO

let args = CommandLine.arguments
guard args.count == 6, let fps = Int32(args[2]), let width = Int(args[3]), let height = Int(args[4]), let frames = Int(args[5]) else {
    FileHandle.standardError.write("usage: encode.swift <out.mp4> <fps> <width> <height> <frames>\n".data(using: .utf8)!)
    exit(2)
}
let out = URL(fileURLWithPath: args[1])
try? FileManager.default.removeItem(at: out)

let writer = try AVAssetWriter(outputURL: out, fileType: .mp4)
let video = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoColorPropertiesKey: [
        AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
        AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
        AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
    ],
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 11_000_000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264High40,
        AVVideoExpectedSourceFrameRateKey: fps,
        AVVideoMaxKeyFrameIntervalKey: fps,
    ],
])
video.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: video, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height,
])
let sampleRate = 48_000
let audio = AVAssetWriterInput(mediaType: .audio, outputSettings: [
    AVFormatIDKey: kAudioFormatMPEG4AAC,
    AVNumberOfChannelsKey: 2,
    AVSampleRateKey: sampleRate,
    AVEncoderBitRateKey: 256_000,
])
audio.expectsMediaDataInRealTime = false
writer.add(video)
writer.add(audio)
guard writer.startWriting() else { fatalError("can't write \(out.path): \(String(describing: writer.error))") }
writer.startSession(atSourceTime: .zero)

// Silence, 16-bit stereo, appended alongside the frames so the writer can interleave them.
var pcm = AudioStreamBasicDescription(mSampleRate: Float64(sampleRate), mFormatID: kAudioFormatLinearPCM,
                                      mFormatFlags: kLinearPCMFormatFlagIsSignedInteger | kLinearPCMFormatFlagIsPacked,
                                      mBytesPerPacket: 4, mFramesPerPacket: 1, mBytesPerFrame: 4, mChannelsPerFrame: 2,
                                      mBitsPerChannel: 16, mReserved: 0)
var audioFormat: CMAudioFormatDescription?
CMAudioFormatDescriptionCreate(allocator: nil, asbd: &pcm, layoutSize: 0, layout: nil, magicCookieSize: 0, magicCookie: nil,
                               extensions: nil, formatDescriptionOut: &audioFormat)
var samplesWritten = 0
var audioFinished = false
let totalSamples = frames * sampleRate / Int(fps)
/// Appends silence up to `samples` (at most the video's length). The writer interleaves the tracks in chunks and holds
/// back whichever is ahead, so unless `wait`, this stops when the audio track isn't ready instead of waiting on it.
func appendSilence(until target: Int, wait: Bool) {
    let samples = min(target, totalSamples)
    while samplesWritten < samples {
        if !audio.isReadyForMoreMediaData {
            if !wait { return }
            usleep(500)
            continue
        }
        let count = min(4_800, samples - samplesWritten)
        var block: CMBlockBuffer?
        CMBlockBufferCreateWithMemoryBlock(allocator: nil, memoryBlock: nil, blockLength: count * 4, blockAllocator: nil,
                                           customBlockSource: nil, offsetToData: 0, dataLength: count * 4,
                                           flags: kCMBlockBufferAssureMemoryNowFlag, blockBufferOut: &block)
        CMBlockBufferFillDataBytes(with: 0, blockBuffer: block!, offsetIntoDestination: 0, dataLength: count * 4)
        var sample: CMSampleBuffer?
        CMAudioSampleBufferCreateReadyWithPacketDescriptions(allocator: nil, dataBuffer: block!, formatDescription: audioFormat!,
                                                             sampleCount: count,
                                                             presentationTimeStamp: CMTime(value: Int64(samplesWritten), timescale: Int32(sampleRate)),
                                                             packetDescriptions: nil, sampleBufferOut: &sample)
        audio.append(sample!)
        samplesWritten += count
    }
    // Done: say so straight away, or the writer keeps waiting for more audio before it takes more video.
    if samplesWritten >= totalSamples && !audioFinished {
        audio.markAsFinished()
        audioFinished = true
    }
}

func read(_ count: Int) -> Data? {
    var data = Data()
    while data.count < count {
        guard let chunk = try? FileHandle.standardInput.read(upToCount: count - data.count), !chunk.isEmpty else { return nil }
        data.append(chunk)
    }
    return data
}

let sRGB = CGColorSpace(name: CGColorSpace.sRGB)!
var frame: Int64 = 0
while let header = read(4) {
    let length = header.reduce(0) { $0 << 8 | Int($1) }
    guard let png = read(length),
          let source = CGImageSourceCreateWithData(png as CFData, nil),
          let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else { fatalError("frame \(frame) isn't a PNG") }
    var buffer: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
    CVPixelBufferLockBaseAddress(buffer!, [])
    let context = CGContext(data: CVPixelBufferGetBaseAddress(buffer!), width: width, height: height, bitsPerComponent: 8,
                            bytesPerRow: CVPixelBufferGetBytesPerRow(buffer!), space: sRGB,
                            bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
    context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
    CVPixelBufferUnlockBaseAddress(buffer!, [])
    // The writer may want the audio up to a chunk ahead before it takes more video.
    while !video.isReadyForMoreMediaData {
        appendSilence(until: (Int(frame) + 2 * Int(fps)) * sampleRate / Int(fps), wait: false)
        usleep(500)
    }
    adaptor.append(buffer!, withPresentationTime: CMTime(value: frame, timescale: fps))
    frame += 1
    appendSilence(until: Int(frame) * sampleRate / Int(fps), wait: false)
}

if frame != frames { fatalError("got \(frame) frames instead of \(frames)") }
video.markAsFinished()
appendSilence(until: totalSamples, wait: true)
writer.endSession(atSourceTime: CMTime(value: frame, timescale: fps))
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
if writer.status != .completed { fatalError("encoding failed: \(String(describing: writer.error))") }
print("\(out.lastPathComponent): \(frame) frames at \(fps) fps")
