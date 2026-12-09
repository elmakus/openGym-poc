// swift-tools-version:5.9
// Shared phone health-read logic, tested without a simulator.
import PackageDescription

let package = Package(
    name: "WatchCore",
    platforms: [.macOS(.v13), .iOS(.v15)],
    products: [.library(name: "WatchCore", targets: ["WatchCore"])],
    targets: [
        .target(name: "WatchCore"),
        .testTarget(name: "WatchCoreTests", dependencies: ["WatchCore"]),
    ]
)
